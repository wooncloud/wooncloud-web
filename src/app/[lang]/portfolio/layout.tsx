import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { ADS_ACCOUNT } from "@/lib/ads";

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Google AdSense. React 가 head 로 옮기고 한 번만 부른다 */}
      <script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS_ACCOUNT}`}
        crossOrigin="anonymous"
      />
      <SiteHeader />
      <main className="wrap flex-1 [word-break:keep-all]">{children}</main>
      <SiteFooter />
    </div>
  );
}
