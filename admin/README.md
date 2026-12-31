# 운구름 어드민

`admin.wooncloud.com` 에서 여는 관리 화면이다. 문의에 답하고, 방문·내려받기·앱 사용·오류를 본다. 사이트(Vercel)와는 따로 도는 Cloudflare Worker 하나가 화면 파일과 API 를 함께 내보낸다.

| 화면 | 답하는 물음 |
| --- | --- |
| 한눈에 | 지금 할 일이 있나. 이번 기간은 앞 기간과 견주어 어떤가 |
| 문의 | 누가 얼마나 기다리고 있나. 무엇이라고 했고 어디까지 답했나 |
| 방문 | 누가 어디서 와서 무엇을 보나 |
| 앱 | 소개를 본 사람이 내려받나. 어느 버전이 쓰이나 |
| 오류 | 고칠 것이 있나. 얼마나 자주, 언제부터 나나 |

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

## 지키는 것

- 화면 파일을 포함한 모든 요청에서 Access 토큰의 서명, 발급자, 대상, 만료를 Worker 가 다시 확인한다. 설정이 비면 모두 막는다.
- 확인을 건너뛰는 입구(`worker/dev.ts`)는 `wrangler.dev.jsonc` 만 쓴다. 배포 묶음에 들어가지 않는지 `npm test` 가 본다.
- DB 는 `admin_*` 함수로만 읽고 쓴다. `service_role` 만 부를 수 있다.
- 문의 자료는 캐시하지 않고 로그에 남기지 않는다. 요청 기록(`invocation_logs`)과 추적은 주소에 검색어가 섞여 꺼 두었다.

## 수를 읽는 법

- 하루는 한국 시간으로 나눈다.
- 방문자는 **날마다 센 사람을 더한 수**다. 쿠키를 쓰지 않아 날이 바뀌면 같은 사람인지 알 수 없다. 같은 회선과 같은 브라우저를 쓰는 두 사람은 한 명으로 세어질 수 있다.
- 앞 기간은 같은 길이만큼 앞이다. 오늘이 들어 있으면 앞 기간도 같은 시각까지만 센다.
- 우연히 흔들릴 만한 차이는 "비슷함", 앞 기간이 30 보다 적으면 비율 대신 수로 적는다. 앞 기간의 기록이 온전하지 않으면 견주지 않는다.

앱을 더하면 `shared/apps.ts` 에도 적는다. 적지 않은 앱은 식별자로 나온다.
