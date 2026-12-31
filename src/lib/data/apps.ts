import type { Localized } from "@/lib/i18n";

/**
 * 사이트에 내놓는 앱의 단 하나뿐인 목록.
 * 여기에 한 덩어리를 더하면 앱 페이지, 홈과 /apps 목록, sitemap, 문의의 앱 선택지,
 * /apps/<slug>/download 와 /apps/<slug>/latest.json 이 함께 생긴다.
 * 배열의 첫 번째 앱이 홈의 주인공이고, 그 앱에는 화면(screens)이 있어야 한다.
 */

/** 앱마다 한 장씩 갖는 색종이. 색은 src/app/globals.css 의 [data-paper] 에 있다 */
export type Paper =
  | "coral"
  | "sky"
  | "lemon"
  | "violet"
  | "mist"
  | "mint"
  | "rose";

export interface AppScreen {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  title: Localized;
  caption: Localized;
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
  name: Localized;
  /** 목록과 제목 아래에 놓는 한 줄 */
  tagline: Localized;
  summary: Localized;
  icon: string;
  paper: Paper;
  /** 첫 번째 화면은 크게, 나머지는 설명과 함께 놓는다 */
  screens: AppScreen[];
  features: { title: Localized; body: Localized }[];
  requirements: { label: Localized; value: Localized }[];
  /** 목록, 내려받기 단추 옆, 구조화 데이터에 쓰는 한 줄 */
  os: Localized;
}

/** 내려받기를 열려면 status 를 "released" 로 바꾼다. 그때는 release 가 꼭 있어야 한다 */
export type AppInfo = AppBase &
  (
    | { status: "soon"; release?: AppRelease }
    | { status: "released"; release: AppRelease }
  );

/** 두 언어에서 똑같이 쓰는 글 */
const same = (text: string): Localized => ({ ko: text, en: text });

const OS = { ko: "운영체제", en: "System" };
const MAC = { ko: "맥", en: "Mac" };
const APPLE_SILICON = {
  ko: "Apple Silicon (M1 이후)",
  en: "Apple silicon (M1 or later)",
};
const KOREAN_UI = {
  label: { ko: "화면 언어", en: "App language" },
  value: { ko: "한국어", en: "Korean only for now" },
};

export const apps: AppInfo[] = [
  {
    slug: "sorifold",
    name: same("Sorifold"),
    status: "soon",
    release: { repo: "wooncloud/sorifold-releases", file: "Sorifold.dmg" },
    tagline: {
      ko: "직접 합성한 소리로 곡을 만드는 작곡 앱",
      en: "Compose music with sounds synthesized from scratch",
    },
    summary: {
      ko: "사람은 화면에서, Claude 같은 AI는 MCP로 같은 곡을 고칩니다. 노트를 어떻게 찍었는지, 악기를 어떻게 만들었는지, 믹스를 왜 그렇게 했는지까지 펼쳐 볼 수 있습니다.",
      en: "You work on screen while an AI such as Claude edits the same song over MCP. Open up any part to see how the notes were written, how each instrument was built, and why the mix sounds the way it does.",
    },
    icon: "/resources/apps/sorifold/icon.webp",
    paper: "coral",
    screens: [
      {
        src: "/resources/apps/sorifold/unfold.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 펼침 화면. 곡 전체의 트랙, 신호가 흐르는 길, 소리의 자리, 만든 과정이 한 화면에 놓여 있다.",
          en: "Sorifold’s Unfold view. All the tracks in a song, the signal path, where each sound sits, and the steps that made it share one screen.",
        },
        title: { ko: "펼침", en: "Unfold" },
        caption: {
          ko: "곡 전체, 신호가 흐르는 길, 소리의 자리, 만든 과정을 한 화면에서 봅니다.",
          en: "See the whole song, the signal path, where each sound sits, and how it was made, all on one screen.",
        },
      },
      {
        src: "/resources/apps/sorifold/arrange.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 구성 화면. 아홉 트랙의 노트 묶음이 구간과 코드 아래에 색깔별로 놓여 있다.",
          en: "Sorifold’s Arrange view. Color-coded note clips for nine tracks sit under the sections and chords.",
        },
        title: { ko: "구성", en: "Arrange" },
        caption: {
          ko: "구간과 코드 아래에 트랙을 쌓아 곡의 흐름을 짭니다.",
          en: "Stack tracks under sections and chords to shape the song.",
        },
      },
      {
        src: "/resources/apps/sorifold/sound.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 소리 화면. 악기를 이루는 소리와 필터, 엔벨로프를 그림으로 고친다.",
          en: "Sorifold’s Sound view. The sources, filter and envelope that make up an instrument are edited on graphs.",
        },
        title: { ko: "소리", en: "Sound" },
        caption: {
          ko: "소리샘을 겹쳐 악기를 만듭니다. 엔벨로프와 필터는 그림 위의 점을 끌어 고칩니다.",
          en: "Layer sound sources to build an instrument. Drag points on the graphs to edit envelopes and filters.",
        },
      },
      {
        src: "/resources/apps/sorifold/mix.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 믹스 화면. 트랙마다 크기와 좌우 자리, 이펙트가 놓여 있다.",
          en: "Sorifold’s Mix view. Each track shows its level, left-right position and effects.",
        },
        title: { ko: "믹스", en: "Mix" },
        caption: {
          ko: "트랙의 크기와 자리, 이펙트를 맞춥니다.",
          en: "Set the level, position and effects for each track.",
        },
      },
    ],
    features: [
      {
        title: { ko: "샘플 없이 합성합니다", en: "All synthesis, no samples" },
        body: {
          ko: "웨이브테이블, FM, 뜯는 줄, 울림통, 피아노, 패드, 잡음, 쇳소리. 여덟 가지 소리샘을 겹쳐 악기를 만듭니다. 가야금부터 808까지 악기 136개가 들어 있습니다.",
          en: "Wavetable, FM, plucked string, resonant body, piano, pad, noise and metal. Layer these eight sources to build an instrument. 136 instruments come with the app, from the gayageum to the 808.",
        },
      },
      {
        title: { ko: "AI에게 말로 부탁합니다", en: "Ask an AI in plain words" },
        body: {
          ko: "“쇼츠에 쓸 밝은 시티팝 하나 만들어 줘”처럼 말하면 AI가 곡을 짓고 믹스합니다. 앱을 열어 두면 고치는 대로 화면이 따라 바뀝니다.",
          en: "Say “Make me a bright city pop track for a Short” and the AI writes and mixes it. Keep the app open and the screen updates as it works.",
        },
      },
      {
        title: { ko: "까닭이 남습니다", en: "It remembers why" },
        body: {
          ko: "코드, 노트, 소리, 믹스를 고칠 때마다 왜 그렇게 했는지 함께 적힙니다. 만든 과정은 HTML 보고서로도 내보냅니다.",
          en: "Every change to the chords, notes, sounds or mix is saved with the reason for it. You can export the whole history as an HTML report.",
        },
      },
      {
        title: { ko: "마흔 가지 넘게 검사합니다", en: "More than 40 checks" },
        body: {
          ko: "구성, 가락, 화성, 불협화음, 리듬, 소리, 믹스를 재서 먼저 고칠 것을 짚어 줍니다.",
          en: "It measures structure, melody, harmony, dissonance, rhythm, sound and mix, then points to what to fix first.",
        },
      },
      {
        title: {
          ko: "쓸 곳에 맞게 내보냅니다",
          en: "Export in the format you need",
        },
        body: {
          ko: "WAV, FLAC, OGG, MP3, M4A, MIDI, 스템, 이음매 없는 게임 루프로 내보냅니다.",
          en: "WAV, FLAC, OGG, MP3, M4A, MIDI, stems and seamless game loops.",
        },
      },
    ],
    requirements: [
      { label: OS, value: { ko: "macOS 12 이상", en: "macOS 12 or later" } },
      { label: MAC, value: APPLE_SILICON },
      KOREAN_UI,
      {
        label: { ko: "AI 연결", en: "AI" },
        value: {
          ko: "Claude Code처럼 MCP를 쓰는 AI. 없어도 앱은 쓸 수 있습니다.",
          en: "One that supports MCP, such as Claude Code. The app also works without one.",
        },
      },
    ],
    os: {
      ko: "macOS 12 이상, Apple Silicon",
      en: "macOS 12 or later, Apple silicon",
    },
  },
  {
    slug: "nemokan",
    name: { ko: "네모칸", en: "Nemokan" },
    status: "soon",
    tagline: {
      ko: "인스타툰과 웹툰을 만드는 앱",
      en: "Make webtoons and Instagram comics",
    },
    summary: {
      ko: "그림은 내 맥에 로그인된 Codex가 그리고, 글과 연출은 사람이 앱에서 다룹니다. Claude 같은 AI가 MCP로 함께 다룰 수도 있습니다.",
      en: "Codex, signed in on your Mac, draws the pictures. You handle the writing and direction in the app, and an AI such as Claude can join in over MCP.",
    },
    icon: "/resources/apps/nemokan/icon.webp",
    paper: "sky",
    screens: [],
    features: [
      {
        title: {
          ko: "대본에서 내보내기까지 이어집니다",
          en: "From script to export",
        },
        body: {
          ko: "대본, 콘티, 컷, 읽기, 검수를 거쳐 PNG, JPG, PDF로 내보냅니다. 대본과 콘티는 사람이 확정해야 다음으로 넘어갑니다.",
          en: "Go from script to storyboard, panels, read-through and review, then export as PNG, JPG or PDF. The script and storyboard move on only when you approve them.",
        },
      },
      {
        title: {
          ko: "같은 인물은 같은 얼굴로 그립니다",
          en: "Characters keep the same face",
        },
        body: {
          ko: "그림체, 캐릭터, 장소, 소품마다 기준 그림을 두고, 컷을 그릴 때 알맞은 것을 저절로 참조에 붙입니다.",
          en: "Each art style, character, place and prop has a reference picture. Nemokan attaches the right ones when it draws a panel.",
        },
      },
      {
        title: {
          ko: "말풍선까지 함께 그립니다",
          en: "Speech bubbles included",
        },
        body: {
          ko: "말풍선, 꼬리, 효과음 글자가 그림과 함께 나옵니다. 대사만 바꾸면 그림은 두고 글자만 고칩니다.",
          en: "Bubbles, tails and sound effects are drawn with the picture. Change a line of dialogue and only the lettering is redone.",
        },
      },
      {
        title: { ko: "고칠 자리만 고칩니다", en: "Redraw only what’s off" },
        body: {
          ko: "그림 위를 끌어 자리를 정하고 고칠 말을 적으면 그 자리만 새로 그려 붙입니다.",
          en: "Drag over part of the picture, write what should change, and only that part is redrawn.",
        },
      },
      {
        title: { ko: "어긋난 곳을 찾아 줍니다", en: "Catches what slipped" },
        body: {
          ko: "까닭 없이 바뀐 옷, 빠진 기준 그림, 거두지 않은 떡밥, 대사와 다른 글자를 찾습니다.",
          en: "It finds clothes that change for no reason, missing reference pictures, plot threads left hanging, and lettering that doesn’t match the script.",
        },
      },
    ],
    requirements: [
      { label: OS, value: { ko: "macOS 12 이상", en: "macOS 12 or later" } },
      KOREAN_UI,
      {
        label: { ko: "그림", en: "Drawing" },
        value: {
          ko: "Codex CLI 로그인 (ChatGPT 계정)",
          en: "Codex CLI, signed in with a ChatGPT account",
        },
      },
      {
        label: { ko: "콘티", en: "Storyboards" },
        value: { ko: "OpenRouter 키", en: "An OpenRouter key" },
      },
      {
        label: { ko: "앱 안의 AI 기능과 검수", en: "In-app AI and review" },
        value: { ko: "Claude Code 로그인", en: "Claude Code, signed in" },
      },
    ],
    os: { ko: "macOS 12 이상", en: "macOS 12 or later" },
  },
  {
    slug: "clipmate",
    name: same("clipmate"),
    status: "soon",
    tagline: {
      ko: "말로 시키고 화면으로 확인하는 영상 편집기",
      en: "Edit video by asking, then check it on screen",
    },
    summary: {
      ko: "Claude Code에 “재미있는 부분만 편집하고 자막 달아 줘”처럼 말하고, 결과를 화면에서 보며 고칩니다. 영상은 내 맥에서 다루고 원본은 바꾸지 않습니다.",
      en: "Tell Claude Code something like “Keep only the fun parts and add subtitles,” then watch the result and refine it. Video is processed on your Mac, and the originals are never changed.",
    },
    icon: "/resources/apps/clipmate/icon.webp",
    paper: "lemon",
    screens: [],
    features: [
      {
        title: { ko: "말로 편집합니다", en: "Edit by asking" },
        body: {
          ko: "“3번 컷 더 짧게”, “이 음악 깔고 말할 때는 줄여 줘”처럼 말합니다. 화면에서 컷을 고르고 “이거 빼 줘”라고 해도 됩니다.",
          en: "“Make cut 3 shorter.” “Add this music and turn it down when someone talks.” You can also select a cut on screen and say “Take this out.”",
        },
      },
      {
        title: { ko: "흩어진 영상을 찾습니다", en: "Find scattered footage" },
        body: {
          ko: "메모리 카드, USB, 나스 동기화 폴더, 애플 사진첩에서 화면에 보이는 것으로 영상을 찾아 필요한 것만 가져옵니다.",
          en: "Search memory cards, USB drives, synced NAS folders and Apple Photos by what’s in the picture, then bring in only what you need.",
        },
      },
      {
        title: { ko: "쇼츠와 자막을 만듭니다", en: "Shorts and subtitles" },
        body: {
          ko: "긴 영상에서 세로 쇼츠를 뽑고 얼굴이 잘리지 않게 맞춥니다. 말하는 단어의 색이 바뀌는 자막도 답니다.",
          en: "Pull vertical Shorts out of a long video with faces kept in frame. Subtitles can change color word by word as people speak.",
        },
      },
      {
        title: {
          ko: "올리기 전에 검토합니다",
          en: "A review before you post",
        },
        body: {
          ko: "어디가 지루한지, 올려도 되는지 살펴봅니다. 썸네일과 유튜브 챕터, 자막 파일도 만듭니다.",
          en: "Find out where it drags and whether it’s ready to post. clipmate also makes thumbnails, YouTube chapters and subtitle files.",
        },
      },
    ],
    requirements: [
      { label: OS, value: same("macOS") },
      KOREAN_UI,
      {
        label: { ko: "말로 시키기", en: "Asking for edits" },
        value: same("Claude Code"),
      },
      {
        label: { ko: "함께 설치할 것", en: "Also needs" },
        value: {
          ko: "Node 24 이상, ffmpeg, whisper-cpp",
          en: "Node 24 or later, ffmpeg, whisper-cpp",
        },
      },
    ],
    os: same("macOS"),
  },
  {
    slug: "gitdesk",
    name: same("gitdesk"),
    status: "soon",
    tagline: {
      ko: "단축키로 빠르게 쓰는 가벼운 Git 앱",
      en: "A light Git app that’s quick from the keyboard",
    },
    summary: {
      ko: "IntelliJ의 Git 도구를 쓰던 손 그대로 씁니다. 맥에 있는 git을 그대로 부르기 때문에 인증, 훅, 서명은 평소 설정을 따릅니다.",
      en: "If you know IntelliJ’s Git tools, your hands already know gitdesk. It runs the git on your Mac, so authentication, hooks and signing follow the setup you have.",
    },
    icon: "/resources/apps/gitdesk/icon.webp",
    paper: "violet",
    screens: [
      {
        src: "/resources/apps/gitdesk/overview.webp",
        width: 1600,
        height: 919,
        alt: {
          ko: "gitdesk 화면. 왼쪽에 파일 목록, 가운데에 커밋 그래프, 오른쪽에 커밋할 파일과 메시지 칸이 있다.",
          en: "The gitdesk window. Files on the left, the commit graph in the middle, and the files to commit with a message box on the right.",
        },
        title: { ko: "한 화면", en: "One window" },
        caption: {
          ko: "파일 목록, 커밋 그래프, 커밋할 변경을 한 화면에서 봅니다.",
          en: "See your files, the commit graph and the changes to commit in one window.",
        },
      },
    ],
    features: [
      {
        title: { ko: "IntelliJ 단축키", en: "IntelliJ shortcuts" },
        body: {
          ko: "⌘K로 커밋, ⇧⌘K로 푸시, ⌘T로 풀. IntelliJ의 macOS 키맵을 따릅니다. 명령 팔레트는 ⇧⌘A로 엽니다.",
          en: "⌘K to commit, ⇧⌘K to push, ⌘T to pull. The keys follow IntelliJ’s macOS keymap, and ⇧⌘A opens the command palette.",
        },
      },
      {
        title: { ko: "쉬운 태그 관리", en: "Easier tags" },
        body: {
          ko: "다음 버전을 추천받아 태그를 만들고, 두 태그 사이의 커밋을 비교하고, 내 맥에만 있는 태그를 한 번에 올립니다.",
          en: "Create a tag from a suggested next version, compare the commits between two tags, and push every tag that exists only on your Mac at once.",
        },
      },
      {
        title: { ko: "병합 편집기와 Blame", en: "Merge editor and blame" },
        body: {
          ko: "충돌을 앱 안에서 풀고, 줄마다 누가 언제 고쳤는지 봅니다.",
          en: "Resolve conflicts inside the app, and see who changed each line and when.",
        },
      },
      {
        title: { ko: "PR도 앱 안에서", en: "Pull requests in the app" },
        body: {
          ko: "PR을 읽고 댓글을 달고 승인하고 Merge까지 합니다.",
          en: "Read, comment on, approve and merge pull requests.",
        },
      },
    ],
    requirements: [
      {
        label: OS,
        value: { ko: "macOS 14.2 이상", en: "macOS 14.2 or later" },
      },
      { label: MAC, value: APPLE_SILICON },
      {
        label: { ko: "PR 기능", en: "Pull requests" },
        value: {
          ko: "GitHub CLI(gh) 로그인",
          en: "GitHub CLI (gh), signed in",
        },
      },
    ],
    os: {
      ko: "macOS 14.2 이상, Apple Silicon",
      en: "macOS 14.2 or later, Apple silicon",
    },
  },
  {
    slug: "mdview",
    name: same("mdview"),
    status: "soon",
    tagline: {
      ko: "마크다운 폴더를 그대로 열어 읽고 고치는 앱",
      en: "Read and edit any folder of Markdown files",
    },
    summary: {
      ko: "마크다운 파일이 든 폴더를 고르면 그대로 노트가 됩니다. 옵시디언 볼트도 그대로 열립니다.",
      en: "Pick a folder of Markdown files and it becomes your notes. Obsidian vaults open as they are.",
    },
    icon: "/resources/apps/mdview/icon.webp",
    paper: "mist",
    screens: [],
    features: [
      {
        title: same("Live Preview"),
        body: {
          ko: "커서가 있는 곳만 원문으로 보이고 나머지는 완성된 모양으로 보입니다. 표, 콜아웃, 체크박스, 머메이드를 지원합니다.",
          en: "You see raw Markdown only where the cursor is and finished text everywhere else. Tables, callouts, checkboxes and Mermaid diagrams are supported.",
        },
      },
      {
        title: { ko: "위키링크", en: "Wikilinks" },
        body: {
          ko: "[[를 치면 자동완성이 뜹니다. 노트 이름을 바꾸면 그 노트를 가리키는 링크도 함께 고칩니다.",
          en: "Type [[ to autocomplete a link. Rename a note and the links that point to it are updated too.",
        },
      },
      {
        title: { ko: "매일 쓰는 노트", en: "Notes for every day" },
        body: {
          ko: "데일리 노트, 일일보고, 회의록을 단축키로 열거나 만듭니다.",
          en: "Open or create daily notes, daily reports and meeting notes with a shortcut.",
        },
      },
      {
        title: { ko: "덮어쓰지 않습니다", en: "No silent overwrites" },
        body: {
          ko: "다른 앱이 같은 노트를 고쳤으면 어느 내용을 남길지 먼저 묻습니다.",
          en: "If another app changed the same note, mdview asks which version to keep.",
        },
      },
      {
        title: { ko: "Git 동기화", en: "Git sync" },
        body: {
          ko: "볼트가 Git 저장소면 바뀐 파일을 커밋하고 올립니다. 처음에는 꺼져 있고 볼트마다 직접 켭니다.",
          en: "If your vault is a Git repository, mdview commits and pushes the files you change. It’s off at first, and you turn it on for each vault.",
        },
      },
    ],
    requirements: [
      { label: OS, value: { ko: "macOS 14 이상", en: "macOS 14 or later" } },
      { label: MAC, value: APPLE_SILICON },
    ],
    os: {
      ko: "macOS 14 이상, Apple Silicon",
      en: "macOS 14 or later, Apple silicon",
    },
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
