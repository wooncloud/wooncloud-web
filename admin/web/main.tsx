import { render } from "preact";
import { useCallback, useEffect, useState } from "preact/hooks";
import type { Todo } from "../shared/types.ts";
import { useApi } from "./data.ts";
import { num } from "./format.ts";
import { AppsPage } from "./pages/apps.tsx";
import { ErrorsPage } from "./pages/errors.tsx";
import { InquiriesPage } from "./pages/inquiries.tsx";
import { OverviewPage } from "./pages/overview.tsx";
import { VisitsPage } from "./pages/visits.tsx";
import { followLinks, pageHref, useUrl } from "./router.ts";
import { Empty, Icon, PageHead, type IconName } from "./ui.tsx";

const pages: { path: string; label: string; icon: IconName }[] = [
  { path: "/", label: "한눈에", icon: "home" },
  { path: "/inquiries", label: "문의", icon: "inbox" },
  { path: "/visits", label: "방문", icon: "chart" },
  { path: "/apps", label: "앱", icon: "apps" },
  { path: "/errors", label: "오류", icon: "alert" },
];

const themes = [
  { id: "system", label: "기기 설정", icon: "device" },
  { id: "light", label: "밝게", icon: "sun" },
  { id: "dark", label: "어둡게", icon: "moon" },
] as const;

function ThemeButton() {
  const [picked, setPicked] = useState(localStorage.getItem("theme") ?? "system");
  const at = Math.max(0, themes.findIndex(({ id }) => id === picked));
  const next = themes[(at + 1) % themes.length];
  return (
    <button
      type="button"
      class="side-link"
      title={`누르면 ${next.label}`}
      onClick={() => {
        localStorage.setItem("theme", next.id);
        dispatchEvent(new Event("themechange"));
        setPicked(next.id);
      }}
    >
      <Icon name={themes[at].icon} />
      <span class="side-text">
        <span class="sr-only">테마 </span>
        {themes[at].label}
      </span>
    </button>
  );
}

function App() {
  const url = useUrl();
  const todo = useApi<Todo>("/api/todo");
  const refresh = useCallback(() => todo.reload(), [todo.reload]);
  useEffect(followLinks, []);

  const badges: Record<string, number> = {
    "/inquiries": todo.data?.inquiries.count ?? 0,
    "/errors": (todo.data?.errors.error ?? 0) + (todo.data?.errors.security ?? 0),
  };

  return (
    <div class="shell">
      <a class="skip" href="#main">
        본문으로 건너뛰기
      </a>
      <div class="side">
        <a class="brand" href={pageHref(url, "/")}>
          <img src="/logo.webp" alt="" width={28} height={28} />
          <span>운구름 어드민</span>
        </a>
        <nav class="nav" aria-label="화면">
          {pages.map(({ path, label, icon }) => (
            <a key={path} href={pageHref(url, path)} aria-current={url.pathname === path ? "page" : undefined}>
              <Icon name={icon} size={20} />
              <span>{label}</span>
              {badges[path] > 0 && (
                <span class="badge">
                  {num(badges[path])}
                  <span class="sr-only">건 남음</span>
                </span>
              )}
            </a>
          ))}
        </nav>
        <div class="side-foot">
          <ThemeButton />
          <a class="side-link" href="/cdn-cgi/access/logout">
            <Icon name="leave" />
            <span class="side-text">로그아웃</span>
          </a>
        </div>
      </div>
      <main id="main" class="main" tabIndex={-1}>
        {url.pathname === "/" ? (
          <OverviewPage url={url} todo={todo} />
        ) : url.pathname === "/inquiries" ? (
          <InquiriesPage url={url} onChange={refresh} />
        ) : url.pathname === "/visits" ? (
          <VisitsPage url={url} />
        ) : url.pathname === "/apps" ? (
          <AppsPage url={url} />
        ) : url.pathname === "/errors" ? (
          <ErrorsPage url={url} onChange={refresh} />
        ) : (
          <>
            <PageHead title="없는 화면" />
            <Empty title="이 주소에는 화면이 없습니다">
              <a href="/">한눈에로 가기</a>
            </Empty>
          </>
        )}
      </main>
    </div>
  );
}

const root = document.getElementById("root");
if (root) render(<App />, root);
