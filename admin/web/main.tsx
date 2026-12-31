import { render } from "preact";
import { useCallback, useEffect, useState } from "preact/hooks";
import type { Todo } from "../shared/types.ts";
import { useApi } from "./data.ts";
import { num } from "./format.ts";
import { Cloud, Icon } from "./icons.tsx";
import { AppsPage } from "./pages/apps.tsx";
import { ErrorsPage } from "./pages/errors.tsx";
import { InquiriesPage } from "./pages/inquiries.tsx";
import { OverviewPage } from "./pages/overview.tsx";
import { VisitsPage } from "./pages/visits.tsx";
import { followLinks, pageHref, useUrl } from "./router.ts";
import { TipHost } from "./tip.tsx";
import { Empty, IconButton, PageTitle } from "./ui.tsx";

const pages = [
  { path: "/", label: "한눈에" },
  { path: "/inquiries", label: "문의" },
  { path: "/visits", label: "방문" },
  { path: "/apps", label: "앱" },
  { path: "/errors", label: "오류" },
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
    <IconButton
      icon={themes[at].icon}
      label={`테마 ${themes[at].label}`}
      onClick={() => {
        localStorage.setItem("theme", next.id);
        dispatchEvent(new Event("themechange"));
        setPicked(next.id);
      }}
    />
  );
}

function App() {
  const url = useUrl();
  const todo = useApi<Todo>("/api/todo");
  const refresh = useCallback(() => todo.reload(), [todo.reload]);
  useEffect(followLinks, []);

  const left: Record<string, number> = {
    "/inquiries": todo.data?.inquiries.count ?? 0,
    "/errors": (todo.data?.errors.error ?? 0) + (todo.data?.errors.security ?? 0),
  };

  return (
    <div class="shell">
      <a class="skip" href="#main">
        본문으로 건너뛰기
      </a>
      <header class="side">
        <a class="logo" href={pageHref(url, "/")} aria-label="운구름 어드민">
          <Cloud width={30} />
        </a>
        <nav aria-label="화면">
          {pages.map(({ path, label }) => (
            <a key={path} href={pageHref(url, path)} aria-current={url.pathname === path ? "page" : undefined}>
              {label}
              {left[path] > 0 && (
                <span class="left">
                  {left[path] > 99 ? "99+" : num(left[path])}
                  <span class="sr-only">건 남음</span>
                </span>
              )}
            </a>
          ))}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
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
            <PageTitle title="없는 화면" />
            <Empty>
              없는 화면입니다 <a href="/">한눈에로</a>
            </Empty>
          </>
        )}
      </main>
      <div class="tools">
        <ThemeButton />
        <a class="icon-button" href="/cdn-cgi/access/logout" aria-label="로그아웃" title="로그아웃">
          <Icon name="leave" />
        </a>
      </div>
      <TipHost />
    </div>
  );
}

const root = document.getElementById("root");
if (root) render(<App />, root);
