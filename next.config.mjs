/**
 * 한국어 주소로 들어온 사람을 영어 페이지로 보내는 조건. 헤더에서 고른 언어가 먼저고,
 * 고른 적이 없으면 브라우저에서 가장 앞에 둔 언어가 한국어가 아닐 때 보낸다.
 * 언어를 말하지 않는 검색 로봇은 보내지 않는다. 보내면 한국어 페이지가 검색에서 사라진다.
 */
const wantsEnglish = [
  { has: [{ type: "cookie", key: "lang", value: "en" }] },
  {
    has: [{ type: "header", key: "accept-language" }],
    missing: [
      { type: "cookie", key: "lang", value: "(?:ko|en)" },
      {
        type: "header",
        key: "accept-language",
        // Node 의 fetch 는 아무 언어나 좋다는 뜻으로 * 를 보낸다
        value: "(?:\\*|[kK][oO](?:[-,;].*)?)",
      },
    ],
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // 그림은 크기마다 처음 부를 때 만들어져서, 가짓수가 많으면 방문자마다 새로 만드는 것을 기다린다.
    // 휴대폰(2배, 3배), 노트북, 큰 화면에 하나씩만 둔다. 가장 큰 그림의 폭이 2560 이다
    deviceSizes: [828, 1320, 1920, 2560],
    imageSizes: [64, 128, 256, 384],
  },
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
      ...wantsEnglish.flatMap(({ has, missing = [] }) =>
        [
          ["/", "/en"],
          // 파일과 API, 설치된 앱이 부르는 두 주소는 언어가 없다
          [
            "/:path((?!(?:en|ko|api|_next|_vercel)(?:/|$)|apps/[^/]+/(?:download|latest\\.json)$|\\.|.*\\.[^/]+$).+)",
            "/en/:path",
          ],
        ].map(([source, destination]) => ({
          source,
          destination,
          permanent: false,
          has,
          // 사이트 안에서 누른 링크는 그 링크의 언어를 따른다
          missing: [...missing, { type: "header", key: "rsc" }],
        })),
      ),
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
