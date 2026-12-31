import { useState } from "preact/hooks";
import type { ErrorList, SiteError } from "../../shared/types.ts";
import { post, useApi } from "../data.ts";
import { ago, errorLabel, num, sourceLabel, when } from "../format.ts";
import { Icon } from "../icons.tsx";
import { ErrorMark } from "../marks.tsx";
import { go, withQuery } from "../router.ts";
import { Empty, Failed, Fresh, PageTitle, Skeleton } from "../ui.tsx";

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
          ? { text: `${row.name} 해결함`, undo: row }
          : { text: `${row.name} 다시 엶` },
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
      <PageTitle title="오류" />
      <div class="bar">
        <div class="seg" role="group" aria-label="상태">
          {states.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={state === id} onClick={() => go(withQuery(url, { state: id === "open" ? null : id }))}>
              {label} {data && <span class="count">{num(count[id])}</span>}
            </button>
          ))}
        </div>
        <div class="toast" role="status">
          {notice && (
            <p class={notice.bad ? "notice is-bad" : "notice"}>
              <span>{notice.text}</span>
              {notice.undo && (
                <button type="button" class="button" onClick={() => notice.undo && mark(notice.undo, false)}>
                  되돌리기
                </button>
              )}
            </p>
          )}
        </div>
        <div class="fields">
          <select aria-label="종류" value={kind} onChange={(event) => go(withQuery(url, { kind: event.currentTarget.value || null }))}>
            <option value="">모든 종류</option>
            {(["error", "security"] as const).map((id) => (
              <option key={id} value={id}>
                {errorLabel[id]}
                {data && ` (${num(data.kind[id] ?? 0)})`}
              </option>
            ))}
          </select>
        </div>
      </div>
      <section class="pane is-list" aria-label="오류 목록">
        {error ? (
          <Failed error={error} retry={loaded.reload} />
        ) : !data ? (
          <Skeleton height={220} />
        ) : !data.rows.length ? (
          <Empty>{state === "open" ? "열린 오류가 없습니다" : "해당하는 오류가 없습니다"}</Empty>
        ) : (
          <Fresh loading={loading}>
            <ul>
              {data.rows.map((row) => (
                <ErrorItem key={row.fingerprint} row={row} busy={busy === row.fingerprint} mark={mark} />
              ))}
            </ul>
            {data.total > data.rows.length && (
              <p class="rest">
                {num(data.total)}개 가운데 최근 {num(data.rows.length)}개
              </p>
            )}
          </Fresh>
        )}
      </section>
    </>
  );
}

function ErrorItem({ row, busy, mark }: { row: SiteError; busy: boolean; mark: (row: SiteError, resolved: boolean) => void }) {
  const open = row.resolved_at === null;
  const facts: [string, string | null | undefined][] = [
    ["마지막", when(row.last_seen)],
    ["처음", when(row.first_seen)],
    ["해결", row.resolved_at && when(row.resolved_at)],
    ["주소", row.path],
    ["난 곳", sourceLabel[row.source]],
    ["커밋", row.release?.slice(0, 7)],
    ["지문", row.fingerprint],
  ];
  return (
    <li class={open ? "error-item" : "error-item is-done"}>
      <details>
        <summary class="row error-row">
          <ErrorMark kind={row.kind} named />
          <span class="error-name">
            <span class="t">{row.name}</span>
            <span class="t m">{row.message.split("\n")[0]}</span>
          </span>
          <span class="n">{num(row.count)}회</span>
          <span class="m">
            <span class="sr-only">마지막 </span>
            <time dateTime={row.last_seen} title={when(row.last_seen)}>
              {ago(row.last_seen)}
            </time>
          </span>
          <Icon name="down" size={16} />
        </summary>
        <div class="error-more">
          {row.message && (
            <pre tabIndex={0} aria-label="전체 메시지">
              {row.message}
            </pre>
          )}
          <dl>
            {facts.map(
              ([name, value]) =>
                value && (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ),
            )}
          </dl>
        </div>
      </details>
      <button type="button" class="button" disabled={busy} aria-label={`${row.name} ${open ? "해결로 표시" : "다시 열기"}`} onClick={() => mark(row, open)}>
        {open ? "해결" : "다시 열기"}
      </button>
    </li>
  );
}
