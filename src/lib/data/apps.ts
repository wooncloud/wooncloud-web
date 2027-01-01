import type { Lang, Localized } from "@/lib/i18n";

/**
 * 사이트에 내놓는 앱과 게임의 단 하나뿐인 목록.
 * 여기에 한 덩어리를 더하면 앱 페이지, 홈의 목록, sitemap, 문의의 앱 선택지,
 * /apps/<slug>/download, /apps/<slug>/latest.json, /apps/<slug>/play 가 함께 생긴다.
 */

export interface AppImage {
  src: string;
  /** 화면 속 글이 영어인 그림. 영어 페이지에 src 대신 놓는다. 크기는 src 와 같다 */
  en?: string;
  width: number;
  height: number;
  /** 보이는 것을 그대로 적는다 */
  alt: Localized;
}

export interface AppFeature {
  /** 앱 페이지 안의 자리(#arrange)이자 그림 파일의 이름 */
  id: string;
  /** 짧은 이름. 기능으로 건너뛰는 목록에도 쓴다 */
  title: Localized;
  /** 한 문장. 제목에 쓴 말을 되풀이하지 않는다 */
  body: Localized;
  image: AppImage;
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
  /** 홈에 놓을 화면. features 가운데 하나의 id 다. 작게 보아도 무슨 앱인지 알 수 있는 것으로 고른다 */
  home: string;
  /** 앱 페이지에 놓는 차례대로. 첫 번째는 맨 위에 크게 놓고, 뒤로 갈수록 작아진다 */
  features: AppFeature[];
  /** 그림 없이 글로만 적는 기능 */
  more: { title: Localized; body: Localized }[];
  /** 운영체제 말고 더 필요한 것. only 를 적으면 그 언어의 페이지에만 보인다 */
  requirements: { label: Localized; value: Localized; only?: Lang }[];
  /** 게임은 홈에서 앱과 나누어 놓는다 */
  game?: true;
  /** 링크를 나눌 때 보이는 그림(1200×630). 없으면 사이트의 것을 쓴다 */
  og?: Localized;
}

/** 내려받아 쓰는 앱 */
interface Installed {
  /** 지금 빌드가 돌아가는 운영체제. 바뀔 수 있으므로 내놓은 앱에만 보인다 */
  os: Localized;
}

/**
 * 내려받기를 열려면 status 를 "released" 로 바꾼다. 그때는 release 가 꼭 있어야 한다.
 * 브라우저에서 바로 하는 것은 "web" 이고, 단추를 누르면 url 을 새 탭에 연다
 */
export type AppInfo = AppBase &
  (
    | (Installed & { status: "soon"; release?: AppRelease })
    | (Installed & { status: "released"; release: AppRelease })
    | { status: "web"; url: Localized }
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
    status: "released",
    release: { repo: "wooncloud/sorifold-releases", file: "Sorifold.dmg" },
    tagline: {
      ko: "샘플 없이 소리부터 만드는 작곡",
      en: "Make music with synths, no samples",
    },
    summary: {
      ko: "곡은 직접 짓거나 AI를 연결해 맡깁니다. 맡긴 곡도 음 하나, 악기 하나까지 고칠 수 있습니다.",
      en: "Write a song yourself, or connect an AI and ask for one. Even then, you can edit every note and instrument.",
    },
    icon: "/resources/apps/sorifold/icon.webp",
    home: "arrange",
    features: [
      {
        id: "arrange",
        title: { ko: "구성", en: "Arrange" },
        body: {
          ko: "구간과 코드 아래에 트랙을 쌓고, 노트 묶음을 끌어 옮기거나 늘입니다.",
          en: "Sections and chords run along the top. Drag clips below to move or stretch them.",
        },
        image: {
          src: "/resources/apps/sorifold/features/arrange.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "곡의 구성 화면. 후렴, 빌드, 드롭 구간과 코드가 위에 있고, 드럼부터 합창까지 트랙마다 다른 색의 노트 묶음이 놓여 있다.",
            en: "The Arrange view. Chorus, build and drop sections and their chords run along the top, with color-coded clips for drums, bass, guitars, strings and choir below.",
          },
        },
      },
      {
        id: "sound",
        title: { ko: "소리 만들기", en: "Sound design" },
        body: {
          ko: "어느 악기든 속을 열어 소리를 겹치고, 그래프의 점을 끌어 다듬습니다.",
          en: "Open up any instrument, layer sounds inside it and shape them by dragging points on the graphs.",
        },
        image: {
          src: "/resources/apps/sorifold/features/sound.webp",
          width: 2176,
          height: 1360,
          alt: {
            ko: "소리를 만드는 화면. ‘새벽 벽’ 악기의 파형과 스펙트럼 아래에 톱니와 금관 레이어의 파형, 엔벨로프, 필터 그래프가 있고, 맨 아래에 건반이 있다.",
            en: "The Sound view. An instrument’s waveform and spectrum sit above its two layers, each with waveform, envelope and filter graphs. A keyboard runs along the bottom.",
          },
        },
      },
      {
        id: "history",
        title: { ko: "만든 과정", en: "History" },
        body: {
          ko: "누가 무엇을 고쳤는지 남고, AI는 이유까지 적습니다. 어느 단계로든 되돌립니다.",
          en: "See whether you or the AI made each change, with the AI’s reasons. Go back to any step.",
        },
        image: {
          src: "/resources/apps/sorifold/features/history.webp",
          width: 2176,
          height: 1360,
          alt: {
            ko: "곡의 이력을 펼친 화면. 왼쪽에 177번째 단계의 곡 전체와 ‘여기로 되돌리기’ 단추가 있고, 오른쪽에 믹스를 고친 단계와 이유가 차례로 적혀 있다.",
            en: "The song’s history. The whole song as it was at step 177 is on the left with a button to go back to it. Mix changes and the reasons for them are listed on the right.",
          },
        },
      },
      {
        id: "notes",
        title: { ko: "노트", en: "Piano roll" },
        body: {
          ko: "코드에 맞는 음이 비치는 건반 위에 가락을 적고 세기를 그립니다.",
          en: "Chord tones glow behind the grid while you write a melody and draw its velocities.",
        },
        image: {
          src: "/resources/apps/sorifold/features/notes.webp",
          width: 2176,
          height: 1360,
          alt: {
            ko: "노트를 고치는 화면. 왼쪽에 세로 건반이 있고, 파란 노트가 G, A, Bm, F#m 코드의 음을 따라 놓여 있다. 아래에 노트마다 세기가 막대로 서 있다.",
            en: "The Notes view. Blue notes follow the G, A, Bm and F#m chords beside a vertical keyboard, with a velocity bar for each note along the bottom.",
          },
        },
      },
      {
        id: "chords",
        title: { ko: "코드 진행", en: "Chords" },
        body: {
          ko: "화음이 하는 일을 색으로 보고, 조에 맞는 후보에서 골라 적습니다.",
          en: "Color shows each chord’s role in the key. Pick others that fit or type your own.",
        },
        image: {
          src: "/resources/apps/sorifold/features/chords.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "코드가 적힌 줄을 가까이 본 모습. Bm을 눌러 연 창에 이 화음의 자리와 구성음, Dmaj7과 Em7을 비롯해 이 조에서 쓸 만한 코드 일곱 가지가 있다.",
            en: "A close-up of the chord lane. A panel opened from Bm shows its role and notes, along with seven chords that fit the key, such as Dmaj7 and Em7.",
          },
        },
      },
      {
        id: "instruments",
        title: { ko: "악기 고르기", en: "Instruments" },
        body: {
          ko: "가야금부터 808까지 136가지를 갈래로 찾고, 눌러서 들어 봅니다.",
          en: "Browse 136 by type, from the gayageum to the 808, and click to hear one.",
        },
        image: {
          src: "/resources/apps/sorifold/features/instruments.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "밝은 테마에서 연 악기 목록. 나일론 기타, 통기타, 우쿨렐레, 하프, 가야금이 짧은 설명과 함께 있고, 뒤로 구성 화면이 보인다.",
            en: "The instrument list in the light theme. Nylon guitar, steel guitar, ukulele, harp and gayageum appear with short descriptions over the Arrange view.",
          },
        },
      },
      {
        id: "drums",
        title: { ko: "드럼", en: "Drums" },
        body: {
          ko: "킥과 스네어, 하이햇 줄에 박자를 찍고 한 타마다 세기를 맞춥니다.",
          en: "Place hits on kick, snare and hi-hat rows and set how hard each one lands.",
        },
        image: {
          src: "/resources/apps/sorifold/features/drums.webp",
          width: 2176,
          height: 1360,
          alt: {
            ko: "드럼 노트 화면. 탬버린, 하이햇, 박수, 스네어, 킥이 줄마다 나뉘어 있고, 드롭 구간의 박자가 파란 칸으로 찍혀 있다.",
            en: "The Notes view for a drum kit. Tambourine, hi-hats, claps, snare and kick each have a row, with the drop’s pattern marked in blue blocks.",
          },
        },
      },
      {
        id: "effects",
        title: { ko: "이펙트", en: "Effects" },
        body: {
          ko: "EQ, 압축, 리버브를 비롯한 15가지를 원하는 차례로 잇습니다.",
          en: "Chain any of 15 in the order you like, including EQ, compression and reverb.",
        },
        image: {
          src: "/resources/apps/sorifold/features/effects.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "믹스 화면을 가까이 본 모습. 콘서티나 트랙의 EQ 곡선 뒤로 실제 소리의 분포가 비치고, 옆에 더할 이펙트 목록이 열려 있다.",
            en: "A close-up of the Mix view. The concertina track’s EQ curve is drawn over its measured spectrum, with a menu of effects to add open beside it.",
          },
        },
      },
      {
        id: "mix",
        title: { ko: "믹스", en: "Mix" },
        body: {
          ko: "트랙마다 음량과 좌우 위치, 리버브를 맞추고 미터로 확인합니다.",
          en: "Set volume, panning and reverb for each track and watch the meters as it plays.",
        },
        image: {
          src: "/resources/apps/sorifold/features/mix.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "곡을 재생하는 동안의 믹스 화면. 위에 필터, EQ, 펌프, 스테레오가 그림으로 있고, 아래에 트랙마다 페이더와 움직이는 미터가 있다.",
            en: "The Mix view during playback. Filter, EQ, pump and stereo effects are drawn as graphs above a row of faders with live meters.",
          },
        },
      },
      {
        id: "signal",
        title: { ko: "신호 흐름", en: "Signal flow" },
        body: {
          ko: "트랙이 이펙트를 거쳐 마스터로 가는 길과 소리의 자리를 그려 줍니다.",
          en: "See each track’s path through its effects to the master, and where it sits in the mix.",
        },
        image: {
          src: "/resources/apps/sorifold/features/signal.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "곡의 신호를 펼친 화면. 왼쪽에 트랙 여덟 개가 색깔 선으로 마스터에 모이고, 오른쪽에 악기마다 차지한 음역과 좌우 폭이 겹친 네모로 그려져 있다.",
            en: "The song’s signal map. Eight tracks run as colored lines into the master on the left. On the right, overlapping boxes show each instrument’s frequency range and stereo width.",
          },
        },
      },
      {
        id: "check",
        title: { ko: "곡 검사", en: "Song check" },
        body: {
          ko: "따라 부르기 어려운 가락이나 너무 쨍한 소리를 짚고, 고치는 법도 알려 줍니다.",
          en: "Spots a melody that’s hard to sing or a mix that’s too bright, and suggests a fix.",
        },
        image: {
          src: "/resources/apps/sorifold/features/check.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "곡을 검사한 결과 창. 94점 아래에 가락과 밝기에서 고칠 것 세 가지와 고치는 방법이 있고, 통과한 것이 107가지라고 적혀 있다.",
            en: "The song check results. Under a score of 94, it lists three things to fix in the melody and brightness, how to fix them, and 107 results that passed.",
          },
        },
      },
      {
        id: "export",
        title: { ko: "내보내기", en: "Export" },
        body: {
          ko: "WAV와 MP3, OGG부터 트랙별 스템, MIDI, 이음매 없는 루프까지 만듭니다.",
          en: "WAV, MP3, OGG and more, plus stems for each track, MIDI and seamless loops.",
        },
        image: {
          src: "/resources/apps/sorifold/features/export.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "내보내기 창. WAV와 MP3를 고르고 MIDI와 제작 보고서를 켰으며, 아래에 만든 파일 네 개와 크기가 적혀 있다.",
            en: "The Export window. WAV and MP3 are selected, MIDI and the production report are on, and the four finished files are listed with their sizes.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "AI 작곡", en: "Composing with AI" },
        body: {
          ko: "Claude Code 같은 AI에게 “밝은 시티팝 하나”라고 부탁하면, 짓는 대로 화면이 바뀝니다.",
          en: "Ask an AI like Claude Code for “a bright city pop track” and the song fills in on screen as it’s written.",
        },
      },
      {
        title: { ko: "제작 보고서", en: "Production report" },
        body: {
          ko: "소리와 그림, 고친 이유를 HTML 파일 하나에 담습니다.",
          en: "One HTML file holds the audio, the charts and the reasons behind each choice.",
        },
      },
      {
        title: { ko: "짧게 잘라 쓰기", en: "Short versions" },
        body: {
          ko: "“후렴부터 30초”라고 하면 AI가 완성된 곡에서 그만큼만 뽑습니다.",
          en: "Say “30 seconds from the chorus” and the AI exports just that part of the finished song.",
        },
      },
      {
        title: { ko: "자동화", en: "Automation" },
        body: {
          ko: "AI에게 부탁하면 필터와 음량, 리버브가 시간에 따라 움직입니다.",
          en: "Ask the AI to move filters, levels and reverb over time.",
        },
      },
      {
        title: { ko: "취향 적어 두기", en: "House rules" },
        body: {
          ko: "바라는 점을 남기면 AI가 곡을 지을 때마다 가장 먼저 읽습니다.",
          en: "Write down what you like. The AI reads it first every time it starts a song.",
        },
      },
      {
        title: { ko: "내 악기", en: "Your own instruments" },
        body: {
          ko: "고친 소리를 남겨 두고 다른 곡에서 다시 꺼내 씁니다.",
          en: "Save a sound you’ve shaped and use it again in another song.",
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
      ko: "대본을 쓰면 AI가 만화로 그립니다",
      en: "You write the comic, AI draws it",
    },
    summary: {
      ko: "말풍선까지 든 인스타툰과 웹툰을 만듭니다. 얼굴과 옷은 어느 컷이든 같은 기준 그림을 보고 그립니다.",
      en: "Make webtoons and Instagram comics, with speech balloons drawn in. Every panel uses the same character sheets for faces and outfits.",
    },
    icon: "/resources/apps/nemokan/icon.webp",
    home: "cuts",
    features: [
      {
        id: "cuts",
        title: { ko: "컷", en: "Panels" },
        body: {
          ko: "그림 옆에서 대사, 장면, 표정을 고치고 바로 다시 그립니다.",
          en: "Edit dialogue, action and expressions beside the art, then redraw.",
        },
        image: {
          src: "/resources/apps/nemokan/features/cuts.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "왼쪽에 회차와 등장인물, 가운데에 우산을 내미는 네 번째 컷, 오른쪽에 그 컷의 대사와 장면 설명이 있는 만화 편집 화면",
            en: "Comic editor with episodes and characters on the left, a panel of a man offering an umbrella in the middle, and its dialogue and scene fields in Korean on the right",
          },
        },
      },
      {
        id: "rough",
        title: { ko: "콘티", en: "Storyboard" },
        body: {
          ko: "본편을 그리기 전에 연필 그림으로 흐름을 보고 고칠 점을 적습니다.",
          en: "See the flow in pencil and note changes before the final art.",
        },
        image: {
          src: "/resources/apps/nemokan/features/rough.webp",
          width: 2112,
          height: 1320,
          alt: {
            ko: "말풍선까지 든 연필 그림 세 칸이 나란히 있고 칸마다 대사와 고칠 점을 적는 자리가 있는 콘티 화면",
            en: "Storyboard screen with three pencil panels side by side, each with its Korean dialogue and a field for change notes",
          },
        },
      },
      {
        id: "reference",
        title: { ko: "기준 그림", en: "Character sheets" },
        body: {
          ko: "인물의 앞, 옆, 뒤 모습과 표정을 그려 둡니다. 눈 밑의 점처럼 꼭 지킬 특징도 적습니다.",
          en: "Keep front, side and back views, expressions, and notes on details like a mole under the left eye.",
        },
        image: {
          src: "/resources/apps/nemokan/features/reference.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "노란 후드티를 입은 인물의 앞, 옆, 뒤 모습과 여섯 가지 표정, 오른쪽에 생김새와 꼭 지킬 특징과 옷을 적은 칸",
            en: "Front, side and back views plus six expressions of a character in a yellow hoodie, with Korean fields for looks, must-keep traits and outfits",
          },
        },
      },
      {
        id: "letter",
        title: { ko: "말풍선과 효과음", en: "Balloons and effects" },
        body: {
          ko: "말, 생각, 외침, 해설, 소리를 골라 적으면 글자까지 함께 그립니다.",
          en: "Write speech, thoughts, shouts, captions or sounds, and they are drawn into the art.",
        },
        image: {
          src: "/resources/apps/nemokan/features/letter.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "카페 문가에서 우산을 접는 인물 옆에 효과음 '딸랑'과 말풍선 '비 많이 오네요.'가 그려져 있고, 오른쪽 대사 칸에 같은 글이 있는 화면",
            en: "A man folding an umbrella at a café door with a hand-drawn Korean sound effect and speech balloon, matching the dialogue fields on the right",
          },
        },
      },
      {
        id: "partial",
        title: { ko: "부분 다시 그리기", en: "Fix one spot" },
        body: {
          ko: "고칠 곳을 끌어서 고르고 “고양이 장식을 더 크게”라고 적으면 그곳만 바꿉니다.",
          en: "Drag over a spot, type “make the cat charm bigger,” and only that part is redrawn.",
        },
        image: {
          src: "/resources/apps/nemokan/features/partial.webp",
          width: 2160,
          height: 1350,
          alt: {
            ko: "컷 속 노란 고양이 장식에 네모가 쳐 있고 아래 입력칸에 '고양이 장식을 더 크게'라고 적힌 화면",
            en: "A yellow cat charm boxed inside a panel, with a prompt below it asking in Korean to make the charm bigger",
          },
        },
      },
      {
        id: "read",
        title: { ko: "이어 읽기", en: "Read through" },
        body: {
          ko: "독자처럼 한 화를 쭉 내려 읽다가 컷을 눌러 의견을 남깁니다.",
          en: "Scroll the episode as a reader would, and click a panel to leave a note.",
        },
        image: {
          src: "/resources/apps/nemokan/features/read.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "어두운 화면 가운데에 세로 웹툰으로 이어진 첫 컷과 둘째 컷이 보이는 읽기 화면",
            en: "Reading view in dark mode with the first two panels stacked as a vertical webtoon",
          },
        },
      },
      {
        id: "review",
        title: { ko: "그림 검수", en: "Art review" },
        body: {
          ko: "잘못 그린 우산, 뒤바뀐 의자처럼 어긋난 곳을 컷마다 짚어 줍니다.",
          en: "Checks each finished panel for mistakes, like a badly drawn umbrella or the wrong chair.",
        },
        image: {
          src: "/resources/apps/nemokan/features/review.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "컷 네 개를 글자, 말풍선, 인물, 장면, 이어짐, 그림으로 나눠 맞음과 틀림을 표시한 표와 그 아래 고칠 곳 목록",
            en: "A table grading four panels on text, balloons, characters, scene, continuity and art, with a list of fixes in Korean below",
          },
        },
      },
      {
        id: "check",
        title: { ko: "일관성 검사", en: "Continuity check" },
        body: {
          ko: "같은 장면에서 바뀐 옷, 기준 그림이 없는 소품, 거두지 않은 떡밥을 찾습니다.",
          en: "Finds outfits that change mid-scene, props with no reference art and loose plot threads.",
        },
        image: {
          src: "/resources/apps/nemokan/features/check.webp",
          width: 2184,
          height: 1365,
          alt: {
            ko: "옷이 바뀐 컷, 대사가 그림과 다른 컷, 기준 그림이 없는 소품, 거두지 않은 떡밥을 적은 목록",
            en: "A Korean list of issues: outfit changes, dialogue that no longer matches the art, a prop without a reference and an unresolved plot thread",
          },
        },
      },
      {
        id: "jobs",
        title: { ko: "세 컷씩 그리기", en: "Draw three at once" },
        body: {
          ko: "맡긴 컷은 앱을 꺼도 끝까지 그립니다.",
          en: "The queue keeps going even if you quit the app.",
        },
        image: {
          src: "/resources/apps/nemokan/features/jobs.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "컷 세 개가 그려지는 중이고 하나가 차례를 기다리는 작업 목록과, 그 뒤에 보이는 컷 편집 화면",
            en: "A job list with three panels being drawn and one waiting, over the panel editor",
          },
        },
      },
      {
        id: "world",
        title: { ko: "세계관과 떡밥", en: "World and plot threads" },
        body: {
          ko: "이야기의 규칙과 심어 둔 실마리, 거둔 곳을 적어 둡니다.",
          en: "Keep track of story rules, planted clues and where they pay off.",
        },
        image: {
          src: "/resources/apps/nemokan/features/world.webp",
          width: 2160,
          height: 1350,
          alt: {
            ko: "왼쪽에 그림체 견본, 오른쪽에 세계관 규칙 두 줄과 심은 곳을 '1화 3컷'으로 적은 떡밥, 판형 단추가 있는 화면",
            en: "A style sample on the left, with two world rules, a plot thread planted in episode 1 panel 3 and page format buttons on the right, in Korean",
          },
        },
      },
      {
        id: "script",
        title: { ko: "대본", en: "Script" },
        body: {
          ko: "지문과 대사를 글로 쓰고, 확정한 뒤 컷으로 나눕니다.",
          en: "Write action and dialogue as plain text, approve it, then split it into panels.",
        },
        image: {
          src: "/resources/apps/nemokan/features/script.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "장소와 지문, 대사를 적은 대본 종이와 오른쪽의 이번 회차 줄거리, '대본 확정함'과 '컷으로 나누기' 단추",
            en: "A script page with setting, action and dialogue in Korean, beside the episode synopsis and buttons to approve it and split it into panels",
          },
        },
      },
      {
        id: "ask",
        title: { ko: "AI에게 시키기", en: "Ask AI" },
        body: {
          ko: "“4컷에서 지민이 더 놀라게 고쳐 줘”처럼 적으면 됩니다. 대본도 써 줍니다.",
          en: "Have it write the whole script, or say “make Jimin look more surprised in panel 4.”",
        },
        image: {
          src: "/resources/apps/nemokan/features/ask.webp",
          width: 2160,
          height: 1350,
          alt: {
            ko: "'4컷에서 지민이 더 놀라게 고치고 다시 그려 줘'라고 적은 입력 창과 대본 쓰기, 컷 나누기, 대사 다듬기 단추",
            en: "A dialog with a Korean request to make a character look more surprised and redraw panel 4, plus buttons for writing a script, splitting panels and polishing dialogue",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "그림 버전", en: "Versions" },
        body: {
          ko: "다시 그려도 앞선 그림이 남아 골라 쓸 수 있습니다.",
          en: "Earlier drawings stay, so you can switch back.",
        },
      },
      {
        title: { ko: "글자만 고치기", en: "Text-only fixes" },
        body: {
          ko: "대사만 바꿔 다시 그릴 때는 AI에게 그림은 그대로 두라고 합니다.",
          en: "Change the dialogue and redraw. Only the lettering is meant to change.",
        },
      },
      {
        title: { ko: "장소와 소품", en: "Places and props" },
        body: {
          ko: "인물처럼 기준 그림을 두고 컷마다 꺼내 씁니다.",
          en: "Like characters, they get reference art you reuse in panels.",
        },
      },
      {
        title: { ko: "판형", en: "Formats" },
        body: {
          ko: "인스타툰은 정사각이나 세로로, 웹툰은 아래로 길게 만듭니다.",
          en: "Square or portrait pages for a feed, or tall vertical strips for a webtoon.",
        },
      },
      {
        title: { ko: "내보내기", en: "Export" },
        body: { ko: "PNG, JPG, PDF, 대본", en: "PNG, JPG, PDF, script" },
      },
      {
        title: { ko: "AI 연결", en: "AI connection" },
        body: same("Claude Code, Codex"),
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
      ko: "Claude Code에 부탁하거나, 대본에서 말을 지워 영상을 자릅니다. 원본은 그대로 남습니다.",
      en: "Tell Claude Code what to change, or delete words from the transcript to cut the video. Your original files are never altered.",
    },
    icon: "/resources/apps/clipmate/icon.webp",
    home: "edit",
    features: [
      {
        id: "edit",
        title: { ko: "편집 화면", en: "Editor" },
        body: {
          ko: "대본, 미리보기, 타임라인을 한 창에 놓고 컷과 자막과 음악을 다듬습니다.",
          en: "Transcript, preview and timeline sit in one window, so every change shows up as you make it.",
        },
        image: {
          src: "/resources/apps/clipmate/features/edit.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "편집 화면 전체. 왼쪽에 영상별 대본이 있고 잘라 낸 말에는 노란 줄이 그어져 있다. 가운데 미리보기에는 바닷가 등대와 자막이 보이고, 아래 타임라인에는 컷 여섯 개와 자막, 제목, 사진, 음악, 파도 소리가 줄을 나눠 놓여 있다.",
            en: "The whole editor window. On the left, a transcript for each clip, with removed words struck through in yellow. In the center, a preview of a lighthouse by the sea with a Korean subtitle. Below, a timeline of six clips with subtitles, titles, a photo, music and wave sounds on separate lanes.",
          },
        },
      },
      {
        id: "script",
        title: { ko: "대본으로 자르기", en: "Edit by transcript" },
        body: {
          ko: "“어, 잠깐만요” 같은 말은 드래그해 잘라 내고, 아까우면 다시 드래그해 되살립니다.",
          en: "Drag over “um, hang on” to cut it from the video. Drag over it again to bring it back.",
        },
        image: {
          src: "/resources/apps/clipmate/features/script.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "왼쪽 대본에서 “선착장까지 40분 걸렸습니다”를 드래그해 골랐고, 그 위에 “이 부분 자르기” 단추가 떠 있다. 먼저 잘라 낸 “어 잠깐만요 카메라가 흔들리네요”에는 노란 줄이 그어져 있다. 오른쪽 미리보기에는 해 뜨는 바다와 섬이 보인다.",
            en: "A sentence in the Korean transcript is highlighted, with a “Cut this part” button above it. An earlier sentence is already struck through in yellow. The preview on the right shows sunrise over the sea and an island.",
          },
        },
      },
      {
        id: "find",
        title: { ko: "영상 찾기", en: "Footage search" },
        body: {
          ko: "디스크와 나스, 애플 사진첩을 한 번 훑어 두면, “바다”라고 쳐서 바다가 나온 영상을 찾습니다.",
          en: "Scan your disks, NAS and Apple Photos once, then type “ocean” to find the clips that show it.",
        },
        image: {
          src: "/resources/apps/clipmate/features/find.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "영상 찾기 창에 “바다”를 넣어 나온 영상 열 개. 섬과 등대, 노을, 밤바다 장면에 찍은 때와 길이, 어디에 있는지가 적혀 있다. 두 개를 골랐고 아래에 “이 프로젝트로 가져오기” 단추가 있다.",
            en: "Ten results for “ocean” in the footage search window: islands, a lighthouse, sunsets and a night shot, each with its date, length and location. Two are ticked, with a button below to bring them into the project.",
          },
        },
      },
      {
        id: "captions",
        title: { ko: "자막", en: "Subtitles" },
        body: {
          ko: "말소리를 내 컴퓨터에서 받아써 답니다. 말하는 단어만 색을 바꿀 수도 있습니다.",
          en: "Transcribed on your computer and timed to your speech. The word being spoken can change color.",
        },
        image: {
          src: "/resources/apps/clipmate/features/captions.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "맑은 바닷가를 위에서 본 미리보기에 “물이 이렇게 맑을 줄은 몰랐어요”라는 자막이 있고 “맑을”만 노란색이다. 오른쪽에는 자막 글, 글자 크기, 위치, 배경 상자, 말하는 단어 강조를 정하는 칸이 있다.",
            en: "A clear shoreline seen from above with a Korean subtitle, one word of it in yellow. The panel on the right sets the subtitle text, size, position, background box and spoken-word highlight.",
          },
        },
      },
      {
        id: "shorts",
        title: { ko: "세로 쇼츠", en: "Vertical shorts" },
        body: {
          ko: "비율을 9:16으로 바꾸고, 화면에 남길 자리를 컷마다 맞춥니다.",
          en: "Switch the project to 9:16 and choose what stays in frame, clip by clip.",
        },
        image: {
          src: "/resources/apps/clipmate/features/shorts.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "위쪽에서 “세로 쇼츠”를 고른 편집 화면. 가운데에 은하수 아래 불을 켠 등대가 세로로 꽉 차게 보이고, 위에는 “등대에 불이 켜지는 시간” 제목이, 아래에는 “되니까”만 노란 자막이 있다. 오른쪽에는 확대와 세로 위치를 정하는 칸이 있다.",
            en: "The editor with the vertical format selected. A tall preview shows a lit lighthouse under the Milky Way, with a Korean title at the top and a subtitle below with one word in yellow. Zoom and vertical position controls are on the right.",
          },
        },
      },
      {
        id: "ask",
        title: { ko: "말로 고치기", en: "Ask Claude Code" },
        body: {
          ko: "컷을 고르고 Claude Code에 “이거 더 짧게”라고 하면 타임라인이 바로 바뀝니다.",
          en: "Pick a clip, say “make this shorter,” and the timeline changes.",
        },
        image: {
          src: "/resources/apps/clipmate/features/ask.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "오른쪽 칸에 “타임라인에서 컷이나 레이어를 고르세요. 고른 채로 클로드에게 “이거 더 짧게”라고 해도 됩니다.”라는 안내가 있다. 왼쪽에는 대본, 가운데에는 세로 미리보기, 아래에는 컷 세 개가 놓인 타임라인이 있다.",
            en: "A hint on the right says, in Korean, that you can pick a clip or layer and tell Claude to “make this shorter.” Beside it are the transcript and a vertical preview, with a three-clip timeline below.",
          },
        },
      },
      {
        id: "timeline",
        title: { ko: "타임라인", en: "Timeline" },
        body: {
          ko: "컷마다 살려 둔 이유와 소리 파형이 보입니다.",
          en: "Each clip shows its waveform and a short note on why it was kept.",
        },
        image: {
          src: "/resources/apps/clipmate/features/timeline.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "타임라인을 가까이 본 모습. “섬이 가까워진다”, “바닥까지 보이는 물”이라고 적힌 컷 두 개에 소리 모양이 그려져 있고, 그 아래로 자막, 사진 “빨간 지붕 등대.jpg”, 제목 “오늘 갈 등대”, 음악, “파도 소리.wav”가 차례로 놓여 있다.",
            en: "A close view of the timeline. Two clips show waveforms and short notes in Korean. Below them are subtitles, a lighthouse photo, a title, a music track and a wave sound effect, each on its own lane.",
          },
        },
      },
      {
        id: "layers",
        title: { ko: "사진과 제목 얹기", en: "Photos and titles" },
        body: {
          ko: "미리보기에서 끌어 놓습니다. 앞쪽 컷을 잘라도 얹은 장면을 따라갑니다.",
          en: "Place them on the preview. They stay with their scene when you trim earlier clips.",
        },
        image: {
          src: "/resources/apps/clipmate/features/layers.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "섬이 보이는 바다 화면 오른쪽 위에 등대 사진이 작게 얹혀 노란 테두리로 골라져 있고, 그 아래에 “오늘 갈 등대”라는 글이 있다. 오른쪽에는 크기 32%, 진하기 100%, 나타나고 사라지기 0.3초를 정하는 칸이 있다.",
            en: "A small lighthouse photo, outlined in yellow, sits in the upper right of a shot of an island, with a Korean title under it. The panel on the right sets its size, opacity and fade.",
          },
        },
      },
      {
        id: "music",
        title: { ko: "배경 음악", en: "Background music" },
        body: {
          ko: "말소리가 나오면 알아서 작아지고, 얼마나 남길지는 직접 정합니다.",
          en: "It dips on its own when someone speaks, and you decide how far.",
        },
        image: {
          src: "/resources/apps/clipmate/features/music.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "타임라인에서 음악 “첫 배”를 고른 모습. 오른쪽에 음악, 효과음, 목소리를 고르는 단추와 소리 크기 50%, 말할 때 남길 크기 30%, 서서히 커지기 0.5초가 있다. 미리보기에는 은하수 아래 등대섬이 보인다.",
            en: "A music track is selected on the timeline. The panel on the right sets it as music, sound effect or voice, with volume at 50%, volume during speech at 30% and a half-second fade-in. The preview shows a lighthouse island under the Milky Way.",
          },
        },
      },
      {
        id: "timelapse",
        title: { ko: "타임랩스", en: "Time-lapse" },
        body: {
          ko: "컷마다 빠르기를 따로 정해, 2분짜리 노을도 8초로 줄입니다.",
          en: "Set the speed clip by clip. Two minutes of sunset can become eight seconds.",
        },
        image: {
          src: "/resources/apps/clipmate/features/timelapse.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "해 지는 섬 화면 옆 칸에 “원본 0:00.0부터 2:00.0까지, 8.0초로 재생”과 빠르기 15배가 적혀 있다. 아래 타임라인의 고른 컷에는 “15배속” 표시가 붙어 있다.",
            en: "An island at sunset. The panel says the two-minute source plays in 8 seconds at 15× speed, and the selected clip on the timeline carries a 15× badge.",
          },
        },
      },
      {
        id: "thumbnail",
        title: { ko: "썸네일", en: "Thumbnails" },
        body: {
          ko: "Claude Code에 부탁하면 쓸 만한 장면을 골라 글자와 화살표를 얹습니다.",
          en: "Ask Claude Code and it picks a frame, then adds text and arrows.",
        },
        image: {
          src: "/resources/apps/clipmate/features/thumbnail.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "앱이 만든 썸네일. 푸른 바다와 풀밭 언덕 끝의 등대 위로 “걸어서 20분”이라는 큰 흰 글자가 있고, 빨간 화살표가 등대를 가리킨다.",
            en: "A finished thumbnail: a lighthouse at the edge of a green hill above blue water, large white Korean text reading “20 minutes on foot,” and a red arrow pointing at the lighthouse.",
          },
        },
      },
      {
        id: "export",
        title: { ko: "내보내기", en: "Export" },
        body: {
          ko: "가로, 세로, 정사각형 MP4로 만듭니다. 그동안에도 편집할 수 있습니다.",
          en: "Render a landscape, vertical or square MP4 and keep editing while it works.",
        },
        image: {
          src: "/resources/apps/clipmate/features/export.webp",
          width: 2560,
          height: 1600,
          alt: {
            ko: "위쪽에 “섬에서 하루: 컷 3/6 만드는 중”이라는 진행 글과 취소 단추, 가로와 세로 쇼츠와 정사각형을 고르는 단추가 있다. 아래에는 등대 미리보기와 타임라인이 그대로 열려 있다.",
            en: "The top bar shows that clip 3 of 6 is rendering, with a cancel button next to the landscape, vertical and square options. The preview and timeline stay open below.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "말 없는 곳 줄이기", en: "Trim the silence" },
        body: {
          ko: "Claude Code에 “조용한 데 잘라 줘”라고 하면 0.8초 넘는 틈을 한 번에 들어냅니다.",
          en: "Tell Claude Code “cut the silences” and every quiet gap longer than 0.8 seconds comes out in one go.",
        },
      },
      {
        title: { ko: "잡음 줄이기", en: "Noise reduction" },
        body: {
          ko: "목소리는 남기고 바람과 파도 같은 주변 소리를 낮춥니다.",
          en: "Keeps the voice and turns down what’s around it, like wind and waves.",
        },
      },
      {
        title: { ko: "소리 크기 맞추기", en: "Even loudness" },
        body: {
          ko: "부탁하면 유난히 작거나 큰 컷을 찾아 나머지와 고르게 맞춥니다.",
          en: "Ask, and clips that are too quiet or too loud are leveled with the rest.",
        },
      },
      {
        title: { ko: "올리기 전 검토", en: "Pre-upload review" },
        body: {
          ko: "Claude Code에 “이 영상 올려도 돼?”라고 물으면 말이 끊긴 컷, 읽기 힘든 자막, 늘어지는 곳을 짚어 줍니다.",
          en: "Ask Claude Code “is this ready to post?” and get a list of clipped sentences, hard-to-read subtitles and slow parts.",
        },
      },
      {
        title: { ko: "말 찾기", en: "Word search" },
        body: {
          ko: "“등대 얘기 어디서 했지?”라고 물으면 프로젝트의 모든 대본에서 찾습니다.",
          en: "Ask “where did I mention the lighthouse?” and every transcript in the project is searched.",
        },
      },
      {
        title: { ko: "챕터와 자막 파일", en: "Chapters and SRT" },
        body: {
          ko: "유튜브 설명란에 넣을 목차와 SRT 자막 파일도 부탁하면 써 줍니다.",
          en: "Ask for chapters to paste into the YouTube description and an SRT to upload with the video.",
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
      ko: "IntelliJ 단축키로 쓰는 Git",
      en: "Git with IntelliJ shortcuts",
    },
    summary: {
      ko: "IDE를 켜지 않고 커밋부터 PR 리뷰까지 합니다. 인증, 훅, 서명은 쓰던 git 설정을 따릅니다.",
      en: "Make a commit or review a PR without opening your IDE. Credentials, hooks and signing follow the git setup you already have.",
    },
    icon: "/resources/apps/gitdesk/icon.webp",
    home: "log",
    features: [
      {
        id: "log",
        title: { ko: "커밋 로그", en: "Commit log" },
        body: {
          ko: "파일, 브랜치 그래프, 커밋 내용을 한 화면에서 봅니다.",
          en: "Files, branch graph and commit details in one window.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/log.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "앱의 기본 화면. 왼쪽에 저장소의 파일, 가운데에 여러 색의 브랜치 그래프와 커밋 목록이 있다. 고른 커밋의 작성자와 바뀐 파일 다섯 개가 오른쪽에 보인다.",
            en: "The main window. Repository files on the left, a colored branch graph with the commit list in the center, and the author and five changed files of the selected commit on the right.",
          },
        },
      },
      {
        id: "tags",
        title: { ko: "태그 관리", en: "Tags" },
        body: {
          ko: "태그마다 원격에 있는지 보이고, 안 올린 태그만 한 번에 Push합니다.",
          en: "See which tags the remote has, and push only the ones it doesn’t.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/tags.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "태그 관리 창. 태그가 버전순으로 놓여 있고 줄마다 원격 상태가 ‘같음’, ‘로컬만’, ‘다름’으로 표시된다. 위에는 로컬에만 있는 태그 두 개를 Push 하는 버튼과 새 태그 버튼이 있다.",
            en: "The tag manager. Tags are sorted by version, each marked in Korean as same, local only or different from the remote. Buttons above push the two local-only tags and create a new one.",
          },
        },
      },
      {
        id: "merge",
        title: { ko: "충돌 풀기", en: "Merge editor" },
        body: {
          ko: "양쪽 변경을 보면서 가운데에서 결과를 만듭니다.",
          en: "Compare both sides and build the result in the middle.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/merge.webp",
          width: 2272,
          height: 1420,
          alt: {
            ko: "세 칸으로 나뉜 병합 편집기. 왼쪽은 내 변경, 오른쪽은 상대 변경, 가운데는 결과다. 충돌마다 어느 쪽을 넣을지 고르는 버튼이 있고 위에 ‘충돌 4개 남음’이 보인다.",
            en: "A three-pane merge editor with your changes on the left, theirs on the right and the result in the middle. Each conflict has buttons to choose a side, and the top shows four conflicts left.",
          },
        },
      },
      {
        id: "stage-lines",
        title: { ko: "줄 단위 Stage", en: "Stage by line" },
        body: {
          ko: "한 파일을 여러 군데 고쳤어도 원하는 줄만 골라 커밋합니다.",
          en: "Commit only the lines you pick, even within one file.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/stage-lines.webp",
          width: 2240,
          height: 1400,
          alt: {
            ko: "파일의 변경에서 지운 줄 하나와 더한 줄 하나를 골라 둔 화면. 바로 위에 고른 줄만 Stage 하거나 버리는 버튼이 있고, 오른쪽에는 Staged와 Unstaged 파일 목록, 커밋 메시지 칸, Commit 버튼이 있다.",
            en: "A diff with one removed and one added line selected. Buttons above stage or discard just those lines. On the right are the staged and unstaged files, the commit message and the Commit button.",
          },
        },
      },
      {
        id: "rebase",
        title: { ko: "커밋 정리", en: "Interactive rebase" },
        body: {
          ko: "순서를 바꾸고, 하나로 합치고, 필요 없는 커밋은 뺍니다.",
          en: "Reorder, combine or drop commits, all in one list.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/rebase.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "커밋 다섯 개가 놓인 ‘커밋 정리하기’ 창. 하나는 아래 커밋에 합치고 하나는 없애도록 정해 두었다. 합친 커밋의 메시지를 고치는 칸과 ‘커밋 5개 -> 3개’라는 표시가 아래에 있다.",
            en: "A dialog listing five commits. One is set to be combined with the commit below it and one is crossed out to be dropped. Below are the message for the combined commit and a note in Korean that five commits will become three.",
          },
        },
      },
      {
        id: "pull-request",
        title: { ko: "PR 리뷰", en: "Pull requests" },
        body: {
          ko: "바뀐 줄 사이에서 의견을 주고받고 Merge까지 합니다.",
          en: "Discuss a change right where it was made, then merge.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/pull-request.webp",
          width: 2000,
          height: 1250,
          alt: {
            ko: "PR의 파일 탭. 왼쪽에 바뀐 파일 여섯 개, 오른쪽에 코드의 지운 줄과 더한 줄이 색으로 나뉘어 보인다. 코드 사이에 두 사람이 주고받은 댓글과 답글 칸이 있고, 위에 리뷰와 Merge 버튼이 있다.",
            en: "The Files tab of a pull request. Six changed files on the left, and a diff with removed and added lines in color on the right. A two-person comment thread sits between the lines, with Review and Merge buttons at the top.",
          },
        },
      },
      {
        id: "diff-dark",
        title: { ko: "나란히 보기", en: "Side-by-side diff" },
        body: {
          ko: "고치기 전과 뒤를 좌우에 놓고, 바뀐 낱말만 진하게 표시합니다.",
          en: "Old code on the left, new on the right, with the changed words highlighted.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/diff-dark.webp",
          width: 2080,
          height: 1300,
          alt: {
            ko: "어두운 화면에서 파일 하나를 좌우로 견준 모습. 왼쪽의 지운 줄은 붉게, 오른쪽의 더한 줄은 초록으로 보이고 100에서 500으로 바뀐 숫자처럼 달라진 부분은 더 진하다. 묶음마다 Stage와 버리기 버튼이 있다.",
            en: "One file compared side by side in dark mode. Removed lines are red on the left and added lines green on the right, with the changed parts, such as 100 becoming 500, marked more strongly. Each block has buttons to stage or discard it.",
          },
        },
      },
      {
        id: "branches",
        title: { ko: "브랜치 목록", en: "Branches" },
        body: {
          ko: "이름으로 찾고, 올리거나 받을 커밋이 몇 개인지도 봅니다.",
          en: "Search by name and see how many commits are waiting to be pushed or pulled.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/branches.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "툴바의 브랜치 이름 아래로 펼쳐진 목록. 맨 위에 검색 칸과 새 브랜치 메뉴가 있고 최근, 즐겨찾기, 로컬로 나뉜다. main 옆에는 올릴 커밋 2개와 받을 커밋 1개가 표시된다.",
            en: "A list opened from the branch name in the toolbar. A search box and a new-branch command are at the top, followed by recent, favorite and local branches. Next to main are two commits to push and one to pull.",
          },
        },
      },
      {
        id: "blame",
        title: same("Blame"),
        body: {
          ko: "줄마다 누가 언제 고쳤는지 보입니다. 최근 것일수록 왼쪽 띠가 진합니다.",
          en: "See who changed each line, and when. Newer changes get a stronger blue stripe.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/blame.webp",
          width: 2160,
          height: 1350,
          alt: {
            ko: "코드 왼쪽에 줄 묶음마다 고친 사람의 이름과 때가 적혀 있다. 4일 전에 고친 줄의 파란 띠는 진하고 4개월 전에 고친 줄의 띠는 옅다. 아직 커밋하지 않은 줄은 ‘커밋 전’으로 표시된다.",
            en: "Code with the author and age of each group of lines on the left. The blue strip is dark for lines changed four days ago and pale for a line changed four months ago. Lines not committed yet are labeled in Korean.",
          },
        },
      },
      {
        id: "palette",
        title: { ko: "명령 검색", en: "Command palette" },
        body: {
          ko: "Pull, Push, 브랜치 전환을 이름으로 찾아 바로 실행합니다.",
          en: "Type to find pull, push or a branch, then run it.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/palette.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "화면 가운데에 뜬 명령 검색 창. 직전 브랜치 Checkout, Fetch, 세 가지 Pull, Push, Commit, 새 브랜치 같은 명령이 한 줄씩 있고 오른쪽에 단축키가 적혀 있다.",
            en: "A command search window in the center of the screen. It lists checking out the previous branch, fetch, three kinds of pull, push, commit and new branch, with keyboard shortcuts on the right.",
          },
        },
      },
      {
        id: "compare",
        title: { ko: "브랜치 비교", en: "Compare branches" },
        body: {
          ko: "갈라진 뒤에 쌓인 커밋과 바뀐 파일을 함께 봅니다.",
          en: "See the commits and files that changed since they split.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/compare.webp",
          width: 2000,
          height: 1250,
          alt: {
            ko: "release/1.4와 main을 견준 화면. 가운데에 main에만 있는 커밋 34개의 목록이 있고, 오른쪽에 두 브랜치 이름과 바뀐 파일 45개가 폴더별로 보인다.",
            en: "A comparison of release/1.4 and main. The 34 commits found only on main are listed in the center, and the two branch names and 45 changed files, grouped by folder, are on the right.",
          },
        },
      },
      {
        id: "trust",
        title: { ko: "열기 전 확인", en: "Repository trust" },
        body: {
          ko: "저장소 안의 명령이 저절로 실행될 수 있으면 먼저 보여 주고 묻습니다.",
          en: "If a repository could run commands on its own, you see them first and decide.",
        },
        image: {
          src: "/resources/apps/gitdesk/features/trust.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "내려받은 폴더의 저장소를 믿는지 묻는 창. 실행될 수 있는 명령 세 개가 그대로 적혀 있고 아래에 ‘취소’와 ‘믿고 열기’ 버튼이 있다.",
            en: "A dialog asking in Korean whether to trust a repository in the Downloads folder. It lists three commands that could run, with buttons to cancel or to trust and open it.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "되돌리기", en: "Undo" },
        body: {
          ko: "커밋, Merge, Rebase, 브랜치 삭제를 방금 전으로 돌립니다.",
          en: "Take back a commit, merge, rebase or branch deletion right after it happens.",
        },
      },
      {
        title: { ko: "단축키", en: "Shortcuts" },
        body: {
          ko: "커밋, Push, Pull, 명령 검색을 IntelliJ와 같은 키로 합니다.",
          en: "Commit, push, pull and command search use the same keys as IntelliJ.",
        },
      },
      {
        title: {
          ko: "다음 버전과 릴리즈 노트",
          en: "Versions and release notes",
        },
        body: {
          ko: "새 태그의 이름을 추천하고, 두 태그 사이의 커밋을 마크다운으로 복사합니다.",
          en: "Suggests the next tag name and copies the commits between two tags as Markdown.",
        },
      },
      {
        title: { ko: "지난 파일 보기", en: "Files at any commit" },
        body: {
          ko: "그때의 저장소 전체를 둘러보고 필요한 파일만 가져옵니다.",
          en: "Browse the whole repository as it was and bring back just the files you need.",
        },
      },
      {
        title: { ko: "Force push 확인", en: "Safer force push" },
        body: {
          ko: "원격에서 사라질 커밋을 먼저 보여 주고, 보호한 브랜치는 막습니다.",
          en: "Before you push, see which commits the remote would lose. Protected branches are blocked.",
        },
      },
      {
        title: same("Stash"),
        body: {
          ko: "하던 일을 잠시 치워 두고, 안에 든 변경을 열어 본 뒤 꺼냅니다.",
          en: "Set work aside, look inside it later and bring it back.",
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
      ko: "마크다운을 폴더째 읽고 고칩니다",
      en: "Read and edit a folder of Markdown",
    },
    summary: {
      ko: "파일은 있던 자리에 둡니다. 옵시디언 볼트도 그대로 열립니다.",
      en: "Your files stay right where they are. Obsidian vaults open too, with nothing to import.",
    },
    icon: "/resources/apps/mdview/icon.webp",
    home: "live-preview",
    features: [
      {
        id: "live-preview",
        title: { ko: "라이브 프리뷰", en: "Live Preview" },
        body: {
          ko: "커서를 놓은 곳에만 마크다운 기호가 나타나고, 나머지는 꾸민 모습 그대로입니다.",
          en: "Markdown shows only where you put the cursor. Everything else stays formatted.",
        },
        image: {
          src: "/resources/apps/mdview/features/live-preview.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "노트 창. 왼쪽에 폴더 목록, 위에 탭 셋, 오른쪽에 개요가 있다. 속성, 제목, 할 일은 꾸민 모습이고 커서가 놓인 콜아웃만 원문으로 보인다.",
            en: "A note window with a folder list on the left, three tabs on top and an outline on the right. Properties, headings and tasks are formatted; only the callout holding the cursor shows its Markdown.",
          },
        },
      },
      {
        id: "rename",
        title: { ko: "따라 바뀌는 링크", en: "Links that keep up" },
        body: {
          ko: "노트 이름을 바꾸면 그 노트를 가리키던 다른 노트도 함께 고칩니다.",
          en: "Rename a note and every other note that points to it is updated too.",
        },
        image: {
          src: "/resources/apps/mdview/features/rename.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "목록의 노트 이름과 본문의 링크가 모두 “심는 때 달력”으로 바뀌었고, 오른쪽 아래에 링크가 든 노트 3개를 고쳤다는 알림이 떠 있다.",
            en: "The note in the list and the link in the text both read the new name, and a message at the bottom right says three notes were updated.",
          },
        },
      },
      {
        id: "outside-changes",
        title: { ko: "덮어쓰기 막기", en: "No silent overwrites" },
        body: {
          ko: "쓰는 사이 다른 앱이 같은 파일을 고치면 저장을 멈추고 어느 쪽을 남길지 묻습니다.",
          en: "If another app edits your open note, saving pauses until you pick a version.",
        },
        image: {
          src: "/resources/apps/mdview/features/outside-changes.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "쓰던 노트 위에 노란 띠가 떠서, 디스크 내용으로 다시 불러올지 내 편집을 유지할지 단추 두 개로 묻는다.",
            en: "A yellow bar above the note offers two buttons: reload the version on disk, or keep your own edits.",
          },
        },
      },
      {
        id: "wikilinks",
        title: { ko: "위키링크 자동 완성", en: "Wikilink suggestions" },
        body: {
          ko: "[[ 를 치면 노트 이름과 폴더가 나오고, 고르면 링크가 됩니다.",
          en: "Type [[ and pick a note from the list, with its folder shown beside it.",
        },
        image: {
          src: "/resources/apps/mdview/features/wikilinks.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "목록 줄에 [[토 까지 치자 토마토 기르기, 토마토 소스, 토마토 절임이 폴더 이름과 함께 아래로 펼쳐져 있다.",
            en: "After typing [[ and one letter, a list of three matching notes opens below the cursor, each with its folder name.",
          },
        },
      },
      {
        id: "diagrams",
        title: { ko: "표와 다이어그램", en: "Tables and diagrams" },
        body: {
          ko: "마크다운 표와 머메이드 다이어그램을 본문 안에 그려 줍니다.",
          en: "Written in Markdown and Mermaid, rendered right in the note.",
        },
        image: {
          src: "/resources/apps/mdview/features/diagrams.webp",
          width: 2080,
          height: 1300,
          alt: {
            ko: "작물마다 심는 때와 간격을 적은 표 아래에, 모종을 옮겨 심을지 정하는 순서도가 그려져 있다.",
            en: "A table of crops with planting times and spacing, and below it a flowchart for deciding when to move seedlings outside.",
          },
        },
      },
      {
        id: "split",
        title: { ko: "화면 분할과 탭", en: "Split view and tabs" },
        body: {
          ko: "노트 두 개를 나란히 펴고, 양쪽에 여러 노트를 열어 둡니다.",
          en: "Put two notes side by side and keep more of them open on each side.",
        },
        image: {
          src: "/resources/apps/mdview/features/split.webp",
          width: 2240,
          height: 1400,
          alt: {
            ko: "왼쪽에는 텃밭 계획, 오른쪽에는 토마토 절임 요리법이 나란히 열려 있고 양쪽에 저마다 탭이 있다.",
            en: "A garden plan on the left and a pickled tomato recipe on the right, each side with its own tabs.",
          },
        },
      },
      {
        id: "search",
        title: { ko: "전체 검색", en: "Search every note" },
        body: {
          ko: "찾는 말이 든 줄을 노트별로 모아 보여 주고, 누르면 그 자리로 갑니다.",
          en: "Matching lines are grouped by file, and a click takes you straight to the one you want.",
        },
        image: {
          src: "/resources/apps/mdview/features/search.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "“바질”을 찾은 결과가 왼쪽에 노트별로 모여 있고 찾은 말에 노란색이 칠해져 있다. 오른쪽에는 고른 노트가 열려 있다.",
            en: "Search results on the left are grouped by note with each match marked in yellow, and the chosen note is open on the right.",
          },
        },
      },
      {
        id: "quick-open",
        title: { ko: "빠른 열기", en: "Quick open" },
        body: {
          ko: "이름 몇 글자로 노트를 찾아 가고, 없으면 그 자리에서 새로 만듭니다.",
          en: "Type a few letters of a name to jump to a note, or create it if it does not exist yet.",
        },
        image: {
          src: "/resources/apps/mdview/features/quick-open.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "노트 위에 뜬 찾기 창에 “토마토”를 치자 이름이 맞는 노트 셋과 새 노트 만들기 안내가 나와 있다.",
            en: "A search box over the note lists three notes that match what was typed, with a hint for creating a new one.",
          },
        },
      },
      {
        id: "images",
        title: { ko: "그림 붙여 넣기", en: "Paste pictures" },
        body: {
          ko: "복사한 이미지를 파일로 저장해 본문에 보여 줍니다. 옵시디언의 첨부 폴더 설정도 따릅니다.",
          en: "Pasted images are saved as files and shown in the note. In an Obsidian vault, they go to the attachments folder you already use.",
        },
        image: {
          src: "/resources/apps/mdview/features/images.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "노트 본문에 네 칸 텃밭 배치도가 들어 있고, 오른쪽 아래에 이미지를 저장한 폴더와 파일 이름이 떠 있다.",
            en: "A drawing of a four-bed garden sits in the note, and a message at the bottom right gives the folder and file name it was saved under.",
          },
        },
      },
      {
        id: "meeting-notes",
        title: { ko: "회의록", en: "Meeting notes" },
        body: {
          ko: "제목만 적으면 날짜와 시각을 채운 새 노트가 열립니다. 양식은 바꿀 수 있습니다.",
          en: "Just enter a title. The date and time are filled in, and you can edit the template.",
        },
        image: {
          src: "/resources/apps/mdview/features/meeting-notes.webp",
          width: 1920,
          height: 1200,
          alt: {
            ko: "“모종 나눔” 회의록이 새로 열려 있다. 날짜와 일시가 채워져 있고 참석자, 안건, 논의 내용 칸이 이어진다.",
            en: "A new set of meeting notes with the date and time filled in, followed by sections for attendees, agenda and discussion.",
          },
        },
      },
      {
        id: "code",
        title: { ko: "코드 블록", en: "Code blocks" },
        body: {
          ko: "언어에 맞게 색을 입히고, 단추 하나로 복사합니다.",
          en: "Syntax is colored for each language, and one button copies the whole thing.",
        },
        image: {
          src: "/resources/apps/mdview/features/code.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "물 줄 날을 셈하는 파이썬 코드가 색을 입힌 채 노트에 들어 있고, 오른쪽 위에 복사 단추가 있다.",
            en: "Colored Python code for working out watering days inside a note, with a copy button at the top right.",
          },
        },
      },
      {
        id: "dark",
        title: { ko: "어두운 화면", en: "Dark theme" },
        body: {
          ko: "아래쪽 단추 하나로 밝은 테마와 오갑니다.",
          en: "Switch to light and back with one button at the bottom of the window.",
        },
        image: {
          src: "/resources/apps/mdview/features/dark.webp",
          width: 2400,
          height: 1500,
          alt: {
            ko: "어두운 바탕의 노트 창. 주황, 초록, 빨강 콜아웃 셋과 할 일 목록이 있고 왼쪽에 폴더 목록, 오른쪽에 개요가 있다.",
            en: "A note on a dark background with orange, green and red callouts and a task list, the folder list on the left and the outline on the right.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "데일리 노트", en: "Daily notes" },
        body: {
          ko: "단축키를 누르면 오늘 날짜로 된 노트가 열립니다.",
          en: "Press a shortcut to open the page for today.",
        },
      },
      {
        title: { ko: "뷰어 모드와 소스 모드", en: "Viewer and source modes" },
        body: {
          ko: "읽기만 하거나, 마크다운 원문을 그대로 보며 고칩니다.",
          en: "Just read, or edit the plain Markdown.",
        },
      },
      {
        title: { ko: "개요와 즐겨찾기", en: "Outline and favorites" },
        body: {
          ko: "제목을 눌러 그 자리로 가고, 자주 여는 노트를 따로 모아 둡니다.",
          en: "Click a heading to jump to it, and keep your most-used notes close by.",
        },
      },
      {
        title: { ko: "웹 이미지", en: "Web images" },
        body: {
          ko: "단추를 눌러야 불러와서, 노트를 여는 것만으로는 바깥에 접속하지 않습니다.",
          en: "They load only when you click, so opening a note does not contact other sites.",
        },
      },
      {
        title: { ko: "HTML 파일 보기", en: "HTML files" },
        body: {
          ko: "노트와 함께 둔 웹 문서를 탭에서 봅니다.",
          en: "Web pages saved alongside your notes open in a tab.",
        },
      },
    ],
    os: {
      ko: "macOS 14 이상, Apple Silicon (M1 이후)",
      en: "macOS 14 or later, Apple silicon (M1 or later)",
    },
    requirements: [KOREAN_UI],
  },
  {
    slug: "proxy",
    name: same("PROXY"),
    game: true,
    status: "web",
    // 게임은 주소에 적힌 언어로 열리고, 없으면 영어로 열린다
    url: {
      ko: "https://pimo-pi.vercel.app/?lang=ko",
      en: "https://pimo-pi.vercel.app/",
    },
    tagline: {
      ko: "카드로 쌓는 우주 타워 디펜스",
      en: "Tower defense built from cards",
    },
    summary: {
      ko: "무한 모드에서는 어떤 타워가 나올지 모릅니다. 뽑은 카드로 버틸 수 있는 데까지 버팁니다.",
      en: "In Endless mode you never know which towers you’ll get. Play the cards you draw and see how long you last.",
    },
    icon: "/resources/apps/proxy/icon.webp",
    og: {
      ko: "/resources/apps/proxy/og.jpg",
      en: "/resources/apps/proxy/og-en.jpg",
    },
    home: "endless",
    features: [
      {
        id: "endless",
        title: { ko: "무한 모드", en: "Endless mode" },
        body: {
          ko: "웨이브를 열 번 막을 때마다 적이 들어오는 길이 하나씩 늘어납니다.",
          en: "Every ten waves, another path opens, and that’s one more to defend.",
        },
        image: {
          src: "/resources/apps/proxy/features/endless.webp",
          en: "/resources/apps/proxy/features/endless-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "무한 모드의 42번째 웨이브. 청록색으로 빛나는 길을 따라 타워가 늘어서 있고, 주황색 폭발이 적을 덮고 있다. 길 밖에는 보라색 성운이 떠 있다.",
            en: "Wave 50 of Endless mode. Towers line a glowing cyan path while orange explosions and black holes cover the enemies. Purple nebulae drift beside the path.",
          },
        },
      },
      {
        id: "title",
        title: { ko: "두 가지 모드", en: "Two modes" },
        body: {
          ko: "카드로 겨루는 무한 모드와 95개 작전을 잇는 스토리 가운데 고릅니다.",
          en: "Build from cards in Endless, or follow a story across 95 operations.",
        },
        image: {
          src: "/resources/apps/proxy/features/title.webp",
          en: "/resources/apps/proxy/features/title-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "첫 화면. 네온 글자로 쓴 PROXY 아래에 무한 모드와 스토리 단추가 나란히 있고, 뒤로 고리를 두른 행성이 보인다.",
            en: "The title screen. Endless Mode and Story buttons sit below PROXY in neon letters, with a ringed planet behind.",
          },
        },
      },
      {
        id: "draft",
        title: { ko: "시작 타워", en: "Starting towers" },
        body: {
          ko: "세 장 가운데 한 장씩, 세 번 골라 첫 방어선을 짭니다.",
          en: "Choose one of three cards, three times, to set up your first defense.",
        },
        image: {
          src: "/resources/apps/proxy/features/draft.webp",
          en: "/resources/apps/proxy/features/draft-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "시작 타워를 고르는 창. 블래스터, 렌즈, 스테이시스 카드 세 장이 있고 가운데 렌즈가 밝게 빛난다.",
            en: "The starting tower window with three cards: Blaster, Lens and Stasis. Lens, in the middle, is highlighted.",
          },
        },
      },
      {
        id: "shop",
        title: { ko: "상점", en: "Shop" },
        body: {
          ko: "웨이브 사이에 카드를 사거나, 골드를 아껴 이자를 받습니다.",
          en: "Buy cards between waves, or save your gold and earn interest.",
        },
        image: {
          src: "/resources/apps/proxy/features/shop.webp",
          en: "/resources/apps/proxy/features/shop-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "두 번째 웨이브를 막은 뒤의 상점. 5골드짜리 카드 네 장이 놓여 있고, 오른쪽 위에 가진 골드 200과 다음 이자가 적혀 있다.",
            en: "The shop after wave 2. Four cards cost 5 gold each, and the top right shows 200 gold and the next interest.",
          },
        },
      },
      {
        id: "commander",
        title: { ko: "지휘관", en: "Commanders" },
        body: {
          ko: "성장 트리에서 여는 일곱 명이 저마다 규칙을 바꿉니다. 페로는 상점 대신 무작위 카드를 받습니다.",
          en: "Unlock seven, each with different rules. Pero gets random cards every wave instead of a shop.",
        },
        image: {
          src: "/resources/apps/proxy/features/commander.webp",
          en: "/resources/apps/proxy/features/commander-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "지휘관을 고르는 화면. 지휘관 없음과 일곱 명의 얼굴이 한 줄로 있고, 고른 에이다의 강점은 초록색, 약점은 빨간색 표시 옆에 적혀 있다.",
            en: "The commander screen. Seven faces and a No Commander option run along the top. Ada is selected, with her strengths marked in green and her weakness in red.",
          },
        },
      },
      {
        id: "tree",
        title: { ko: "성장 트리", en: "Growth tree" },
        body: {
          ko: "무한 모드에서 쓸 능력을 277칸에서 골라 엽니다. 판이 끝나도 남습니다.",
          en: "Unlock upgrades that carry over between Endless runs, 277 in all.",
        },
        image: {
          src: "/resources/apps/proxy/features/tree.webp",
          en: "/resources/apps/proxy/features/tree-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "성장 트리. 가운데에서 무기고, 모듈, 정비, 보급, 행운, 지휘 여섯 갈래가 뻗어 나가고, 연 칸은 색으로 빛난다.",
            en: "The growth tree. Six branches, Arsenal, Modules, Tuning, Supply, Luck and Command, spread from the center, with unlocked nodes lit in color.",
          },
        },
      },
      {
        id: "story",
        title: { ko: "스토리", en: "Story" },
        body: {
          ko: "고향에서 멀리 떨어진 대원들의 이야기를 대사와 그림으로 따라갑니다.",
          en: "Follow a crew far from home through dialogue and illustrated scenes.",
        },
        image: {
          src: "/resources/apps/proxy/features/story.webp",
          en: "/resources/apps/proxy/features/story-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "스토리의 첫 장면. 붉은 비상등이 켜진 조종실에서 카론이 바닥을 짚고 일어나고, 창밖에 하얀 별이 빛난다.",
            en: "The opening scene. Charon pushes himself up from the floor of a bridge lit by red alarms, with a white star blazing outside.",
          },
        },
      },
      {
        id: "map",
        title: { ko: "작전 지도", en: "Operations" },
        body: {
          ko: "이어진 작전을 하나씩 열고, 나올 적을 떠나기 전에 살핍니다.",
          en: "Clear operations one by one, and check which enemies are waiting before you launch.",
        },
        image: {
          src: "/resources/apps/proxy/features/map.webp",
          en: "/resources/apps/proxy/features/map-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "두 번째 챕터 소행성의 지도. 점선으로 이어진 작전 스무 개 가운데 16번이 열려 있고, 오른쪽에 그 작전의 맵과 나오는 적이 적혀 있다.",
            en: "The map of chapter 2, Asteroid. Twenty operations are linked by a dotted line with number 16 open, and its layout and enemies are listed on the right.",
          },
        },
      },
      {
        id: "lab",
        title: { ko: "연구소", en: "Tech lab" },
        body: {
          ko: "스토리 작전에서 받은 별을 능력에 나눠 쓰고, 언제든 모두 돌려받습니다.",
          en: "Spend stars from story operations on research, and take them all back any time.",
        },
        image: {
          src: "/resources/apps/proxy/features/lab.webp",
          en: "/resources/apps/proxy/features/lab-en.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "연구소. 보급, 공격, 요새, 전술, 무기고 갈래가 왼쪽에 있고, 고른 보급의 연구 셋이 필요한 별의 수와 함께 놓여 있다.",
            en: "The tech lab. Supply, Attack, Fortress, Tactics and Arsenal are listed on the left, with three Supply upgrades and their star costs beside them.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "타워 22종", en: "22 towers" },
        body: {
          ko: "렌즈는 주변 타워의 사거리를 늘리고, 스테이시스는 적을 잠깐 멈춰 세웁니다.",
          en: "Lens gives nearby towers more range. Stasis briefly freezes enemies.",
        },
      },
      {
        title: { ko: "보스와 특수한 적", en: "Bosses and special enemies" },
        body: {
          ko: "숨는 적, 장갑을 두른 적, 보호막을 친 적이 차례로 나옵니다.",
          en: "Stealth, armored and shielded enemies join in as the waves go on.",
        },
      },
    ],
    requirements: [
      {
        label: { ko: "기기", en: "Device" },
        value: {
          ko: "컴퓨터, 태블릿, 휴대폰(가로 화면)",
          en: "Computer, tablet, or phone held sideways",
        },
      },
      {
        label: { ko: "조작", en: "Controls" },
        value: {
          ko: "마우스와 키보드, 터치",
          en: "Mouse and keyboard, or touch",
        },
      },
      {
        label: { ko: "언어", en: "Languages" },
        value: {
          ko: "한국어, 영어",
          en: "English, Korean",
        },
      },
    ],
  },
  {
    slug: "ddengkun-world",
    name: { ko: "뗑컨월드", en: "Ddengkun World" },
    game: true,
    status: "web",
    url: same("https://ddengkun.wooncloud.com/"),
    tagline: {
      ko: "펭귄이 되어 친구와 노는 게임",
      en: "Be a penguin with your friends",
    },
    summary: {
      ko: "설명서는 없습니다. 걷고 헤엄치고 부리로 쪼다 보면 알게 됩니다.",
      en: "There’s no manual. Walk, swim and peck at things to see what happens.",
    },
    icon: "/resources/apps/ddengkun-world/icon.webp",
    og: same("/resources/apps/ddengkun-world/og.jpg"),
    home: "fire",
    features: [
      {
        id: "fire",
        title: { ko: "넷이서 함께", en: "Up to four players" },
        body: {
          ko: "네 글자 방 코드를 알려 주면 친구 셋까지 내 섬으로 들어옵니다.",
          en: "Share a four-character room code and up to three friends can join your island.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/fire.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "노을 진 섬에서 모자를 쓴 펭귄 넷이 모닥불 둘레에 모여 있다. 왼쪽에 보물상자가, 뒤쪽에 푸른 소용돌이가 도는 문이 있다.",
            en: "Four penguins in hats gather around a campfire on an island at sunset, with a treasure chest on the left and a swirling blue gate behind them.",
          },
        },
      },
      {
        id: "ball",
        title: { ko: "공놀이", en: "Ice soccer" },
        body: {
          ko: "주황과 파랑으로 편을 갈라, 세 골을 먼저 넣으면 이깁니다.",
          en: "Split into orange and blue. First to three goals wins.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/ball.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "빙판 가운데에 놓인 축구공을 주황 목도리와 파랑 목도리를 두른 펭귄 넷이 둘러싸고 있다.",
            en: "Four penguins in orange and blue scarves surround a soccer ball in the middle of an ice rink.",
          },
        },
      },
      {
        id: "race",
        title: { ko: "미끄럼 경주", en: "Belly-slide race" },
        body: {
          ko: "배를 깔고 바다에 뜬 얼음 길을 한 바퀴 돕니다.",
          en: "One lap around an ice track that floats on the sea.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/race.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "바둑판무늬 출발선을 막 지난 펭귄 셋이 배를 깔고 얼음 길을 미끄러지고, 길 양옆은 바다다.",
            en: "Three penguins slide on their bellies past a checkered start line, with open sea on both sides of the ice.",
          },
        },
      },
      {
        id: "aurora",
        title: { ko: "오로라", en: "Aurora" },
        body: {
          ko: "밤하늘에 이따금 크게 뜨고, 꽥 하고 부르면 대답합니다.",
          en: "It fills the night sky now and then, and answers when you honk.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/aurora.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "초록과 보라 오로라가 밤하늘을 가득 채웠고, 그 아래 눈밭에 펭귄과 물범, 이글루, 눈사람이 있다.",
            en: "Green and purple aurora fills the night sky above a snowfield with a penguin, a seal, an igloo and a snowman.",
          },
        },
      },
      {
        id: "lantern",
        title: { ko: "축제 마을", en: "Festival village" },
        body: {
          ko: "줄을 타고 내려온 등불이 북에 닿는 순간, 북을 칩니다.",
          en: "Hit the drum just as each lantern slides down and reaches it.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/lantern.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "밤의 기와집 마을. 빨강과 파랑 등이 줄줄이 걸려 있고, 갓을 쓴 펭귄이 징검돌 위에 서 있다.",
            en: "A village of tiled roofs at night, strung with red and blue lanterns. A penguin in a traditional Korean hat stands on the stepping stones.",
          },
        },
      },
      {
        id: "station",
        title: { ko: "눈 덮인 기차역", en: "Snowy station" },
        body: {
          ko: "객차에서 고개를 내미는 눈사람을 눈뭉치로 맞힙니다.",
          en: "Throw snowballs at the snowmen popping out of the train.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/station.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "눈 내리는 밤의 기차역. 시계탑과 불 켜진 객차 앞에 역장 모자를 쓴 펭귄이 서 있고, 큰 나무에 색색의 전구가 걸려 있다.",
            en: "A train station on a snowy night. A penguin in a stationmaster’s cap stands before a clock tower and lit carriages, beside a tree strung with colored lights.",
          },
        },
      },
      {
        id: "crane",
        title: { ko: "공사장", en: "Construction site" },
        body: {
          ko: "비탈과 지름길을 골라 꼭대기의 종까지 먼저 오릅니다.",
          en: "Take the ramps or the shortcuts, and be first to the bell at the top.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/crane.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "맑은 날의 공사장. 노란 크레인과 짓다 만 벽돌 건물, 레미콘 앞에 안전모를 쓴 펭귄이 서 있다.",
            en: "A construction site on a clear day. A penguin in a hard hat stands before a yellow crane, a half-built brick building and a cement mixer.",
          },
        },
      },
      {
        id: "toybox",
        title: { ko: "장난감 방", en: "Toy room" },
        body: {
          ko: "떨어지는 구슬을 몸과 부리로 밀어 제 컵에 넣습니다.",
          en: "Push falling marbles into your own cup with your body and beak.",
        },
        image: {
          src: "/resources/apps/ddengkun-world/features/toybox.webp",
          width: 1920,
          height: 1080,
          alt: {
            ko: "햇빛이 드는 장난감 방. 종이 모자를 쓴 펭귄이 둥근 깔개 위에 서 있고, 뒤로 무지개색 도미노와 블록 성, 곰 인형이 보인다.",
            en: "A sunlit toy room. A penguin in a paper hat stands on a round rug, with rainbow dominoes, a block castle and a teddy bear behind.",
          },
        },
      },
    ],
    more: [
      {
        title: { ko: "아홉 맵", en: "Nine maps" },
        body: {
          ko: "섬 밖에는 유적지, 농장, 놀이공원을 비롯해 여덟 곳이 더 있습니다.",
          en: "Past the island are ruins, a farm, an amusement park and five more.",
        },
      },
      {
        title: { ko: "비밀", en: "Secrets" },
        body: {
          ko: "맵마다 열 가지가 숨어 있고, 일곱을 찾으면 다른 맵으로 가는 문이 열립니다.",
          en: "Each map hides ten. Find seven and the gate to the other maps opens.",
        },
      },
      {
        title: { ko: "모자", en: "Hats" },
        body: {
          ko: "경기에서 이기면 얻고, 같은 브라우저로 다시 오면 그대로 있습니다.",
          en: "Win games to earn them. They are still there when you return in the same browser.",
        },
      },
      {
        title: { ko: "사진기", en: "Camera" },
        body: {
          ko: "누르고 앞으로 뛰어가면 함께 찍힙니다. 사진은 내려받을 수 있고, 어디에도 올리지 않습니다.",
          en: "Press it, then run in front before it clicks. You can download the photo, and it’s never uploaded anywhere.",
        },
      },
    ],
    requirements: [
      {
        label: { ko: "인원", en: "Players" },
        value: {
          ko: "혼자, 또는 친구와 네 명까지",
          en: "One, or up to four with friends",
        },
      },
      {
        label: { ko: "기기", en: "Device" },
        value: {
          ko: "컴퓨터, 태블릿, 휴대폰",
          en: "Computer, tablet or phone",
        },
      },
      {
        label: { ko: "조작", en: "Controls" },
        value: {
          ko: "키보드와 마우스, 터치",
          en: "Keyboard and mouse, or touch",
        },
      },
    ],
  },
];

/** 홈에서는 앱과 게임을 나누어 놓는다 */
export const tools = apps.filter((app) => !app.game);
export const games = apps.filter((app) => app.game);

export function getApp(slug: string): AppInfo | undefined {
  return apps.find((app) => app.slug === slug);
}

/** 보고 있는 언어의 화면. 영어 화면을 따로 찍지 않았으면 두 언어가 같은 것을 쓴다 */
export const localImage = (
  { en, ...image }: AppImage,
  lang: Lang,
): Omit<AppImage, "en"> =>
  lang === "en" && en ? { ...image, src: en } : image;

/** 홈에 놓을 화면 */
export function homeImage(app: AppInfo, lang: Lang) {
  const { image } =
    app.features.find(({ id }) => id === app.home) ?? app.features[0];
  return localImage(image, lang);
}

export const appPath = (slug: string) => `/apps/${slug}`;
export const downloadPath = (slug: string) => `/apps/${slug}/download`;
export const playPath = (slug: string) => `/apps/${slug}/play`;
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
