/** @type {import('next').NextConfig} */
const nextConfig = {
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
    return moved.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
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
