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
        // 영어 페이지, API, 파일, 그리고 설치된 앱이 부르는 두 주소는 그대로 둔다
        source:
          "/:path((?!en(?:/|$)|ko(?:/|$)|api/|_next/|apps/[^/]+/download$|.*\\.).*)",
        destination: "/ko/:path",
      },
    ];
  },
};

export default nextConfig;
