import type { Lang, Localized } from "@/lib/i18n";

/**
 * 사이트에 내놓는 앱의 단 하나뿐인 목록.
 * 여기에 한 덩어리를 더하면 앱 페이지, 홈의 목록, sitemap, 문의의 앱 선택지,
 * /apps/<slug>/download 와 /apps/<slug>/latest.json 이 함께 생긴다.
 * 홈에는 첫 번째 앱의 두 번째 화면이 놓인다. 그 앱에는 화면(screens)이 둘 이상 있어야 한다.
 */

export interface AppScreen {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  /** 작게 놓는 화면에만 보인다 */
  title?: Localized;
  caption: Localized;
}

export type AppRelease =
  | {
      /** 공개 릴리스를 올리는 GitHub 저장소 (owner/name) */
      repo: string;
      /** 릴리스에 올리는 설치 파일 이름. 버전이 바뀌어도 이름은 그대로 둔다 */
      file: string;
    }
  | {
      /** 앱스토어의 앱 페이지. 업데이트도 앱스토어가 맡는다 */
      store: string;
    };

interface AppBase {
  /** 주소와 문의에 쓰는 이름. 영문 소문자, 숫자, 붙임표만 쓴다 */
  slug: string;
  name: Localized;
  /** 홈의 목록과 앱 이름 아래에 놓는 한 줄. 이름과 아이콘이 곁에 있으니 짧게 적는다 */
  tagline: Localized;
  /** 기능에 적지 않은 것만 한두 문장으로 */
  summary: Localized;
  /** 여백 없이 꽉 찬 정사각형. 모서리는 한 변의 22.6% 로 둥글린다 */
  icon: string;
  /** 첫 번째 화면은 크게, 나머지는 설명과 함께 놓는다 */
  screens: AppScreen[];
  features: { title: Localized; body: Localized }[];
  /** 지금 빌드가 돌아가는 운영체제. 바뀔 수 있으므로 내놓은 앱에만 보인다 */
  os: Localized;
  /** os 말고 더 필요한 것. only 를 적으면 그 언어의 페이지에만 보인다 */
  requirements: { label: Localized; value: Localized; only?: Lang }[];
}

/** 내려받기를 열려면 status 를 "released" 로 바꾼다. 그때는 release 가 꼭 있어야 한다 */
export type AppInfo = AppBase &
  (
    | { status: "soon"; release?: AppRelease }
    | { status: "released"; release: AppRelease }
  );

/** 두 언어에서 똑같이 쓰는 글 */
const same = (text: string): Localized => ({ ko: text, en: text });

/** 앱의 화면이 한국어뿐이다 */
const KOREAN_UI = {
  label: { ko: "화면 언어", en: "App language" },
  value: { ko: "한국어", en: "Korean only for now" },
  only: "en" as const,
};

export const apps: AppInfo[] = [
  {
    slug: "sorifold",
    name: same("Sorifold"),
    status: "soon",
    release: { repo: "wooncloud/sorifold-releases", file: "Sorifold.dmg" },
    tagline: {
      ko: "소리부터 합성하는 작곡",
      en: "Compose with synths",
    },
    summary: {
      ko: "악기를 만들고 곡을 짓고 믹스합니다. 화면에서 직접 고치거나 AI에게 맡깁니다.",
      en: "Build instruments, write songs and mix them. Do it yourself on screen or hand it to an AI.",
    },
    icon: "/resources/apps/sorifold/icon.webp",
    screens: [
      {
        src: "/resources/apps/sorifold/unfold.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 펼침 화면. 곡 전체의 트랙, 신호가 흐르는 길, 소리의 자리, 만든 과정이 한 화면에 놓여 있다.",
          en: "Sorifold’s Unfold view. All the tracks in a song, the signal path, where each sound sits, and the steps that made it share one screen.",
        },
        caption: {
          ko: "곡 전체와 신호가 흐르는 길, 소리의 자리를 한눈에 봅니다.",
          en: "The whole song, the signal path and where each sound sits, at a glance.",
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
          ko: "구간과 코드 아래에 트랙을 쌓습니다.",
          en: "Stack tracks under sections and chords.",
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
          ko: "그래프 위의 점을 끌어 엔벨로프와 필터를 고칩니다.",
          en: "Drag points on the graphs to edit envelopes and filters.",
        },
      },
      {
        src: "/resources/apps/sorifold/mix.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "Sorifold의 믹스 화면. 트랙마다 음량과 좌우 위치, 이펙트가 놓여 있다.",
          en: "Sorifold’s Mix view. Each track shows its volume, panning and effects.",
        },
        title: { ko: "믹스", en: "Mix" },
        caption: {
          ko: "트랙의 음량과 좌우 위치, 이펙트를 맞춥니다.",
          en: "Set each track’s volume, panning and effects.",
        },
      },
    ],
    features: [
      {
        title: { ko: "합성 악기", en: "Synthesized instruments" },
        body: {
          ko: "샘플 없이 웨이브테이블, FM, 뜯는 줄, 울림통, 피아노, 패드, 잡음, 쇳소리를 겹쳐 만듭니다. 가야금부터 808까지 136개가 들어 있습니다.",
          en: "Layer wavetable, FM, plucked string, resonant body, piano, pad, noise and metal. No samples. 136 are included, from the gayageum to the 808.",
        },
      },
      {
        title: { ko: "AI 작곡", en: "Composing with AI" },
        body: {
          ko: "“쇼츠에 쓸 밝은 시티팝 하나 만들어 줘”라고 하면 AI가 곡을 짓고 믹스합니다. 열어 둔 앱의 화면도 따라 바뀝니다.",
          en: "Say “Make me a bright city pop track for a Short” and the AI writes and mixes it. The open app follows along.",
        },
      },
      {
        title: { ko: "변경 기록", en: "Change history" },
        body: {
          ko: "코드, 노트, 소리, 믹스를 왜 그렇게 고쳤는지 함께 적힙니다. HTML 보고서로도 내보냅니다.",
          en: "Every change to the chords, notes, sounds or mix is saved with the reason for it. Export it all as an HTML report.",
        },
      },
      {
        title: { ko: "곡 검사", en: "Song checks" },
        body: {
          ko: "구성, 가락, 화성, 리듬, 소리, 믹스를 마흔 가지 넘게 재서 먼저 고칠 것을 짚어 줍니다.",
          en: "More than 40 checks on structure, melody, harmony, rhythm, sound and mix show what to fix first.",
        },
      },
      {
        title: { ko: "내보내기", en: "Export" },
        body: {
          ko: "WAV, FLAC, OGG, MP3, M4A, MIDI, 스템, 이음매 없는 게임 루프.",
          en: "WAV, FLAC, OGG, MP3, M4A, MIDI, stems and seamless game loops.",
        },
      },
    ],
    os: {
      ko: "macOS 12 이상, Apple Silicon (M1 이후)",
      en: "macOS 12 or later, Apple silicon (M1 or later)",
    },
    requirements: [
      KOREAN_UI,
      {
        label: same("AI"),
        value: {
          ko: "Claude Code처럼 MCP를 쓰는 AI (선택)",
          en: "One that supports MCP, such as Claude Code (optional)",
        },
      },
    ],
  },
  {
    slug: "nemokan",
    name: { ko: "네모칸", en: "Nemokan" },
    status: "soon",
    tagline: {
      ko: "인스타툰과 웹툰 제작",
      en: "Make webtoons and comics",
    },
    summary: {
      ko: "글과 연출을 정하면 AI가 그림을 그립니다.",
      en: "You write and direct. AI draws the panels.",
    },
    icon: "/resources/apps/nemokan/icon.webp",
    screens: [
      {
        src: "/resources/apps/nemokan/cuts.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "네모칸의 컷 화면. 비 오는 밤 카페 창가에 앉은 인물의 그림이 가운데에 크게 있고, 오른쪽에 대사와 장면, 아래에 네 컷이 놓여 있다.",
          en: "Nemokan’s Panels view. A large picture of a character by a café window on a rainy night, with the lines and scene on the right and four panels along the bottom.",
        },
        caption: {
          ko: "컷마다 대사와 장면, 연출을 적습니다.",
          en: "Write the lines, scene and framing for each panel.",
        },
      },
      {
        src: "/resources/apps/nemokan/script.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "네모칸의 대본 화면. 가운데에 장소와 대사를 적은 대본이 있고, 오른쪽에 회차 줄거리와 대본 확정, 컷으로 나누기 단추가 있다.",
          en: "Nemokan’s Script view. The script is in the middle, with the episode summary and buttons to approve it or split it into panels on the right.",
        },
        title: { ko: "대본", en: "Script" },
        caption: {
          ko: "대본을 확정하고 컷으로 나눕니다.",
          en: "Approve the script, then split it into panels.",
        },
      },
      {
        src: "/resources/apps/nemokan/reference.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "네모칸의 캐릭터 화면. 노란 후드티를 입은 인물의 앞, 옆, 뒤 모습과 여섯 가지 표정이 있고, 오른쪽에 생김새와 옷을 적는 칸이 있다.",
          en: "Nemokan’s character view. A character in a yellow hoodie is shown from the front, side and back with six expressions. Fields for looks and outfit are on the right.",
        },
        title: { ko: "기준 그림", en: "Reference" },
        caption: {
          ko: "인물의 생김새와 옷, 표정을 한 장에 모읍니다.",
          en: "One sheet holds a character’s looks, outfit and expressions.",
        },
      },
      {
        src: "/resources/apps/nemokan/review.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "네모칸의 검수 화면. 위에 네 컷의 글자, 말풍선, 인물, 장면을 살피는 표가 있고, 아래에 꼭 고치기와 고치면 좋음 목록이 있다.",
          en: "Nemokan’s Review view. A table for checking lettering, bubbles, characters and scenes in four panels is at the top, with lists of required and suggested fixes below.",
        },
        title: { ko: "검수", en: "Review" },
        caption: {
          ko: "고칠 곳을 컷마다 모아 보여 줍니다.",
          en: "Lists what to fix, panel by panel.",
        },
      },
    ],
    features: [
      {
        title: { ko: "제작 순서", en: "From script to export" },
        body: {
          ko: "대본, 콘티, 컷, 읽기, 검수를 거쳐 PNG, JPG, PDF로 나옵니다. 대본과 콘티는 직접 확정하고 넘어갑니다.",
          en: "Script, storyboard, panels, read-through and review, then PNG, JPG or PDF. You approve the script and the storyboard along the way.",
        },
      },
      {
        title: { ko: "기준 그림", en: "Reference pictures" },
        body: {
          ko: "그림체, 캐릭터, 장소, 소품마다 기준 그림을 두고 컷마다 저절로 참조해, 같은 인물을 같은 얼굴로 그립니다.",
          en: "Each art style, character, place and prop has one. Every panel uses the right ones, so characters keep the same face.",
        },
      },
      {
        title: { ko: "말풍선과 효과음", en: "Bubbles and sound effects" },
        body: {
          ko: "글자까지 그림과 함께 나옵니다. 대사를 바꾸고 다시 그리면 글자만 고칩니다.",
          en: "Lettering is drawn with the picture. Change a line, redraw, and only the lettering is redone.",
        },
      },
      {
        title: { ko: "부분 다시 그리기", en: "Partial redraw" },
        body: {
          ko: "그림 위를 끌어 자리를 정하고 고칠 말을 적으면 그 자리만 새로 그립니다.",
          en: "Drag over part of the picture, say what should change, and only that part is redrawn.",
        },
      },
      {
        title: { ko: "일관성 검사", en: "Consistency check" },
        body: {
          ko: "까닭 없이 바뀐 옷, 빠진 기준 그림, 거두지 않은 떡밥, 대사와 다른 글자를 찾습니다.",
          en: "Finds clothes that change for no reason, missing references, loose plot threads and lettering that doesn’t match the script.",
        },
      },
    ],
    os: {
      ko: "macOS 12 이상, Apple Silicon (M1 이후)",
      en: "macOS 12 or later, Apple silicon (M1 or later)",
    },
    requirements: [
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
  },
  {
    slug: "clipmate",
    name: same("clipmate"),
    status: "soon",
    tagline: {
      ko: "말로 시키는 영상 편집",
      en: "Edit video by asking",
    },
    summary: {
      ko: "영상은 내 컴퓨터에서 다루고 원본은 바꾸지 않습니다.",
      en: "Video is processed on your computer, and the originals are never changed.",
    },
    icon: "/resources/apps/clipmate/icon.webp",
    screens: [
      {
        src: "/resources/apps/clipmate/edit.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "clipmate의 편집 화면. 왼쪽에 영상별 대본이 있고 잘라 낸 말에는 노란 줄이 그어져 있다. 가운데 미리보기에는 바닷가 등대와 자막이 보이고, 아래 타임라인에는 컷 여섯 개와 자막, 제목, 음악이 놓여 있다.",
          en: "The clipmate editor. On the left, a transcript for each clip, with removed words struck through in yellow. In the center, a preview of a lighthouse by the sea with a Korean subtitle. Below, a timeline with six cuts, subtitles, titles and music.",
        },
        caption: {
          ko: "대본, 미리보기, 타임라인을 한 화면에서 봅니다.",
          en: "Transcript, preview and timeline in one view.",
        },
      },
      {
        src: "/resources/apps/clipmate/captions.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "노을 진 섬 위에 자막이 있고 말하는 단어만 노란색이다. 오른쪽에서 자막 내용과 글자 크기, 위치를 고친다.",
          en: "A Korean subtitle over an island at sunset, with the spoken word in yellow. The panel on the right edits its text, size and position.",
        },
        title: { ko: "자막", en: "Subtitles" },
        caption: {
          ko: "말하는 단어의 색이 바뀝니다.",
          en: "The spoken word changes color.",
        },
      },
      {
        src: "/resources/apps/clipmate/shorts.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "세로 쇼츠 편집 화면. 별이 가득한 밤하늘 아래 등대가 빛을 비추고, 위에는 제목, 아래에는 두 줄 자막이 있다.",
          en: "Editing a vertical video. A lighthouse shines under a starry sky, with a Korean title at the top and a two-line subtitle below.",
        },
        title: { ko: "쇼츠", en: "Shorts" },
        caption: {
          ko: "세로 영상도 같은 화면에서 만듭니다.",
          en: "Make vertical videos in the same editor.",
        },
      },
      {
        src: "/resources/apps/clipmate/find.webp",
        width: 1280,
        height: 800,
        alt: {
          ko: "‘바다’로 찾은 영상 열 개가 작은 그림, 찍은 때, 길이, 있는 곳과 함께 놓여 있고 두 개를 골랐다.",
          en: "Ten clips found by searching for “sea” in Korean, each with a thumbnail, date, length and location. Two are selected.",
        },
        title: { ko: "영상 찾기", en: "Find" },
        caption: {
          ko: "화면에 보이는 것과 찍은 날로 찾습니다.",
          en: "Search by what’s in the picture and when it was shot.",
        },
      },
    ],
    features: [
      {
        title: { ko: "컷과 소리", en: "Cuts and sound" },
        body: {
          ko: "“3번 컷 더 짧게”, “이 음악 깔고 말할 때는 줄여 줘”처럼 말합니다. 화면에서 컷을 고르고 “이거 빼 줘”라고 해도 됩니다.",
          en: "“Make cut 3 shorter.” “Add this music and turn it down when someone talks.” Or select a cut on screen and say “Take this out.”",
        },
      },
      {
        title: { ko: "흩어진 영상 찾기", en: "Find scattered footage" },
        body: {
          ko: "메모리 카드, USB, 나스 동기화 폴더, 애플 사진첩에서 화면에 보이는 것으로 찾아 필요한 영상만 가져옵니다.",
          en: "Search memory cards, USB drives, synced NAS folders and Apple Photos by what’s in the picture, then bring in only what you need.",
        },
      },
      {
        title: { ko: "쇼츠와 자막", en: "Shorts and subtitles" },
        body: {
          ko: "긴 영상에서 얼굴이 잘리지 않게 세로 쇼츠를 뽑습니다. 말하는 단어의 색이 바뀌는 자막도 답니다.",
          en: "Cut vertical Shorts from a long video with faces kept in frame. Subtitles can change color word by word.",
        },
      },
      {
        title: { ko: "올리기 전 검토", en: "Review before posting" },
        body: {
          ko: "어디가 지루한지, 올려도 되는지 살펴봅니다. 썸네일과 유튜브 챕터, 자막 파일도 만듭니다.",
          en: "Find out where it drags and whether it’s ready to post. It also makes thumbnails, YouTube chapters and subtitle files.",
        },
      },
    ],
    os: same("macOS"),
    requirements: [
      KOREAN_UI,
      { label: same("AI"), value: same("Claude Code") },
      {
        label: { ko: "함께 설치할 것", en: "Also needs" },
        value: {
          ko: "Node 24 이상, ffmpeg, whisper-cpp",
          en: "Node 24 or later, ffmpeg, whisper-cpp",
        },
      },
    ],
  },
  {
    slug: "gitdesk",
    name: same("gitdesk"),
    status: "soon",
    tagline: {
      ko: "단축키로 쓰는 Git",
      en: "Git from the keyboard",
    },
    summary: {
      ko: "컴퓨터에 설치된 git을 그대로 부릅니다. 인증, 훅, 서명은 평소 설정을 따릅니다.",
      en: "It runs the git installed on your computer, so authentication, hooks and signing follow the setup you have.",
    },
    icon: "/resources/apps/gitdesk/icon.webp",
    screens: [
      {
        src: "/resources/apps/gitdesk/overview.webp",
        width: 1600,
        height: 919,
        alt: {
          ko: "gitdesk 화면. 왼쪽에 파일 목록, 가운데에 커밋 그래프, 오른쪽에 커밋할 파일과 메시지 칸이 있다.",
          en: "The gitdesk window. Files on the left, the commit graph in the middle, and the files to commit with a message box on the right.",
        },
        caption: {
          ko: "파일, 커밋 그래프, 커밋할 변경을 한 화면에서 봅니다.",
          en: "Files, the commit graph and changes to commit in one window.",
        },
      },
    ],
    features: [
      {
        title: { ko: "IntelliJ 단축키", en: "IntelliJ shortcuts" },
        body: {
          ko: "커밋, 푸시, 풀, 명령 팔레트를 IntelliJ와 같은 단축키로 씁니다.",
          en: "Commit, push, pull and open the command palette with the same keys as IntelliJ.",
        },
      },
      {
        title: { ko: "태그 관리", en: "Tags" },
        body: {
          ko: "다음 버전을 추천받아 태그를 만들고, 두 태그 사이의 커밋을 비교합니다. 아직 올리지 않은 태그는 한 번에 올립니다.",
          en: "Tag from a suggested next version and compare the commits between two tags. Push all the tags you haven’t pushed yet at once.",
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
        title: { ko: "PR", en: "Pull requests" },
        body: {
          ko: "읽고 댓글을 달고 승인하고 Merge까지 합니다.",
          en: "Read, comment, approve and merge without leaving the app.",
        },
      },
    ],
    os: {
      ko: "macOS 14.2 이상, Apple Silicon (M1 이후)",
      en: "macOS 14.2 or later, Apple silicon (M1 or later)",
    },
    requirements: [
      KOREAN_UI,
      {
        label: { ko: "PR 기능", en: "Pull requests" },
        value: {
          ko: "GitHub CLI(gh) 로그인",
          en: "GitHub CLI (gh), signed in",
        },
      },
    ],
  },
  {
    slug: "mdview",
    name: same("mdview"),
    status: "soon",
    tagline: {
      ko: "마크다운 읽고 고치기",
      en: "Read and edit Markdown",
    },
    summary: {
      ko: "폴더를 고르면 그대로 노트가 됩니다. 옵시디언 볼트도 열립니다.",
      en: "Pick a folder and it becomes your notes. Obsidian vaults open as they are.",
    },
    icon: "/resources/apps/mdview/icon.webp",
    screens: [],
    features: [
      {
        title: same("Live Preview"),
        body: {
          ko: "커서가 있는 곳만 원문이고 나머지는 완성된 모양입니다. 표, 콜아웃, 체크박스, 머메이드를 지원합니다.",
          en: "Raw Markdown only where the cursor is, finished text everywhere else. Supports tables, callouts, checkboxes and Mermaid diagrams.",
        },
      },
      {
        title: { ko: "위키링크", en: "Wikilinks" },
        body: {
          ko: "[[를 치면 자동완성이 뜹니다. 노트 이름을 바꾸면 링크도 함께 고칩니다.",
          en: "Type [[ to autocomplete a link. Rename a note and its links are updated too.",
        },
      },
      {
        title: { ko: "데일리 노트", en: "Daily notes" },
        body: {
          ko: "오늘 노트와 일일보고, 새 회의록을 단축키로 엽니다.",
          en: "Open today’s note, today’s report or new meeting notes with a shortcut.",
        },
      },
      {
        title: { ko: "덮어쓰기 방지", en: "Overwrite protection" },
        body: {
          ko: "다른 앱이 같은 노트를 고쳤으면 어느 내용을 남길지 먼저 묻습니다.",
          en: "If another app changed the same note, mdview asks which version to keep.",
        },
      },
      {
        title: { ko: "Git 동기화", en: "Git sync" },
        body: {
          ko: "볼트가 Git 저장소면 바뀐 파일을 커밋하고 올립니다. 처음에는 꺼져 있고 볼트마다 켭니다.",
          en: "If your vault is a Git repository, changed files are committed and pushed. It’s off until you turn it on for each vault.",
        },
      },
    ],
    os: {
      ko: "macOS 14 이상, Apple Silicon (M1 이후)",
      en: "macOS 14 or later, Apple silicon (M1 or later)",
    },
    requirements: [KOREAN_UI],
  },
];

export function getApp(slug: string): AppInfo | undefined {
  return apps.find((app) => app.slug === slug);
}

export const appPath = (slug: string) => `/apps/${slug}`;
export const downloadPath = (slug: string) => `/apps/${slug}/download`;
export const supportPath = (slug: string) => `/support?app=${slug}`;

/** 내려받기를 누르면 갈 곳. 아직 내놓지 않은 앱이면 null */
export function downloadUrl(app: AppInfo): string | null {
  if (app.status !== "released") return null;
  return "store" in app.release
    ? app.release.store
    : releaseFile(app.release.repo, app.release.file);
}

/** 앱 안의 업데이터가 읽을 파일. 아직 내놓지 않았거나 앱스토어에 낸 앱이면 null */
export function updateUrl(app: AppInfo): string | null {
  if (app.status !== "released" || "store" in app.release) return null;
  return releaseFile(app.release.repo, "latest.json");
}

const releaseFile = (repo: string, file: string) =>
  `https://github.com/${repo}/releases/latest/download/${file}`;
