# 운구름 어드민

`admin.wooncloud.com` 에서 여는 관리 화면이다. 문의에 답하고, 방문·다운로드·앱 사용·오류를 본다. 사이트(Vercel)와는 따로 도는 Cloudflare Worker 하나가 화면 파일과 API 를 함께 내보낸다.

| 화면 | 답하는 물음 |
| --- | --- |
| 한눈에 | 지금 할 일이 있나. 이번 기간은 이전 기간과 견주어 어떤가 |
| 문의 | 누가 얼마나 기다리고 있나. 무엇이라고 했고 어디까지 답했나 |
| 방문 | 누가 어디서 와서 무엇을 보나 |
| 앱 | 소개를 본 사람이 다운로드하나. 어느 버전이 쓰이나 |
| 오류 | 고칠 것이 있나. 얼마나 자주, 언제부터 나나 |

회색은 모두 무채색이고 밝은 테마와 어두운 테마가 있다. 색은 늘고 줄음, 심각도, 앱끼리 견줄 때만 쓴다. 화면에는 설명 문장을 두지 않는다. 꼭 필요한 뜻은 ⓘ 에 한 줄로, 나머지는 아래 "수를 읽는 법" 에 적는다.

글꼴과 앱 아이콘은 사이트의 것을 빌드할 때 가져온다(`../src/assets/fonts`, `../public/resources/apps`). 바깥 CDN 은 쓰지 않는다.

## 로컬에서 열기

Docker 와 Node 22.18 이상이 있으면 된다. 실제 Supabase 에는 닿지 않는다.

```bash
npm ci
npm run dev
```

임시 Postgres 와 PostgREST 를 띄우고 `supabase/migrations` 를 차례로 적용한 뒤 가짜 자료를 채워 <http://localhost:3103> 에 연다. 끄면 컨테이너와 임시 파일을 스스로 치운다.

- `npm run dev -- --empty`: 기록이 하나도 없는 첫날
- `npm run dev -- --few`: 막 시작해 자료가 적을 때
- `npm run dev -- --port=3105`: 다른 포트

## 검사

```bash
npm run check    # 타입
npm test         # 로그인 확인, API, 화면 규칙, 배포 묶음을 workerd 에서 돌려 보기
npm run test:db  # 집계 함수를 따로 센 값과 견주기, 권한 (Docker 필요)
npm run build
npx wrangler deploy --dry-run
```

## 배포 순서

순서를 바꾸지 않는다. 앞의 것이 끝나야 다음 것이 안전하다.

1. **Access 확인.** Cloudflare Zero Trust 의 Access 앱이 `admin.wooncloud.com` 전체(경로 없이)를 덮고, 허용한 사람만 들어오는 정책인지 본다. 앱의 AUD 가 `wrangler.jsonc` 의 `ACCESS_AUD` 와 같아야 한다. 다르면 아무도 들어오지 못한다. `admin` 이름의 DNS 레코드가 이미 있으면 Worker 도메인을 달 수 없으니 먼저 확인한다.
2. **마이그레이션.** `supabase/migrations/20261231150000_admin.sql` 을 적용한다. 앞의 세 파일(`app_inquiries`, `site_events`, `site_errors`)이 먼저 있어야 한다.
3. **secret 과 함께 첫 배포.** Supabase 의 Settings → API Keys 에서 Secret key 를 복사해 두고 터미널에서 돌린다. Cloudflare 로그인, 키 확인, 배포를 차례로 하고, 키를 적은 임시 파일은 끝나면 지운다.

   ```bash
   npm run first-deploy -- https://<프로젝트>.supabase.co
   ```

4. **확인.** 로그인하지 않은 창에서 `https://admin.wooncloud.com` 과 `https://admin.wooncloud.com/app.js` 가 모두 Access 로그인으로 넘어가는지 본다. 로그인한 뒤 다섯 화면이 열리는지 본다.

다음부터는 `npm run deploy` 만 하면 된다. secret 은 그대로 남는다. 키를 바꿀 때는 `first-deploy` 를 다시 돌린다.

| secret | 값 |
| --- | --- |
| `SUPABASE_URL` | 프로젝트 주소. `https://<프로젝트>.supabase.co` |
| `SUPABASE_SECRET_KEY` | 서버용 비밀 키. `sb_secret_…` 를 권한다. 예전 `service_role` 키도 된다 |
| `WATCH_TOKEN` | 없어도 된다. 15분마다 사이트 감시를 깨우는 GitHub 토큰. 만드는 법은 [docs/watch.md](../docs/watch.md) |

## 지키는 것

- 화면 파일을 포함한 모든 요청에서 Access 토큰의 서명, 발급자, 대상, 만료를 Worker 가 다시 확인한다. 설정이 비면 모두 막는다.
- 확인을 건너뛰는 입구(`worker/dev.ts`)는 `wrangler.dev.jsonc` 만 쓴다. 배포 묶음에 들어가지 않는지 `npm test` 가 본다.
- DB 는 `admin_*` 함수로만 읽고 쓴다. `service_role` 만 부를 수 있다.
- 글꼴 말고는 아무것도 캐시하지 않는다. 문의 자료는 로그에도 남기지 않는다. 요청 기록(`invocation_logs`)과 추적은 주소에 검색어가 섞여 꺼 두었다.

## 수를 읽는 법

- 하루는 한국 시간으로 나눈다.
- 방문자는 **날마다 센 사람을 더한 수**다. 쿠키를 쓰지 않아 날이 바뀌면 같은 사람인지 알 수 없다. 같은 회선과 같은 브라우저를 쓰는 두 사람은 한 명으로 세어질 수 있다.
- **이전**은 바로 앞의 같은 길이만큼이다. 오늘이 들어 있으면 이전 기간도 같은 시각까지만 센다. 기록이 온전하지 않으면 견주지 않는다.
- 화살표와 색은 우연으로 보기 어려운 차이에만 붙는다. 이전 기간이 30 보다 적으면 비율 대신 수로 적는다.
- **사용 중**은 앱이 새 버전을 물어볼 때 센 기기의 하루 평균이다. 버전과 쓰는 나라도 하루 평균이고, 버전은 기간의 마지막 7일만 센다.
- **본 사람**은 앱 소개를 본 사람, **받은 사람**은 그 가운데 같은 날 다운로드한 사람이다. **전환**은 둘을 나눈 것이고, 본 사람이 30 보다 적으면 적지 않는다. **다운로드**는 횟수라 한 사람이 여러 번 받으면 그만큼 는다.
- 브라우저에서 하는 게임은 **바로 하기**를 눌러 연 것을 다운로드와 같은 자리에 센다. 버전과 사용 중은 없다.
- **1인당 조회**는 조회 ÷ 방문자다. 조건을 걸면 조건에 맞는 조회와 방문자로 나눈다.
- **이탈률**은 그날 한 페이지만 보고 떠난 사람의 비율이다.
- 그래프의 점선과 빈 점은 아직 끝나지 않은 오늘이다. 하루만 볼 때는 시간별 막대로 그린다.
- **답함**은 메일을 보냈다고 저절로 바뀌지 않는다. 직접 누른다.
- 오류는 해결로 표시해도 또 나면 다시 열린다.

앱을 더하면 `shared/apps.ts` 에도 적고 `web/styles.css` 에 색을 정한다. 적지 않은 앱은 식별자로 나온다.
