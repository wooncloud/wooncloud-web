/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            // 광고와 통계가 바깥 스크립트를 부르므로 script-src 는 정하지 않는다
            key: "Content-Security-Policy",
            value:
              "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
  async redirects() {
    // 포트폴리오를 /portfolio 아래로 옮기기 전 주소로 들어온 사람을 새 자리로 보낸다
    const moved = [
      ["/project/:path*", "/portfolio/project/:path*"],
      ["/experience/:path*", "/portfolio/experience/:path*"],
      ["/contact", "/support"],
      // 한국어 페이지의 주소는 언어를 붙이지 않은 것 하나뿐이다
      ["/ko", "/"],
      ["/ko/:path*", "/:path*"],
    ];
    // 이름을 바꾼 앱. 설치된 앱이 부르는 주소까지 통째로 새 이름 아래로 보낸다
    const renamed = [
      ["gitdesk", "commitfold"],
      ["mdview", "nabifold"],
    ];
    for (const [from, to] of renamed)
      for (const lang of ["", "/en"])
        moved.push([
          `${lang}/apps/${from}/:path*`,
          `${lang}/apps/${to}/:path*`,
        ]);
    return [
      ...moved.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      // 앱 목록은 홈에 있다. 앱이 늘면 다시 둘 수 있으므로 영구로 넘기지 않는다
      { source: "/apps", destination: "/", permanent: false },
      { source: "/en/apps", destination: "/en", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/ko" },
      {
        // 영어 페이지와 설치된 앱이 부르는 두 주소는 그대로 둔다.
        // 실제로 있는 파일과 API 는 여기까지 오지 않는다. 없는 것은 한국어 404 화면이 받는다.
        // sitemap.xml 은 next dev 에서만 여기까지 온다
        source:
          "/:path((?!en(?:/|$)|ko(?:/|$)|apps/[^/]+/(?:download|latest\\.json)$|sitemap\\.xml$).*)",
        destination: "/ko/:path",
      },
    ];
  },
};

export default nextConfig;
