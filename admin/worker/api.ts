import { apps } from "../shared/apps.ts";
import { readRange, type Range } from "../shared/period.ts";
import {
  visitDims,
  type AppDetail,
  type AppList,
  type ErrorList,
  type Inquiry,
  type InquiryList,
  type Overview,
  type Todo,
  type Visits,
} from "../shared/types.ts";
import { releases } from "./releases.ts";
import { Failure, rpc } from "./supabase.ts";

const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;
const STATUSES = ["new", "replied", "closed"];
const INQUIRY_KINDS = ["question", "bug", "idea"];

function range(query: URLSearchParams): Range {
  const result = readRange(query, Date.now());
  if (!result.ok) throw new Failure(400, result.error);
  return result.range;
}
const dates = ({ from, to }: Range) => ({ p_from: from, p_to: to });

/** 고르지 않았으면 null, 정해진 값이 아니면 거절한다 */
function choice(query: URLSearchParams, name: string, allowed: string[] | RegExp) {
  const value = query.get(name);
  if (!value) return null;
  const known = Array.isArray(allowed) ? allowed.includes(value) : allowed.test(value);
  if (!known) throw new Failure(400, `모르는 조건입니다: ${name}`);
  return value;
}

/** 다른 사이트가 로그인된 브라우저를 빌려 바꾸지 못하게, 우리 화면이 보낸 JSON 만 받는다 */
async function readBody(request: Request, url: URL) {
  if (request.headers.get("Origin") !== url.origin)
    throw new Failure(403, "다른 곳에서 온 요청은 받지 않습니다.");
  const type = request.headers.get("Content-Type")?.split(";")[0].trim();
  if (type?.toLowerCase() !== "application/json")
    throw new Failure(415, "JSON 만 받습니다.");
  if (Number(request.headers.get("Content-Length") ?? 0) > 20_000)
    throw new Failure(413, "보낸 내용이 너무 깁니다.");
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body))
    throw new Failure(400, "보낸 내용을 읽을 수 없습니다.");
  return body as Record<string, unknown>;
}

async function read(path: string, query: URLSearchParams, env: Env) {
  switch (path) {
    case "/api/todo":
      return rpc<Todo>(env, "admin_todo");

    case "/api/overview": {
      const picked = range(query);
      const [overview, summary] = await Promise.all([
        rpc<Omit<Overview, "range" | "apps">>(env, "admin_overview", dates(picked)),
        rpc<Omit<AppList, "range">>(env, "admin_apps", dates(picked)),
      ]);
      return { ...overview, range: picked, apps: summary.apps } satisfies Overview;
    }

    case "/api/visits": {
      const picked = range(query);
      const filters = Object.fromEntries(
        visitDims
          .filter((dim) => query.has(dim))
          .map((dim) => [dim, (query.get(dim) ?? "").slice(0, 200)]),
      );
      const visits = await rpc<Omit<Visits, "range">>(env, "admin_visits", {
        ...dates(picked),
        p_filters: filters,
      });
      return { ...visits, range: picked } satisfies Visits;
    }

    case "/api/apps": {
      const picked = range(query);
      const summary = await rpc<Omit<AppList, "range">>(env, "admin_apps", dates(picked));
      return { ...summary, range: picked } satisfies AppList;
    }

    case "/api/app": {
      const picked = range(query);
      const app = choice(query, "app", SLUG);
      if (!app) throw new Failure(400, "앱을 골라 주세요.");
      const detail = await rpc<Omit<AppDetail, "range">>(env, "admin_app", {
        ...dates(picked),
        p_app: app,
      });
      return { ...detail, range: picked } satisfies AppDetail;
    }

    case "/api/releases": {
      const repo = apps.find((app) => app.slug === query.get("app"))?.releases;
      return repo ? releases(repo) : { found: false, releases: [] };
    }

    case "/api/inquiries":
      return rpc<InquiryList>(env, "admin_inquiries", {
        p_status: choice(query, "status", STATUSES),
        p_app: choice(query, "app", SLUG),
        p_kind: choice(query, "kind", INQUIRY_KINDS),
        p_query: (query.get("q") ?? "").trim().normalize("NFC").slice(0, 100) || null,
        p_limit: 50,
        p_offset: Math.min(Math.max(Math.trunc(Number(query.get("offset"))) || 0, 0), 100_000),
      });

    case "/api/errors":
      return rpc<ErrorList>(env, "admin_errors", {
        p_state: choice(query, "state", ["open", "resolved"]),
        p_kind: choice(query, "kind", ["error", "security"]),
      });
  }

  const id = path.match(/^\/api\/inquiries\/(\d{1,15})$/)?.[1];
  if (id) {
    const inquiry = await rpc<Inquiry | null>(env, "admin_inquiry", { p_id: Number(id) });
    if (!inquiry) throw new Failure(404, "없는 문의입니다.");
    return inquiry;
  }
  throw new Failure(404, "없는 주소입니다.");
}

async function write(path: string, request: Request, url: URL, env: Env) {
  const body = await readBody(request, url);

  const id = path.match(/^\/api\/inquiries\/(\d{1,15})$/)?.[1];
  if (id) {
    const { status, memo } = body;
    if (status === undefined && memo === undefined)
      throw new Failure(400, "바꿀 것이 없습니다.");
    if (status !== undefined && !(typeof status === "string" && STATUSES.includes(status)))
      throw new Failure(400, "모르는 상태입니다.");
    if (memo !== undefined && !(typeof memo === "string" && Array.from(memo).length <= 2000))
      throw new Failure(400, "메모는 2,000자까지 적을 수 있습니다.");
    const inquiry = await rpc<Inquiry | null>(env, "admin_update_inquiry", {
      p_id: Number(id),
      p_status: status ?? null,
      p_memo: memo ?? null,
    });
    if (!inquiry) throw new Failure(404, "없는 문의입니다.");
    return inquiry;
  }

  const fingerprint = path.match(/^\/api\/errors\/([0-9a-f]{16})$/)?.[1];
  if (fingerprint) {
    const { resolved, count } = body;
    if (typeof resolved !== "boolean" || !Number.isSafeInteger(count))
      throw new Failure(400, "보낸 내용을 읽을 수 없습니다.");
    const saved = await rpc<{ resolved_at: string | null } | null>(env, "admin_resolve_error", {
      p_fingerprint: fingerprint,
      p_resolved: resolved,
      p_count: count,
    });
    if (!saved) throw new Failure(409, "그사이 이 오류가 또 났습니다. 목록을 새로 불러왔습니다.");
    return saved;
  }
  throw new Failure(404, "없는 주소입니다.");
}

export async function api(request: Request, url: URL, env: Env): Promise<Response> {
  try {
    switch (request.method) {
      case "GET":
        return Response.json(await read(url.pathname, url.searchParams, env));
      case "POST":
        return Response.json(await write(url.pathname, request, url, env));
      default:
        return Response.json({ error: "받지 않는 요청입니다." }, { status: 405, headers: { Allow: "GET, POST" } });
    }
  } catch (error) {
    if (error instanceof Failure)
      return Response.json({ error: error.message }, { status: error.status });
    console.error(
      JSON.stringify({ message: "처리하지 못한 오류", error: error instanceof Error ? error.name : "unknown" }),
    );
    return Response.json({ error: "알 수 없는 문제가 생겼습니다." }, { status: 500 });
  }
}
