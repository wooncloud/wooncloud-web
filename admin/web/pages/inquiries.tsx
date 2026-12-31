import { useEffect, useRef, useState } from "preact/hooks";
import type { Inquiry, InquiryList, InquiryRow, InquiryStatus } from "../../shared/types.ts";
import { apps, appName, GENERAL } from "../../shared/apps.ts";
import { post, useApi } from "../data.ts";
import { elapsed, kindLabel, num, statusLabel, when } from "../format.ts";
import { AppIcon, Icon } from "../icons.tsx";
import { mailLink } from "../mail.ts";
import { Wait } from "../marks.tsx";
import { go, withQuery } from "../router.ts";
import { Empty, Failed, Fresh, IconButton, PageTitle, Skeleton } from "../ui.tsx";

const STATUSES = ["new", "replied", "closed"] as const;

/** 누가 답을 기다리고 있나? */
export function InquiriesPage({ url, onChange }: { url: URL; onChange: () => void }) {
  const params = url.searchParams;
  // 처음에는 답할 것만 보인다. 모두 보기는 all 로 적는다
  const status = params.get("status") ?? "new";
  const id = params.get("id");
  const query = new URLSearchParams();
  if (status !== "all") query.set("status", status);
  for (const key of ["app", "kind", "q"]) if (params.get(key)) query.set(key, params.get(key) ?? "");
  const path = `/api/inquiries?${query}`;
  const loaded = useApi<InquiryList>(path);
  const { data, error, loading } = loaded;
  const filtered = Boolean(params.get("app") || params.get("kind") || params.get("q"));

  const back = () => {
    go(withQuery(url, { id: null }));
    // 좁은 화면에서는 목록이 다시 나타난다. 보던 자리로 돌려놓는다
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-id="${CSS.escape(id ?? "")}"]`)?.focus());
  };
  // 아직 저장되지 않은 메모. 다른 문의로 옮겨 간 뒤에 저장이 실패해도 적던 글이 남는다
  const drafts = useRef(new Map<string, string>()).current;
  const [lost, setLost] = useState<string | null>(null);
  const changed = () => {
    loaded.reload();
    onChange();
  };

  return (
    <>
      <PageTitle title="문의" />
      <Filters url={url} status={status} data={data} />
      {lost && lost !== id && (
        <p class="notice is-bad" role="alert">
          저장하지 못한 메모가 있습니다
          <a class="button" href={withQuery(url, { id: lost })}>
            열기
          </a>
        </p>
      )}
      <div class={id ? "inquiries is-open" : "inquiries"}>
        <section class="pane is-list inquiry-list" aria-label="문의 목록">
          {error ? (
            <Failed error={error} retry={loaded.reload} />
          ) : !data ? (
            <Skeleton height={300} />
          ) : !data.rows.length ? (
            <Empty>{filtered ? "조건에 맞는 문의가 없습니다" : status === "new" ? "답할 문의가 없습니다" : "아직 문의가 없습니다"}</Empty>
          ) : (
            <Fresh loading={loading}>
              <Rows key={path} path={path} first={data} url={url} picked={id} />
            </Fresh>
          )}
        </section>
        {id && <Detail key={id} id={id} onBack={back} onChange={changed} drafts={drafts} setLost={setLost} />}
      </div>
    </>
  );
}

function Filters({ url, status, data }: { url: URL; status: string; data?: InquiryList }) {
  const params = url.searchParams;
  const [text, setText] = useState(params.get("q") ?? "");
  const latest = useRef(url);
  latest.current = url;
  const asked = params.get("q") ?? "";
  // 뒤로 가기처럼 바깥에서 바뀐 것은 칸에도 옮긴다
  useEffect(() => setText(asked), [asked]);
  useEffect(() => {
    if (text.trim() === asked) return;
    const wait = setTimeout(
      () => go(withQuery(latest.current, { q: text.trim() || null, id: null }), { replace: true }),
      300,
    );
    return () => clearTimeout(wait);
  }, [text]);

  const total = data && Object.values(data.status).reduce((sum, value) => sum + value, 0);
  const slugs = [...new Set([...apps.map(({ slug }) => slug), GENERAL, ...Object.keys(data?.app ?? {})])];
  const pick = (key: string) => (event: { currentTarget: HTMLSelectElement }) =>
    go(withQuery(url, { [key]: event.currentTarget.value || null, id: null }));
  const states = [
    ...STATUSES.map((id) => ({ id, label: statusLabel[id], count: data?.status[id] ?? 0 })),
    { id: "all", label: "모두", count: total ?? 0 },
  ];

  return (
    <div class="bar">
      <div class="seg" role="group" aria-label="상태">
        {states.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            aria-pressed={status === id}
            onClick={() => go(withQuery(url, { status: id === "new" ? null : id, id: null }))}
          >
            {label} {data && <span class="count">{num(count)}</span>}
          </button>
        ))}
      </div>
      <div class="fields">
        <select aria-label="앱" value={params.get("app") ?? ""} onChange={pick("app")}>
          <option value="">모든 앱</option>
          {slugs.map((slug) => (
            <option key={slug} value={slug}>
              {appName(slug)}
              {data && ` (${num(data.app[slug] ?? 0)})`}
            </option>
          ))}
        </select>
        <select aria-label="종류" value={params.get("kind") ?? ""} onChange={pick("kind")}>
          <option value="">모든 종류</option>
          {(["question", "bug", "idea"] as const).map((kind) => (
            <option key={kind} value={kind}>
              {kindLabel[kind]}
              {data && ` (${num(data.kind[kind] ?? 0)})`}
            </option>
          ))}
        </select>
        <label class="search">
          <Icon name="search" size={16} />
          <input
            type="search"
            aria-label="이름, 이메일, 내용, 메모에서 찾기"
            placeholder="찾기"
            maxLength={100}
            value={text}
            onInput={(event) => setText(event.currentTarget.value)}
          />
        </label>
      </div>
    </div>
  );
}

function Rows({ path, first, url, picked }: { path: string; first: InquiryList; url: URL; picked: string | null }) {
  const [rest, setRest] = useState<InquiryRow[]>([]);
  const [offset, setOffset] = useState(0);
  const more = useApi<InquiryList>(offset ? `${path}&offset=${offset}` : null);
  // 첫 쪽이 바뀌면(상태를 바꿨을 때) 이어 붙인 쪽은 어긋나므로 버린다
  useEffect(() => {
    setRest([]);
    setOffset(0);
  }, [first]);
  useEffect(() => {
    if (more.data && !more.loading && offset) setRest((now) => [...now, ...(more.data?.rows ?? [])]);
  }, [more.data]);
  const seen = new Set<number>();
  const rows = [...first.rows, ...rest].filter((row) => !seen.has(row.id) && seen.add(row.id));

  return (
    <>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <a
              class="row inquiry-row"
              data-id={row.id}
              href={withQuery(url, { id: String(row.id) })}
              aria-current={picked === String(row.id) ? "true" : undefined}
            >
              <AppIcon slug={row.app} />
              <span class="inquiry-name">
                <span class="t">{row.name}</span>
                {row.has_memo && (
                  <>
                    <Icon name="note" size={15} />
                    <span class="sr-only">메모 있음</span>
                  </>
                )}
              </span>
              <span class="t inquiry-preview">{row.preview}</span>
              <span class="m inquiry-kind">{kindLabel[row.kind]}</span>
              <Answered row={row} />
            </a>
          </li>
        ))}
      </ul>
      {more.error && <Failed error={more.error} retry={more.reload} />}
      {rows.length < first.total && (
        <button type="button" class="more" disabled={more.loading} onClick={() => setOffset(rows.length)}>
          {more.loading ? "불러오는 중" : `${num(first.total - rows.length)}건 더`}
        </button>
      )}
    </>
  );
}

/** 답할 것이면 얼마나 기다렸는지, 답했으면 며칠 걸렸는지 */
function Answered({ row }: { row: Pick<InquiryRow, "status" | "created_at" | "replied_at"> }) {
  if (row.status === "new") return <Wait since={row.created_at} />;
  if (!row.replied_at) return <span class="wait">{statusLabel[row.status]}</span>;
  const took = elapsed(row.created_at, Date.parse(row.replied_at)).text;
  return <span class="wait">{took ? `${took} 만에 답함` : "바로 답함"}</span>;
}

function Detail({
  id,
  onBack,
  onChange,
  drafts,
  setLost,
}: {
  id: string;
  onBack: () => void;
  onChange: () => void;
  drafts: Map<string, string>;
  setLost: (id: string | null) => void;
}) {
  const loaded = useApi<Inquiry>(/^\d{1,15}$/.test(id) ? `/api/inquiries/${id}` : "/api/inquiries/0", { keep: false });
  const { data, error } = loaded;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean; seen?: boolean } | null>(null);

  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const top = useRef<HTMLButtonElement>(null);

  // 좁은 화면에서는 상세가 목록을 대신하므로 맨 위로 올리고 초점도 옮긴다
  useEffect(() => {
    if (!top.current?.offsetParent) return;
    scrollTo(0, 0);
    top.current.focus({ preventScroll: true });
  }, []);

  /** 메모를 적다 바로 단추를 누르면 둘이 함께 나간다. 하나씩 보내야 나중 답이 앞의 답을 덮지 않는다 */
  const save = (body: { status?: InquiryStatus; memo?: string }, done: string) => {
    setMessage(null);
    const sent = queue.current.then(() => post<Inquiry>(`/api/inquiries/${id}`, body));
    queue.current = sent.catch(() => {});
    return sent.then(
      (next) => {
        loaded.replace(next);
        // 상태는 단추에서 바로 보이므로 소리로만 알린다
        setMessage({ text: done, seen: "status" in body });
        onChange();
        return true;
      },
      (error: Error) => {
        setMessage({ text: error.message, bad: true });
        return false;
      },
    );
  };
  const move = async (status: InquiryStatus, done: string) => {
    setBusy(true);
    await save({ status }, done);
    setBusy(false);
  };
  const saveMemo = async (memo: string) => {
    if (await save({ memo }, "메모 저장함")) {
      if (drafts.get(id) === memo) drafts.delete(id);
      setLost(null);
    } else setLost(id);
  };

  return (
    <article class="pane inquiry">
      <button ref={top} type="button" class="more inquiry-back" onClick={onBack}>
        <Icon name="back" size={16} /> 목록
      </button>
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton height={300} />
      ) : (
        <>
          <header class="inquiry-head">
            <AppIcon slug={data.app} />
            <div>
              <h2>{data.name}</h2>
              <p class="m">{data.email}</p>
            </div>
            {data.status === "new" && <Wait since={data.created_at} />}
            <IconButton icon="close" label="닫고 목록 보기" onClick={onBack} />
          </header>
          <ul class="facts">
            <li>{kindLabel[data.kind]}</li>
            <li>
              {appName(data.app)} {data.app_version}
            </li>
            {data.os && <li>{data.os}</li>}
            <li>{when(data.created_at)}</li>
            {data.replied_at && <li>{when(data.replied_at)} 답함</li>}
          </ul>
          <p class="inquiry-message">{data.message}</p>
          <div class="actions">
            <a class="button is-main" href={mailLink(data)}>
              <Icon name="mail" size={16} /> 메일로 답하기
            </a>
            <div class="seg" role="group" aria-label="상태 바꾸기">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={data.status === status}
                  disabled={busy}
                  onClick={() => data.status !== status && move(status, `${statusLabel[status]}으로 옮김`)}
                >
                  {statusLabel[status]}
                </button>
              ))}
            </div>
            <p class={message?.bad ? "saved is-bad" : message?.seen ? "sr-only" : "saved"} role="status">
              {message?.text}
            </p>
          </div>
          <Memo saved={data.memo} draft={drafts.get(id)} keep={(memo) => drafts.set(id, memo)} save={saveMemo} />
        </>
      )}
    </article>
  );
}

function Memo({
  saved,
  draft,
  keep,
  save,
}: {
  saved: string;
  draft?: string;
  keep: (memo: string) => void;
  save: (memo: string) => Promise<void>;
}) {
  const [text, setText] = useState(draft ?? saved);
  const dirty = text !== saved;
  const over = Array.from(text).length - 2000;
  // 저장하지 않고 창을 닫으려 하면 브라우저가 한 번 묻게 한다
  useEffect(() => {
    if (!dirty) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [dirty]);
  // 칸을 떠나며 저장하는 것과 단추로 저장하는 것이 겹치면 한 번만 보낸다
  const sending = useRef<string | null>(null);
  const submit = async () => {
    if (!dirty || over > 0 || sending.current === text) return;
    sending.current = text;
    await save(text);
    sending.current = null;
  };
  return (
    <form
      class="memo"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div class="memo-head">
        <label for="memo">메모</label>
        {dirty && (
          <button type="submit" class="button" disabled={over > 0}>
            저장
          </button>
        )}
      </div>
      <textarea
        id="memo"
        rows={3}
        value={text}
        aria-invalid={over > 0}
        onInput={(event) => {
          setText(event.currentTarget.value);
          keep(event.currentTarget.value);
        }}
        // 다른 문의로 옮겨 가도 적던 것을 잃지 않게 칸을 떠날 때 저장한다
        onBlur={() => void submit()}
      />
      {over > 0 && (
        <p class="field-error" role="alert">
          {num(over)}자 넘침
        </p>
      )}
    </form>
  );
}
