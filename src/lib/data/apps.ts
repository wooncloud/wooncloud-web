/**
 * 사이트에 내놓는 앱의 단 하나뿐인 목록.
 * 여기에 한 덩어리를 더하면 앱 페이지, 홈과 /apps 목록, sitemap, 문의의 앱 선택지,
 * /apps/<slug>/download 와 /apps/<slug>/latest.json 이 함께 생긴다.
 * 배열의 첫 번째 앱이 홈의 주인공이고, 그 앱에는 화면(screens)이 있어야 한다.
 */

export interface AppScreen {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
}

export interface AppRelease {
  /** 공개 릴리스를 올리는 GitHub 저장소 (owner/name) */
  repo: string;
  /** 릴리스에 올리는 설치 파일 이름. 버전이 바뀌어도 이름은 그대로 둔다 */
  file: string;
}

interface AppBase {
  /** 주소와 문의에 쓰는 이름. 영문 소문자, 숫자, 붙임표만 쓴다 */
  slug: string;
  name: string;
  /** 목록과 제목 아래에 놓는 한 줄 */
  tagline: string;
  summary: string;
  icon: string;
  /** 첫 번째 화면은 크게, 나머지는 설명과 함께 놓는다 */
  screens: AppScreen[];
  features: { title: string; body: string }[];
  requirements: { label: string; value: string }[];
  /** 내려받기 단추 옆과 구조화 데이터에 쓰는 한 줄 */
  os: string;
}

/** 내려받기를 열려면 status 를 "released" 로 바꾼다. 그때는 release 가 꼭 있어야 한다 */
export type AppInfo = AppBase &
  (
    | { status: "soon"; release?: AppRelease }
    | { status: "released"; release: AppRelease }
  );

export const apps: AppInfo[] = [
  {
    slug: "sorifold",
    name: "Sorifold",
    status: "soon",
    release: { repo: "wooncloud/sorifold-releases", file: "Sorifold.dmg" },
    tagline: "직접 합성한 소리로 곡을 만드는 작곡 앱",
    summary:
      "사람은 화면에서, Claude 같은 AI는 MCP로 같은 곡을 고칩니다. 노트를 어떻게 찍었는지, 악기를 어떻게 만들었는지, 믹스를 왜 그렇게 했는지까지 펼쳐 볼 수 있습니다.",
    icon: "/resources/apps/sorifold/icon.webp",
    screens: [
      {
        src: "/resources/apps/sorifold/unfold.webp",
        width: 1280,
        height: 800,
        alt: "Sorifold의 펼침 화면. 곡 전체의 트랙, 신호가 흐르는 길, 소리의 자리, 만든 과정이 한 화면에 놓여 있다.",
        title: "펼침",
        caption:
          "곡 전체, 신호가 흐르는 길, 소리의 자리, 만든 과정을 한 화면에서 봅니다.",
      },
      {
        src: "/resources/apps/sorifold/arrange.webp",
        width: 1280,
        height: 800,
        alt: "Sorifold의 구성 화면. 아홉 트랙의 노트 묶음이 구간과 코드 아래에 색깔별로 놓여 있다.",
        title: "구성",
        caption: "구간과 코드 아래에 트랙을 쌓아 곡의 흐름을 짭니다.",
      },
      {
        src: "/resources/apps/sorifold/sound.webp",
        width: 1280,
        height: 800,
        alt: "Sorifold의 소리 화면. 악기를 이루는 소리와 필터, 엔벨로프를 그림으로 고친다.",
        title: "소리",
        caption:
          "소리샘을 겹쳐 악기를 만듭니다. 엔벨로프와 필터는 그림 위의 점을 끌어 고칩니다.",
      },
      {
        src: "/resources/apps/sorifold/mix.webp",
        width: 1280,
        height: 800,
        alt: "Sorifold의 믹스 화면. 트랙마다 크기와 좌우 자리, 이펙트가 놓여 있다.",
        title: "믹스",
        caption: "트랙의 크기와 자리, 이펙트를 맞춥니다.",
      },
    ],
    features: [
      {
        title: "샘플 없이 합성합니다",
        body: "웨이브테이블, FM, 뜯는 줄, 울림통, 피아노, 패드, 잡음, 쇳소리. 여덟 가지 소리샘을 겹쳐 악기를 만듭니다. 가야금부터 808까지 악기 136개가 들어 있습니다.",
      },
      {
        title: "AI에게 말로 부탁합니다",
        body: "“쇼츠에 쓸 밝은 시티팝 하나 만들어 줘”처럼 말하면 AI가 곡을 짓고 믹스합니다. 앱을 열어 두면 고치는 대로 화면이 따라 바뀝니다.",
      },
      {
        title: "까닭이 남습니다",
        body: "코드, 노트, 소리, 믹스를 고칠 때마다 왜 그렇게 했는지 함께 적힙니다. 만든 과정은 HTML 보고서로도 내보냅니다.",
      },
      {
        title: "마흔 가지 넘게 검사합니다",
        body: "구성, 가락, 화성, 불협화음, 리듬, 소리, 믹스를 재서 먼저 고칠 것을 짚어 줍니다.",
      },
      {
        title: "쓸 곳에 맞게 내보냅니다",
        body: "WAV, FLAC, OGG, MP3, M4A, MIDI, 스템, 이음매 없는 게임 루프로 내보냅니다.",
      },
    ],
    requirements: [
      { label: "운영체제", value: "macOS 12 이상" },
      { label: "맥", value: "Apple Silicon (M1 이후)" },
      {
        label: "AI 연결",
        value: "Claude Code처럼 MCP를 쓰는 AI. 없어도 앱은 쓸 수 있습니다.",
      },
    ],
    os: "macOS 12 이상, Apple Silicon",
  },
  {
    slug: "nemokan",
    name: "네모칸",
    status: "soon",
    tagline: "인스타툰과 웹툰을 만드는 앱",
    summary:
      "그림은 내 맥에 로그인된 Codex가 그리고, 글과 연출은 사람이 앱에서 다룹니다. Claude 같은 AI가 MCP로 함께 다룰 수도 있습니다.",
    icon: "/resources/apps/nemokan/icon.webp",
    screens: [],
    features: [
      {
        title: "대본에서 내보내기까지 이어집니다",
        body: "대본, 콘티, 컷, 읽기, 검수를 거쳐 PNG, JPG, PDF로 내보냅니다. 대본과 콘티는 사람이 확정해야 다음으로 넘어갑니다.",
      },
      {
        title: "같은 인물은 같은 얼굴로 그립니다",
        body: "그림체, 캐릭터, 장소, 소품마다 기준 그림을 두고, 컷을 그릴 때 알맞은 것을 저절로 참조에 붙입니다.",
      },
      {
        title: "말풍선까지 함께 그립니다",
        body: "말풍선, 꼬리, 효과음 글자가 그림과 함께 나옵니다. 대사만 바꾸면 그림은 두고 글자만 고칩니다.",
      },
      {
        title: "고칠 자리만 고칩니다",
        body: "그림 위를 끌어 자리를 정하고 고칠 말을 적으면 그 자리만 새로 그려 붙입니다.",
      },
      {
        title: "어긋난 곳을 찾아 줍니다",
        body: "까닭 없이 바뀐 옷, 빠진 기준 그림, 거두지 않은 떡밥, 대사와 다른 글자를 찾습니다.",
      },
    ],
    requirements: [
      { label: "운영체제", value: "macOS 12 이상" },
      { label: "그림", value: "Codex CLI 로그인 (ChatGPT 계정)" },
      { label: "콘티", value: "OpenRouter 키" },
      { label: "앱 안의 AI 기능과 검수", value: "Claude Code 로그인" },
    ],
    os: "macOS 12 이상",
  },
  {
    slug: "clipmate",
    name: "clipmate",
    status: "soon",
    tagline: "말로 시키고 화면으로 확인하는 영상 편집기",
    summary:
      "Claude Code에 “재미있는 부분만 편집하고 자막 달아 줘”처럼 말하고, 결과를 화면에서 보며 고칩니다. 영상은 내 맥에서 다루고 원본은 바꾸지 않습니다.",
    icon: "/resources/apps/clipmate/icon.webp",
    screens: [],
    features: [
      {
        title: "말로 편집합니다",
        body: "“3번 컷 더 짧게”, “이 음악 깔고 말할 때는 줄여 줘”처럼 말합니다. 화면에서 컷을 고르고 “이거 빼 줘”라고 해도 됩니다.",
      },
      {
        title: "흩어진 영상을 찾습니다",
        body: "메모리 카드, USB, 나스 동기화 폴더, 애플 사진첩에서 화면에 보이는 것으로 영상을 찾아 필요한 것만 가져옵니다.",
      },
      {
        title: "쇼츠와 자막을 만듭니다",
        body: "긴 영상에서 세로 쇼츠를 뽑고 얼굴이 잘리지 않게 맞춥니다. 말하는 단어의 색이 바뀌는 자막도 답니다.",
      },
      {
        title: "올리기 전에 검토합니다",
        body: "어디가 지루한지, 올려도 되는지 살펴봅니다. 썸네일과 유튜브 챕터, 자막 파일도 만듭니다.",
      },
    ],
    requirements: [
      { label: "운영체제", value: "macOS" },
      { label: "말로 시키기", value: "Claude Code" },
      { label: "함께 설치할 것", value: "Node 24 이상, ffmpeg, whisper-cpp" },
    ],
    os: "macOS",
  },
  {
    slug: "gitdesk",
    name: "gitdesk",
    status: "soon",
    tagline: "단축키로 빠르게 쓰는 가벼운 Git 앱",
    summary:
      "IntelliJ의 Git 도구를 쓰던 손 그대로 씁니다. 맥에 있는 git을 그대로 부르기 때문에 인증, 훅, 서명은 평소 설정을 따릅니다.",
    icon: "/resources/apps/gitdesk/icon.webp",
    screens: [
      {
        src: "/resources/apps/gitdesk/overview.webp",
        width: 1600,
        height: 919,
        alt: "gitdesk 화면. 왼쪽에 파일 목록, 가운데에 커밋 그래프, 오른쪽에 커밋할 파일과 메시지 칸이 있다.",
        title: "한 화면",
        caption: "파일 목록, 커밋 그래프, 커밋할 변경을 한 화면에서 봅니다.",
      },
    ],
    features: [
      {
        title: "IntelliJ 단축키",
        body: "⌘K로 커밋, ⇧⌘K로 푸시, ⌘T로 풀. IntelliJ의 macOS 키맵을 따릅니다. 명령 팔레트는 ⇧⌘A로 엽니다.",
      },
      {
        title: "쉬운 태그 관리",
        body: "다음 버전을 추천받아 태그를 만들고, 두 태그 사이의 커밋을 비교하고, 내 맥에만 있는 태그를 한 번에 올립니다.",
      },
      {
        title: "병합 편집기와 Blame",
        body: "충돌을 앱 안에서 풀고, 줄마다 누가 언제 고쳤는지 봅니다.",
      },
      {
        title: "PR도 앱 안에서",
        body: "PR을 읽고 댓글을 달고 승인하고 Merge까지 합니다.",
      },
    ],
    requirements: [
      { label: "운영체제", value: "macOS 14.2 이상" },
      { label: "맥", value: "Apple Silicon (M1 이후)" },
      { label: "PR 기능", value: "GitHub CLI(gh) 로그인" },
    ],
    os: "macOS 14.2 이상, Apple Silicon",
  },
  {
    slug: "mdview",
    name: "mdview",
    status: "soon",
    tagline: "마크다운 폴더를 그대로 열어 읽고 고치는 앱",
    summary:
      "마크다운 파일이 든 폴더를 고르면 그대로 노트가 됩니다. 옵시디언 볼트도 그대로 열립니다.",
    icon: "/resources/apps/mdview/icon.webp",
    screens: [],
    features: [
      {
        title: "Live Preview",
        body: "커서가 있는 곳만 원문으로 보이고 나머지는 완성된 모양으로 보입니다. 표, 콜아웃, 체크박스, 머메이드를 지원합니다.",
      },
      {
        title: "위키링크",
        body: "[[를 치면 자동완성이 뜹니다. 노트 이름을 바꾸면 그 노트를 가리키는 링크도 함께 고칩니다.",
      },
      {
        title: "매일 쓰는 노트",
        body: "데일리 노트, 일일보고, 회의록을 단축키로 열거나 만듭니다.",
      },
      {
        title: "덮어쓰지 않습니다",
        body: "다른 앱이 같은 노트를 고쳤으면 어느 내용을 남길지 먼저 묻습니다.",
      },
      {
        title: "Git 동기화",
        body: "볼트가 Git 저장소면 바뀐 파일을 커밋하고 올립니다. 처음에는 꺼져 있고 볼트마다 직접 켭니다.",
      },
    ],
    requirements: [
      { label: "운영체제", value: "macOS 14 이상" },
      { label: "맥", value: "Apple Silicon (M1 이후)" },
    ],
    os: "macOS 14 이상, Apple Silicon",
  },
];

export function getApp(slug: string): AppInfo | undefined {
  return apps.find((app) => app.slug === slug);
}

export const appPath = (slug: string) => `/apps/${slug}`;
export const downloadPath = (slug: string) => `/apps/${slug}/download`;
export const supportPath = (slug: string) => `/support?app=${slug}`;

/** 아직 내놓지 않은 앱이면 null */
export function releaseFileUrl(app: AppInfo, file?: string): string | null {
  if (app.status !== "released") return null;
  return `https://github.com/${app.release.repo}/releases/latest/download/${file ?? app.release.file}`;
}
