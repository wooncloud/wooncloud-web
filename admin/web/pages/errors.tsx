import { useState } from "preact/hooks";
import type { ErrorList, SiteError } from "../../shared/types.ts";
import { post, useApi } from "../data.ts";
import { ago, errorLabel, num, sourceLabel, when } from "../format.ts";
import { go, withQuery } from "../router.ts";
import { Empty, Failed, Fresh, Icon, PageHead, Skeleton } from "../ui.tsx";

const states = [
  { id: "open", label: "열림" },
  { id: "resolved", label: "해결함" },
  { id: "all", label: "모두" },
] as const;

/** 사이트에 고장 난 곳이 있나? 누가 이상한 요청을 보내나? */
export function ErrorsPage({ url, onChange }: { url: URL; onChange: () => void }) {
  const state = url.searchParams.get("state") ?? "open";
  const kind = url.searchParams.get("kind") ?? "";
  const query = new URLSearchParams();
  if (state !== "all") query.set("state", state);
  if (kind) query.set("kind", kind);
  const loaded = useApi<ErrorList>(`/api/errors?${query}`);
  const { data, error, loading } = loaded;
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; bad?: boolean; undo?: SiteError } | null>(null);

  const mark = async (row: SiteError, resolved: boolean) => {
    setBusy(row.fingerprint);
    setNotice(null);
    try {
      await post(`/api/errors/${row.fingerprint}`, { resolved, count: row.count });
      setNotice(
        resolved
          ? { text: `${row.name}: 해결로 표시했습니다. 또 나면 저절로 다시 열립니다.`, undo: row }
          : { text: `${row.name}: 다시 열었습니다.` },
      );
    } catch (error) {
      setNotice({ text: (error as Error).message, bad: true });
    } finally {
      setBusy(null);
      loaded.reload();
      onChange();
    }
  };

  const all = (data?.state.open ?? 0) + (data?.state.resolved ?? 0);
  const count = { open: data?.state.open ?? 0, resolved: data?.state.resolved ?? 0, all };

  return (
    <>
      <PageHead title="오류" />
      <div class="filters">
        <div class="segmented" role="group" aria-label="상태">
          {states.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={state === id} onClick={() => go(withQuery(url, { state: id === "open" ? null : id }))}>
              {label}
              {data && <span class="count"> {num(count[id])}</span>}
            </button>
          ))}
        </div>
        <label class="field">
          <span class="sr-only">종류</span>
          <select value={kind} onChange={(event) => go(withQuery(url, { kind: event.currentTarget.value || null }))}>
            <option value="">오류와 보안 신호</option>
            {(["error", "security"] as const).map((id) => (
              <option key={id} value={id}>
                {errorLabel[id]}
                {data && ` (${num(data.kind[id] ?? 0)})`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div role="status">
        {notice && (
          <p class={notice.bad ? "notice is-bad" : "notice"}>
            <span>{notice.text}</span>
            {notice.undo && (
              <button type="button" class="more" onClick={() => notice.undo && mark(notice.undo, false)}>
                되돌리기
              </button>
            )}
          </p>
        )}
      </div>
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={3} height={96} />
      ) : !data.rows.length ? (
        state === "open" ? (
          <Empty title="열린 오류가 없습니다">사이트에서 고장이 나거나 이상한 요청을 막으면 여기에 놓입니다.</Empty>
        ) : (
          <Empty title="여기에 해당하는 오류가 없습니다" />
        )
      ) : (
        <Fresh loading={loading}>
          <ul class="errors">
            {data.rows.map((row) => (
              <ErrorItem key={row.fingerprint} row={row} busy={busy === row.fingerprint} mark={mark} />
            ))}
          </ul>
          {data.total > data.rows.length && <p class="quiet">최근 {num(data.rows.length)}개만 보여 줍니다. 모두 {num(data.total)}개입니다.</p>}
        </Fresh>
      )}
    </>
  );
}

function ErrorItem({ row, busy, mark }: { row: SiteError; busy: boolean; mark: (row: SiteError, resolved: boolean) => void }) {
  const open = row.resolved_at === null;
  const [first, ...rest] = row.message.split("\n");
  return (
    <li class={open ? "error-item" : "error-item is-done"}>
      <p class={`error-kind is-${row.kind}`}>
        <Icon name={row.kind === "security" ? "shield" : "alert"} size={16} />
        {errorLabel[row.kind]}
        <span class="error-source">{sourceLabel[row.source]}</span>
      </p>
      <div class="error-count">
        <strong>{num(row.count)}</strong>번
      </div>
      <div class="error-body">
        <h2>{row.name}</h2>
        {first ? <p class="error-first">{first}</p> : <p class="quiet">남은 메시지가 없습니다.</p>}
        <p class="error-times">
          마지막 <time dateTime={row.last_seen} title={when(row.last_seen)}>{ago(row.last_seen)}</time>
          {" · "}처음 <time dateTime={row.first_seen} title={when(row.first_seen)}>{ago(row.first_seen)}</time>
          {row.resolved_at && ` · ${when(row.resolved_at)}에 해결`}
        </p>
        <details>
          <summary>자세히</summary>
          <dl class="facts">
            <div>
              <dt>처음</dt>
              <dd>{when(row.first_seen)}</dd>
            </div>
            <div>
              <dt>마지막</dt>
              <dd>{when(row.last_seen)}</dd>
            </div>
            <div>
              <dt>주소</dt>
              <dd class="path">{row.path ?? "–"}</dd>
            </div>
            <div>
              <dt>배포한 커밋</dt>
              <dd class="path">{row.release?.slice(0, 7) ?? "–"}</dd>
            </div>
            <div>
              <dt>지문</dt>
              <dd class="path">{row.fingerprint}</dd>
            </div>
          </dl>
          {rest.length > 0 && (
            <pre tabIndex={0} aria-label="전체 메시지">
              {row.message}
            </pre>
          )}
        </details>
      </div>
      <button type="button" class="button" disabled={busy} onClick={() => mark(row, open)}>
        {open ? "해결로 표시" : "다시 열기"}
      </button>
    </li>
  );
}
