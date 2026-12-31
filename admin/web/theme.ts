// 그리기 전에 테마를 정해 깜빡임을 막는다. index.html 이 가장 먼저 부른다.
const dark = matchMedia("(prefers-color-scheme: dark)");

function apply() {
  const picked = localStorage.getItem("theme");
  document.documentElement.dataset.theme =
    picked === "light" || picked === "dark"
      ? picked
      : dark.matches
        ? "dark"
        : "light";
}

apply();
dark.addEventListener("change", apply);
addEventListener("themechange", apply);
addEventListener("storage", apply);
