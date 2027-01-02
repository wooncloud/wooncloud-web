import Link from "@/components/LangLink";
import type { Lang, LangProps } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";

interface Section {
  title: string;
  body: string[];
  link?: { href: string; label: string };
}

/**
 * 앱스토어에도 이 주소를 적는다. 사이트나 앱이 다루는 정보가 바뀌면 여기부터 고친다.
 * 근거: 문의는 api/support, 방문 기록은 lib/track.ts 와 supabase/migrations 의 site_events,
 * 오류는 lib/report.ts 와 lib/scrub.ts, Google 은 [lang]/layout.tsx
 */
const text: Record<
  Lang,
  {
    title: string;
    description: string;
    since: string;
    sections: Section[];
    ask: string;
    support: string;
  }
> = {
  ko: {
    title: "개인정보 처리방침",
    description: "운구름의 앱과 이 사이트가 다루는 정보입니다.",
    since: "2027년 1월 2일부터",
    sections: [
      {
        title: "앱",
        body: [
          "Sorifold를 비롯한 운구름의 앱으로 만들고 여는 파일은 내 컴퓨터에 있고, 운구름에게 보내지 않습니다. 직접 켠 동기화나 직접 연결한 서비스로는 나갈 수 있습니다. 앱을 지워도 파일은 남으므로, 필요 없으면 직접 지우면 됩니다.",
          "앱 안에서 업데이트하는 앱은 새 버전을 확인할 때 현재 버전을 보냅니다. 앱 이름, 버전, 나라를 아래 방문 기록과 같은 방식으로 남깁니다.",
          "Microsoft Store에서 받은 앱은 스토어가 업데이트하므로 이 정보를 보내지 않습니다. 설치와 오류 정보는 Microsoft가 다루고, 운구름은 스토어가 모아 준 통계와 오류 기록, 후기를 봅니다.",
          "윈도우의 국가가 미국이면, Microsoft Store에서 받은 앱은 설치한 뒤 윈도우에 나이대를 한 번 물어봅니다. 캘리포니아 법에 따른 것입니다. 정확한 나이나 생일은 묻지 않습니다. 받은 나이대는 쓰지 않고 바로 버리며, 물어봤다는 표시만 컴퓨터에 남깁니다. 윈도우 설정에서 계정 정보를 볼 수 없게 해 두어도 앱은 똑같이 쓸 수 있습니다.",
          "윈도우에서는 Microsoft Edge WebView2로 화면을 보여 줍니다. WebView2는 진단 정보를 Microsoft로 보냅니다. 꼭 필요하지 않은 것은 윈도우 설정의 ‘진단 및 피드백’에서 끌 수 있습니다.",
          "AI 기능을 쓰면 직접 연결한 AI 서비스로 필요한 내용이 전해집니다. 그 정보는 그 서비스의 방침을 따릅니다.",
          "Commitfold는 연 저장소의 새 변경과 Pull Request를 확인하려고 GitHub처럼 그 저장소가 있는 서버에 자동으로 접속합니다. 컴퓨터의 기존 Git과 GitHub CLI 인증 정보를 쓰며, 운구름은 인증 정보도 저장소 내용도 받지 않습니다. 새 변경 확인은 설정의 ‘자동 Fetch’에서 끌 수 있습니다.",
          "Nabifold에서 Git 동기화를 켜면 노트가 든 폴더에서 바뀐 파일이 그 폴더에 정해 둔 Git 저장소로 올라갑니다. 켜기 전에 어느 폴더가 어디로 올라가는지 보여 주고 묻습니다. 설정의 ‘Git’에서 언제든 끌 수 있습니다. 컴퓨터의 기존 Git 인증 정보를 쓰며, 운구름은 인증 정보도 노트 내용도 받지 않습니다. Mac App Store에서 받은 Nabifold에는 이 기능이 없습니다.",
          "인터넷 주소의 이미지나 웹 페이지를 앱에서 보면, 그 사이트가 IP 주소를 알 수 있습니다.",
        ],
      },
      {
        title: "문의",
        body: [
          "문의를 보내면 이름, 이메일, 내용, 앱 버전, OS 정보를 저장합니다. 답변과 앱, 게임 수정에만 쓰고, 지워 달라고 하면 지웁니다.",
        ],
      },
      {
        title: "방문 기록",
        body: [
          "방문한 페이지와 언어, 들어온 사이트나 링크, 나라, 기기와 브라우저의 종류, 앱을 다운로드하거나 게임을 연 횟수를 남깁니다. 이 자체 방문 기록에는 쿠키를 쓰지 않습니다. 400일이 지나면 지웁니다.",
          "헤더에서 언어를 고르면 그 언어를 쿠키로 1년 동안 기억합니다.",
          "같은 날 다시 온 사람을 한 명으로 세려고 IP 주소와 브라우저 정보로 날마다 바뀌는 값을 만들어 함께 남깁니다. IP 주소는 저장하지 않습니다.",
          "사이트에서 오류가 나면 이메일이나 번호처럼 보이는 글을 지운 오류 내용을 남깁니다.",
        ],
      },
      {
        title: "Google",
        body: [
          "방문 통계와 광고에 Google Analytics와 Google AdSense를 씁니다. 두 서비스는 쿠키를 씁니다.",
        ],
        link: {
          href: "https://policies.google.com/technologies/partner-sites?hl=ko",
          label: "Google이 정보를 쓰는 방법과 끄는 방법",
        },
      },
      {
        title: "정보를 맡긴 곳",
        body: [
          "사이트는 Vercel이, 문의와 방문 기록은 Supabase의 서울 서버가 맡습니다. 문의를 읽는 화면은 Cloudflare를 거칩니다. 설치 파일은 GitHub나 Microsoft Store에서 다운로드합니다.",
          "정보는 암호화된 연결(HTTPS)로 주고받고, 문의는 로그인한 운영자만 읽습니다.",
        ],
      },
    ],
    ask: "내 정보를 확인하거나 지우고 싶으면 ",
    support: "문의해 주세요",
  },
  en: {
    title: "Privacy",
    description:
      "What wooncloud’s apps and this site do with your information.",
    since: "In effect from January 2, 2027",
    sections: [
      {
        title: "Apps",
        body: [
          "Files you make or open in wooncloud’s apps, including Sorifold, are kept on your computer and are not sent to wooncloud. They can go to a sync service you turn on or another service you connect yourself. The files remain if you remove the app, so delete them yourself if you no longer need them.",
          "Apps with a built-in updater send their current version number when they check for a new one. The app name, version and country are recorded the same way as the visits below.",
          "Apps from the Microsoft Store are updated by the Store and do not send this. Microsoft handles install and error information, and wooncloud sees the statistics, error reports and reviews the Store provides.",
          "If your country or region in Windows is the United States, apps from the Microsoft Store ask Windows for your age range once after you install them, to comply with a California law. They do not ask for your exact age or date of birth. The range is not used and is discarded right away. Only a note that the app asked is kept on your computer. The app works the same if you turn off access to your account info in Windows Settings.",
          "On Windows, the apps use Microsoft Edge WebView2 to show their windows. WebView2 sends diagnostic data to Microsoft. You can turn off the optional part in Windows Settings under Diagnostics & feedback.",
          "If you use AI features, the content they need goes to the AI service you connected, under that service’s own policy.",
          "Commitfold connects on its own to the server that hosts the repository you open, such as GitHub, to check for new changes and pull requests. It uses the Git credentials and GitHub CLI login already on your computer, and wooncloud does not receive any of it. You can turn off checking for new changes with “Auto fetch” in Settings.",
          "If you turn on Git sync in Nabifold, changed files in your notes folder are sent to the Git repository set up for that folder. Before it is turned on, the app shows which folder goes where and asks. You can turn it off at any time in Settings under “Git”. It uses the Git credentials already on your computer, and wooncloud does not receive any of it. Nabifold from the Mac App Store does not have this feature.",
          "If you view an image or page from the web in an app, that site can see your IP address.",
        ],
      },
      {
        title: "Support",
        body: [
          "When you send a message, your name, email, message, app version and system details are stored. They are used only to reply and to fix the apps and games, and are deleted if you ask.",
        ],
      },
      {
        title: "Visits",
        body: [
          "The site records pages viewed and their language, the site or link you came from, your country, the type of device and browser, app downloads and game launches. These records use no cookies and are deleted after 400 days.",
          "If you pick a language in the header, a cookie remembers it for one year.",
          "To count someone who returns the same day only once, a value made from the IP address and browser details is recorded too. It changes every day, and the IP address itself is not stored.",
          "If the site hits an error, the error text is saved with anything that looks like an email or number removed.",
        ],
      },
      {
        title: "Google",
        body: [
          "Google Analytics and Google AdSense are used for statistics and ads. Both use cookies.",
        ],
        link: {
          href: "https://policies.google.com/technologies/partner-sites?hl=en",
          label: "How Google uses this information and how to opt out",
        },
      },
      {
        title: "Service providers",
        body: [
          "Vercel hosts the site. Supabase stores messages and visit records in Seoul, South Korea. Messages are read through a page on Cloudflare. Installers are downloaded from GitHub or the Microsoft Store.",
          "Information is sent over an encrypted connection (HTTPS), and only the signed-in operator can read messages.",
        ],
      },
    ],
    ask: "To see or delete your information, ",
    support: "get in touch",
  },
};

export async function generateMetadata({ params }: LangProps) {
  const { lang } = await params;
  const { title, description } = text[lang];
  return generatePageMetadata({ lang, title, description, path: "/privacy" });
}

export default async function PrivacyPage({ params }: LangProps) {
  const t = text[(await params).lang];
  const linkClass =
    "rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <article className="wrap max-w-[41rem] pt-10 md:pt-16">
      <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
        {t.title}
      </h1>
      <p className="mt-1.5 text-muted-foreground">{t.since}</p>

      <div className="mt-8 space-y-8 leading-relaxed text-muted-foreground md:mt-10">
        {t.sections.map(({ title, body, link }) => (
          <section key={title}>
            <h2 className="font-semibold text-foreground">{title}</h2>
            {body.map((line) => (
              <p key={line} className="mt-1.5">
                {line}
              </p>
            ))}
            {link && (
              <p className="mt-1.5">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener"
                  className={linkClass}
                >
                  {link.label}
                </a>
              </p>
            )}
          </section>
        ))}
        <p className="border-t pt-8">
          {t.ask}
          <Link href="/support" className={linkClass}>
            {t.support}
          </Link>
          .
        </p>
      </div>
    </article>
  );
}
