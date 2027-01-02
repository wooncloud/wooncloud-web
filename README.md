# wooncloud-web

운구름이 만드는 앱과 게임을 소개하고 다운로드하거나 바로 하는 곳이자, 풀스택 개발자 운구름의 포트폴리오 웹사이트입니다.

🔗 **[https://wooncloud.com](https://wooncloud.com)**

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Database**: Supabase
- **Icons**: Lucide React

## Features

- 프로필 및 소개
- 카테고리별 기술 스택
- 경력 사항 (Experience)
- 프로젝트 포트폴리오
- 자격증 및 학력
- 소셜 링크 (Blog, GitHub, LinkedIn)
- 앱 소개, 다운로드, 업데이트 주소 (`/apps/<slug>`)
- 게임 소개와 바로 하기 (`/apps/<slug>`)
- 앱 도움말 (`/apps/<slug>/help`)
- 앱 문의 (`/support`)
- 개인정보 처리방침 (`/privacy`)

## 앱을 더하거나 내놓기

`src/lib/data/apps.ts`에 앱을 한 덩어리 더하면 앱 페이지, 홈 목록, sitemap, 문의 선택지, `/apps/<slug>/download`, `/apps/<slug>/latest.json`이 함께 생깁니다. 글은 `{ ko, en }`으로 두 언어를 함께 적습니다. 아이콘은 여백 없이 꽉 찬 정사각형 webp(한 변 400px 이상)로 두고, 모서리는 한 변의 22.6%로 둥글립니다. 기능 화면은 16:10 webp(가로 1920px 이상)로 `public/resources/apps/<slug>/features/<기능 id>.webp`에 두고, 보여 줄 차례대로 `features`에 적습니다. 화면 속 글이 언어마다 다르면 영어로 찍은 것을 `<기능 id>-en.webp`로 두고 `en`에 적습니다. 첫 번째가 가장 크고 뒤로 갈수록 작아집니다. 홈에 놓을 한 장은 `home`에 그 `id`로 적습니다. 이미 배포한 화면을 바꿀 때는 파일 이름도 바꿉니다(예: `arrange.webp`를 `arrange-ko.webp`로). 같은 이름이면 서버와 브라우저가 옛 그림을 몇 시간 더 보여 줄 수 있습니다. `release`를 적고 `status`를 `"released"`로 바꾸면 다운로드가 열립니다. 직접 나눠 주는 앱은 `release`에 GitHub 저장소와 파일 이름을, 앱스토어에 낸 앱은 앱스토어 주소를 적습니다.

윈도우용은 Microsoft Store로 냅니다. `release.windows`에 스토어 주소를, `os.windows`에 돌아가는 윈도우를 함께 적습니다. 스토어에서 누구나 받을 수 있게 된 뒤에 적어야 다운로드가 끊기지 않습니다. 둘 다 적은 앱의 페이지에는 맥 파일과 Microsoft Store로 가는 단추가 하나씩 놓입니다. 맥용이 아직이면 `release`에 `windows`만 적습니다. 그러면 윈도우 단추 하나만 나옵니다. `/apps/<slug>/download`는 누른 사람의 운영체제에 맞는 곳으로 보내고, `?os=mac`이나 `?os=windows`를 붙이면 그것을 따릅니다. 맥용이 아직인 앱을 맥에서 부르면 앱 페이지로 보냅니다.

도움말은 `src/lib/data/help.ts`에 적습니다. 앱을 하나 더하면 `/apps/<slug>/help`가 생기고, 앱 페이지의 도움말 단추와 문의의 링크, sitemap에도 함께 나옵니다. 적지 않은 앱의 도움말 주소는 404입니다. 그림은 넣을 자리에 `{ image: { src, en, width, height, alt } }`를 더합니다.

Google AdSense 광고는 포트폴리오에서만 부릅니다(`src/lib/ads.ts`). 다운로드 단추처럼 꾸민 광고가 진짜 단추 곁에 뜰 수 있어, 홈과 앱, 문의에는 부르지 않습니다.

브라우저에서 바로 하는 게임은 `game: true`, `status: "web"`으로 적고 `url`에 게임의 주소를 언어마다 적습니다. 홈에서는 앱과 나누어 "게임"에 놓입니다. "바로 하기"는 `/apps/<slug>/play`를 거쳐 게임을 새 탭에 엽니다. 게임 화면은 16:9 webp(1920×1080)로 둡니다. `og`에는 링크를 나눌 때 보일 그림(1200×630 jpg)을 적습니다. 어드민이 이름과 아이콘을 보여 주려면 `admin/shared/apps.ts`에도 더합니다.

그림은 크기마다 처음 부를 때 서버가 만들고, 그 사이 방문자가 기다립니다. 그림을 더하거나 바꿔 배포한 뒤에는 `node scripts/warm-images.mjs`로 미리 불러 둡니다.

앱 목록은 홈에 있습니다. `/apps`와 `/en/apps`는 홈으로 넘깁니다.

`/apps/<slug>/latest.json`은 이미 설치된 앱이 새 버전을 물어보는 주소라 바꾸지 않습니다.

## 언어와 테마

한국어 주소에는 아무것도 붙이지 않고(`/support`) 영어 주소에는 `/en`을 붙입니다(`/en/support`). 페이지는 모두 `src/app/[lang]`에 있고, `next.config.mjs`의 rewrites가 한국어 주소를 안쪽의 `/ko`로 잇습니다. 사이트 안의 링크는 `src/components/LangLink.tsx`를 씁니다.

한국어 주소로 들어와도 브라우저에서 가장 앞에 둔 언어가 한국어가 아니면 영어 페이지로 보냅니다(`next.config.mjs`의 `wantsEnglish`). 헤더에서 언어를 고르면 `lang` 쿠키로 기억하고 그것을 먼저 따릅니다. 언어를 말하지 않는 검색 로봇과 파일, API, 설치된 앱이 부르는 주소는 보내지 않습니다.

라이트와 다크는 처음에 기기 설정을 따르고, 헤더에서 고르면 그것을 기억합니다. 언어도 헤더에서 바꿉니다. 색은 `src/app/globals.css`의 변수로 정하고, 회색은 모두 무채색입니다.

## 글꼴

[Wanted Sans](https://github.com/wanteddev/wanted-sans)(SIL Open Font License 1.1)를 세 조각으로 나눠 `src/assets/fonts`에 두었습니다. 라틴, 이 사이트의 글에 나오는 한글, 나머지 한글입니다. 사이트의 글을 많이 바꾸면 `src/assets/fonts/build.py`로 다시 나눕니다. 다시 나누지 않아도 글자는 나머지 조각에서 나옵니다.

## 방문 기록

`src/lib/track.ts`가 방문, 다운로드, 업데이트 확인을 Supabase의 `site_events`에 남깁니다. 게임을 연 것도 다운로드(`download`)로 남기고 앱 이름으로 가릅니다. 쿠키를 쓰지 않고 IP 주소를 저장하지 않으며 400일이 지나면 지웁니다. 운영 사이트에서만 남기며, 다른 곳에서 시험하려면 `TRACK_EVENTS=1`로 켭니다.

## 환경 변수

| 이름                                                        | 쓰임                                              |
| ----------------------------------------------------------- | ------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 문의 저장과 keep-alive                            |
| `DISCORD_WEBHOOK_URL`                                       | 새 문의 알림. 서버에서만 읽고, 없으면 알리지 않음 |

문의는 Supabase의 `app_inquiries` 테이블에 저장합니다. 테이블은 `supabase/migrations`에 있습니다.

문의는 한 사람이 10분에 5건, 모두 합쳐 60건까지 받습니다. 문의, 방문, 오류 기록은 테이블마다 크기 상한이 있어, 누가 마구 보내도 DB가 차지 않습니다. 상한은 `supabase/migrations/20270101000000_fill_limits.sql`에 있습니다. 테이블이 가득 차면 `is full` 오류로 GitHub 이슈가 열립니다. 이때 필요 없는 줄을 지우고 그 테이블에 `vacuum full`을 하면 다시 받습니다.
