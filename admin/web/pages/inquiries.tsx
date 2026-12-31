import { useEffect, useRef, useState } from "preact/hooks";
import type { Inquiry, InquiryList, InquiryRow, InquiryStatus } from "../../shared/types.ts";
import { apps, appName, GENERAL } from "../../shared/apps.ts";
import { post, useApi } from "../data.ts";
import { elapsed, kindLabel, num, statusLabel, when } from "../format.ts";
import { go, withQuery } from "../router.ts";
import { Empty, Failed, Fresh, Icon, PageHead, Skeleton } from "../ui.tsx";
import { mailLink } from "../mail.ts";

const STATUSES = ["new", "replied", "closed"] as const;
/** 이만큼 기다리게 했으면 눈에 띄게 한다 */
const LATE_DAYS = 3;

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
    <div class={id ? "inquiries is-open" : "inquiries"}>
      <div class="inquiry-side">
        <PageHead title="문의" />
        <Filters url={url} status={status} data={data} />
        {lost && lost !== id && (
          <p class="notice is-bad" role="alert">
            <span>메모를 저장하지 못했습니다. 적던 글은 이 창에 남아 있습니다.</span>
            <a class="more" href={withQuery(url, { id: lost })}>
              그 문의 열기
            </a>
          </p>
        )}
        {error ? (
          <Failed error={error} retry={loaded.reload} />
        ) : !data ? (
          <Skeleton rows={5} height={76} />
        ) : !data.rows.length ? (
          <Nothing status={status} filtered={filtered} />
        ) : (
          <Fresh loading={loading}>
            <p class="note list-note">
              {num(data.total)}건 · {status === "new" ? "오래 기다린 것부터" : "새것부터"}
            </p>
            <Rows key={path} path={path} first={data} url={url} picked={id} />
          </Fresh>
        )}
      </div>
      <div class="inquiry-main">
        {id ? (
          <Detail key={id} id={id} onBack={back} onChange={changed} drafts={drafts} setLost={setLost} />
        ) : data && !data.rows.length ? null : (
          <p class="inquiry-hint">왼쪽에서 문의를 고르면 여기에 펼쳐집니다.</p>
        )}
      </div>
    </div>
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

  const count = (value: number | undefined) => (data ? ` ${num(value ?? 0)}` : "");
  const total = data && Object.values(data.status).reduce((sum, value) => sum + value, 0);
  const slugs = [...new Set([...apps.map(({ slug }) => slug), GENERAL, ...Object.keys(data?.app ?? {})])];
  const pick = (key: string) => (event: { currentTarget: HTMLSelectElement }) =>
    go(withQuery(url, { [key]: event.currentTarget.value || null, id: null }));

  return (
    <div class="filters">
      <div class="segmented" role="group" aria-label="상태">
        {STATUSES.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => go(withQuery(url, { status: value === "new" ? null : value, id: null }))}
          >
            {statusLabel[value]}
            <span class="count">{count(data?.status[value])}</span>
          </button>
        ))}
        <button type="button" aria-pressed={status === "all"} onClick={() => go(withQuery(url, { status: "all", id: null }))}>
          모두<span class="count">{count(total)}</span>
        </button>
      </div>
      <div class="filter-row">
        <label class="field">
          <span class="sr-only">앱</span>
          <select value={params.get("app") ?? ""} onChange={pick("app")}>
            <option value="">모든 앱</option>
            {slugs.map((slug) => (
              <option key={slug} value={slug}>
                {appName(slug)}
                {data && ` (${num(data.app[slug] ?? 0)})`}
              </option>
            ))}
          </select>
        </label>
        <label class="field">
          <span class="sr-only">종류</span>
          <select value={params.get("kind") ?? ""} onChange={pick("kind")}>
            <option value="">모든 종류</option>
            {(["question", "bug", "idea"] as const).map((kind) => (
              <option key={kind} value={kind}>
                {kindLabel[kind]}
                {data && ` (${num(data.kind[kind] ?? 0)})`}
              </option>
            ))}
          </select>
        </label>
        <label class="field field-search">
          <span class="sr-only">이름, 이메일, 내용, 메모에서 찾기</span>
          <input
            type="search"
            placeholder="이름, 이메일, 내용, 메모"
            maxLength={100}
            value={text}
            onInput={(event) => setText(event.currentTarget.value)}
          />
        </label>
      </div>
    </div>
  );
}

const Nothing = ({ status, filtered }: { status: string; filtered: boolean }) =>
  filtered ? (
    <Empty title="조건에 맞는 문의가 없습니다">앱, 종류, 찾는 말을 바꿔 보세요.</Empty>
  ) : status === "new" ? (
    <Empty title="답할 문의가 없습니다">새 문의가 오면 여기에 놓입니다.</Empty>
  ) : (
    <Empty title="아직 문의가 없습니다">wooncloud.com/support 에서 보낸 문의가 여기에 쌓입니다.</Empty>
  );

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
      <ul class="inquiry-list">
        {rows.map((row) => (
          <li key={row.id}>
            <a data-id={row.id} href={withQuery(url, { id: String(row.id) })} aria-current={picked === String(row.id) ? "true" : undefined}>
              <span class="inquiry-top">
                <span>
                  {appName(row.app)} · {kindLabel[row.kind]}
                </span>
                <Waiting row={row} />
              </span>
              <span class="inquiry-name">{row.name}</span>
              <span class="inquiry-preview">{row.preview}</span>
              {row.has_memo && <span class="inquiry-memo">메모 있음</span>}
            </a>
          </li>
        ))}
      </ul>
      {more.error && <Failed error={more.error} retry={more.reload} />}
      {rows.length < first.total && (
        <button type="button" class="button wide" disabled={more.loading} onClick={() => setOffset(rows.length)}>
          {more.loading ? "불러오는 중" : `더 보기 (${num(first.total - rows.length)}건 남음)`}
        </button>
      )}
    </>
  );
}

/** 답할 것이면 얼마나 기다렸는지, 답했으면 며칠 걸렸는지 */
function Waiting({ row }: { row: Pick<InquiryRow, "status" | "created_at" | "replied_at"> }) {
  if (row.status === "new") {
    const { days, text } = elapsed(row.created_at);
    return (
      <span class={days >= LATE_DAYS ? "wait is-late" : "wait"}>{text ? `${text}째 기다림` : "방금 옴"}</span>
    );
  }
  if (row.replied_at) {
    const took = elapsed(row.created_at, Date.parse(row.replied_at)).text;
    return <span class="wait">{took ? `${took} 만에 답함` : "바로 답함"}</span>;
  }
  return <span class="wait">{statusLabel[row.status]}</span>;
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
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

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
        setMessage({ text: done });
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
    if (await save({ memo }, "메모를 저장했습니다.")) {
      if (drafts.get(id) === memo) drafts.delete(id);
      setLost(null);
    } else setLost(id);
  };

  return (
    <article class="inquiry">
      <button ref={top} type="button" class="more inquiry-back" onClick={onBack}>
        <Icon name="back" size={16} /> 목록으로
      </button>
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={6} height={28} />
      ) : (
        <>
          <header class="inquiry-head">
            <p class="inquiry-top">
              <span>
                {appName(data.app)} · {kindLabel[data.kind]}
              </span>
              <Waiting row={data} />
            </p>
            <h2>{data.name}</h2>
            <p class="inquiry-mail">{data.email}</p>
          </header>
          <dl class="facts">
            <div>
              <dt>받은 때</dt>
              <dd>{when(data.created_at)}</dd>
            </div>
            {data.app_version && (
              <div>
                <dt>앱 버전</dt>
                <dd>{data.app_version}</dd>
              </div>
            )}
            {data.os && (
              <div>
                <dt>OS</dt>
                <dd>{data.os}</dd>
              </div>
            )}
            {data.replied_at && (
              <div>
                <dt>답한 때</dt>
                <dd>{when(data.replied_at)}</dd>
              </div>
            )}
          </dl>
          <p class="inquiry-message">{data.message}</p>
          <div class="actions">
            <a class="button is-main" href={mailLink(data)}>
              <Icon name="mail" size={16} /> 메일로 답하기
            </a>
            {data.status !== "replied" && (
              <button type="button" class="button" disabled={busy} onClick={() => move("replied", "답함으로 옮겼습니다.")}>
                답함으로 표시
              </button>
            )}
            {data.status !== "closed" && (
              <button type="button" class="button" disabled={busy} onClick={() => move("closed", "닫았습니다.")}>
                닫기
              </button>
            )}
            {data.status !== "new" && (
              <button type="button" class="button" disabled={busy} onClick={() => move("new", "답할 것으로 되돌렸습니다.")}>
                답할 것으로 되돌리기
              </button>
            )}
          </div>
          {data.status === "new" && <p class="note">메일을 보낸 뒤 답함으로 표시해 주세요. 보냈는지는 여기서 알 수 없습니다.</p>}
          <Memo saved={data.memo} draft={drafts.get(id)} keep={(memo) => drafts.set(id, memo)} save={saveMemo} />
          <p class={message?.bad ? "saved is-bad" : "saved"} role="status">
            {message?.text}
          </p>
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
      <label for="memo">메모</label>
      <textarea
        id="memo"
        rows={3}
        value={text}
        placeholder="나만 봅니다"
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
          2,000자까지 적을 수 있습니다. {num(over)}자를 줄여 주세요.
        </p>
      )}
      <button type="submit" class="button" disabled={!dirty || over > 0}>
        메모 저장
      </button>
    </form>
  );
}
