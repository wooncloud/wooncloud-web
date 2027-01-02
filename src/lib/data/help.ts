import { downloadPath, getApp, type AppImage } from "@/lib/data/apps";
import type { Localized } from "@/lib/i18n";

/**
 * 앱마다의 도움말(/apps/<slug>/help). 여기에 앱 하나를 더하면 도움말 페이지와 sitemap,
 * 앱 페이지와 문의에서 도움말로 가는 길이 함께 생긴다.
 * 단추와 창의 이름은 앱에 적힌 그대로 **굵게** 적는다. 링크는 [글](주소)로 적고,
 * 주소는 이 페이지의 자리(#export), 다운로드, 바깥 사이트 가운데 하나다
 */
export type HelpBlock =
  | { text: Localized }
  | { list: Localized[] }
  /** 차례가 있는 일 */
  | { steps: Localized[] }
  /** AI 에 그대로 붙여 넣는 글. 줄마다 복사 단추가 달린다 */
  | { copy: Localized[] }
  | { image: AppImage };

export interface HelpPart {
  title: Localized;
  body: HelpBlock[];
}

export interface HelpSection extends HelpPart {
  /** 차례에서 건너뛰는 자리(#connect). 앱도 이 주소를 열 수 있으므로 바꾸지 않는다 */
  id: string;
  parts?: HelpPart[];
}

/** 글을 자르면 [앞의 글, 링크의 글, 주소, 뒤의 글, …] 이 된다 */
export const LINK = /\[([^\]]+)\]\(([^)]+)\)/;

const same = (text: string): Localized => ({ ko: text, en: text });

/** 앱 페이지의 화면을 그대로 쓴다 */
const sorifoldShot = (id: string) => ({
  image: getApp("sorifold")!.features.find((feature) => feature.id === id)!
    .image,
});

/** 시작 안내의 그림. Sorifold 저장소의 `scripts/shots.mjs help` 로 찍는다 */
const guideShot = (name: string, alt: Localized) => ({
  image: {
    src: `/resources/apps/sorifold/help/${name}-ko.webp`,
    en: `/resources/apps/sorifold/help/${name}-en.webp`,
    width: 2176,
    height: 1360,
    alt,
  },
});

const sorifold: HelpSection[] = [
  {
    id: "install",
    title: { ko: "설치하기", en: "Install" },
    body: [],
    parts: [
      {
        title: same("Mac"),
        body: [
          {
            steps: [
              {
                ko: `[Sorifold를 다운로드](${downloadPath("sorifold", "mac")})하고 파일을 엽니다.`,
                en: `[Download Sorifold](${downloadPath("sorifold", "mac")}) and open the file.`,
              },
              {
                ko: "나온 창에서 Sorifold를 Applications로 드래그합니다.",
                en: "In the window that opens, drag Sorifold onto Applications.",
              },
              {
                ko: "응용 프로그램 폴더에서 Sorifold를 엽니다.",
                en: "Open Sorifold from your Applications folder.",
              },
            ],
          },
        ],
      },
      {
        title: same("Windows"),
        body: [
          {
            text: {
              ko: `[Microsoft Store](${downloadPath("sorifold", "windows")})에서 설치합니다.`,
              en: `Install it from the [Microsoft Store](${downloadPath("sorifold", "windows")}).`,
            },
          },
        ],
      },
    ],
  },
  {
    id: "connect",
    title: { ko: "AI 연결하기", en: "Connect AI" },
    body: [
      {
        text: {
          ko: "연결해 두면 AI에게 말로 곡을 부탁할 수 있습니다.",
          en: "Once connected, you can ask an AI for a song in your own words.",
        },
      },
    ],
    parts: [
      {
        title: { ko: "필요한 AI", en: "Which AI you need" },
        body: [
          {
            text: {
              ko: "둘 중 하나가 있으면 됩니다.",
              en: "Either one works.",
            },
          },
          {
            list: [
              {
                ko: "**Claude Code**: [Claude 앱](https://claude.com/download)의 Code 탭을 열고 Local을 고릅니다. 폴더는 홈 폴더(내 계정 이름으로 된 폴더)의 Sorifold를 고르세요. 유료 요금제가 필요합니다.",
                en: "**Claude Code**: open the Code tab in the [Claude app](https://claude.com/download) and choose Local. For the folder, pick Sorifold in your home folder. You need a paid plan.",
              },
              {
                ko: "**Codex**: [ChatGPT 앱](https://chatgpt.com/download/)에서 Codex를 고릅니다. 모든 ChatGPT 요금제에 들어 있고, 쓸 수 있는 양은 요금제마다 다릅니다.",
                en: "**Codex**: choose Codex in the [ChatGPT app](https://chatgpt.com/download/). Every ChatGPT plan includes it, with limits that depend on the plan.",
              },
            ],
          },
        ],
      },
      {
        title: { ko: "프롬프트로 연결하기", en: "Connect with a prompt" },
        body: [
          {
            steps: [
              {
                ko: "Sorifold의 첫 화면에서 **AI에게 부탁하기**를 누릅니다. 이미 곡이 있으면 오른쪽 위의 플러그 버튼을 누릅니다.",
                en: "On Sorifold’s first screen, press **Ask AI for a song**. If you already have a song, press the plug button at the top right.",
              },
              {
                ko: "**프롬프트 복사**를 누르고, Claude Code나 Codex에 붙여 넣습니다.",
                en: "Press **Copy prompt** and paste it into Claude Code or Codex.",
              },
              {
                ko: "AI가 연결을 마치면 새 대화를 엽니다. Claude 앱에서는 Code 탭의 New session을 누릅니다.",
                en: "When the AI has finished connecting, start a new chat. In the Claude app, press New session in the Code tab.",
              },
              {
                ko: "새 대화를 연 뒤 Sorifold에 **Claude Code 연결됨**이나 **Codex 연결됨**이 보이면 끝입니다.",
                en: "Once the new chat is open and Sorifold shows **Claude Code connected** or **Codex connected**, you’re done.",
              },
            ],
          },
          guideShot("connect", {
            ko: "첫 화면 오른쪽 아래에 뜬 시작 안내. AI 연결 단계에 프롬프트 복사 버튼이 있다",
            en: "The getting started card at the bottom right of the first screen, with a Copy prompt button in the Connect AI step",
          }),
          {
            text: {
              ko: "새 대화에서도 AI가 Sorifold를 모르면 AI 앱을 완전히 껐다가 다시 켜세요.",
              en: "If the new chat still doesn’t know about Sorifold, quit the AI app completely and open it again.",
            },
          },
        ],
      },
      {
        title: { ko: "직접 연결하기", en: "Connect it yourself" },
        body: [
          {
            text: {
              ko: "AI가 명령을 실행하지 못하면 플러그 버튼을 누르고 **직접 연결하기**를 펼치세요.",
              en: "If your AI can’t run commands, press the plug button and open **Connect it yourself**.",
            },
          },
          {
            list: [
              {
                ko: "**터미널**: **Claude Code (터미널)**이나 **Codex (터미널)**에 적힌 명령을 복사해 실행합니다. 그다음 새 대화를 엽니다.",
                en: "**Terminal**: copy the command under **Claude Code, in a terminal** or **Codex, in a terminal** and run it. Then start a new chat.",
              },
              {
                ko: "**Claude 앱**: Settings > Developer > Edit Config를 눌러 나온 파일에 **Claude 데스크톱 설정**을 붙여 넣고 저장합니다. 이미 적힌 것이 있으면 지우지 말고, 맨 바깥 중괄호 안에 mcpServers 부분만 더합니다. mcpServers도 이미 있으면 그 안에 sorifold 부분만 더합니다. 그다음 앱을 완전히 껐다가 다시 켭니다.",
                en: "**Claude app**: go to Settings > Developer > Edit Config, paste **Claude desktop settings** into the file and save it. If the file already has something in it, keep it and add only the mcpServers part inside the outermost braces. If mcpServers is already there too, add only the sorifold part inside it. Then quit the app completely and open it again.",
              },
              {
                ko: "**ChatGPT 앱**: Settings > MCP servers > Add server에서 STDIO를 고릅니다. 이름에는 sorifold, 명령에는 프롬프트의 따옴표 안에 있는 경로만, 인자에는 mcp를 넣고 저장합니다. 그다음 Restart를 누릅니다.",
                en: "**ChatGPT app**: go to Settings > MCP servers > Add server and choose STDIO. Enter sorifold as the name, only the path inside the quotes in the prompt as the command, and mcp as the argument. Save, then press Restart.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "ask",
    title: { ko: "첫 곡 부탁하기", en: "Ask for a song" },
    body: [
      {
        text: {
          ko: "AI에서 새 대화를 열고, 아래에서 하나를 복사해 붙여 넣으세요. 직접 쓸 때는 Sorifold로 만들어 달라고 하고, 원하는 느낌, 쓸 곳, 길이도 함께 적으세요. Sorifold를 열어 두면 곡이 만들어지는 모습이 보입니다.",
          en: "Start a new chat with your AI, then copy one of these and paste it in. Or write your own: mention Sorifold, the mood, where you’ll use it and how long it should be. Keep Sorifold open to watch the song take shape.",
        },
      },
    ],
    parts: [
      {
        title: { ko: "쇼츠", en: "Shorts" },
        body: [
          {
            copy: [
              {
                ko: "Sorifold로 쇼츠에 깔 밝은 시티팝을 만들어 줘.",
                en: "Use Sorifold to make a bright city pop track for a Short.",
              },
              {
                ko: "Sorifold로 운동 영상 쇼츠에 깔 빠르고 신나는 음악을 만들어 줘.",
                en: "Use Sorifold to make a fast, upbeat track for a workout Short.",
              },
            ],
          },
          {
            text: {
              ko: "쇼츠에 쓸 곡도 3분 안팎의 완성된 곡으로 만들어집니다. 짧게 쓸 때는 [한 부분만 내보내세요](#export).",
              en: "Even for a Short, you get a full song of about three minutes. To use a short piece, [export just that part](#export).",
            },
          },
        ],
      },
      {
        title: { ko: "게임", en: "Games" },
        body: [
          {
            copy: [
              {
                ko: "Sorifold로 게임 마을에 깔 잔잔한 음악을 끊김 없이 반복되게 만들어 줘.",
                en: "Use Sorifold to make calm town music for a game, with a seamless loop.",
              },
              {
                ko: "Sorifold로 보스전에 쓸 긴장감 넘치는 음악을 끊김 없이 반복되게 만들어 줘.",
                en: "Use Sorifold to make tense boss fight music for a game, with a seamless loop.",
              },
            ],
          },
        ],
      },
      {
        title: { ko: "영상", en: "Videos" },
        body: [
          {
            copy: [
              {
                ko: "Sorifold로 여행 브이로그에 깔 산뜻한 어쿠스틱 기타 곡을 3분 길이로 만들어 줘.",
                en: "Use Sorifold to make a breezy acoustic guitar track for a travel vlog, about three minutes long.",
              },
            ],
          },
        ],
      },
      {
        title: { ko: "잔잔한 곡", en: "Something calm" },
        body: [
          {
            copy: [
              {
                ko: "Sorifold로 밤에 듣기 좋은 느린 피아노 곡을 만들어 줘.",
                en: "Use Sorifold to make a slow piano piece for late at night.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "change",
    title: { ko: "듣고 고치기", en: "Listen and change it" },
    body: [
      {
        text: {
          ko: "재생해 보고, 바꾸고 싶은 마디와 악기를 AI에게 말하세요. AI는 소리를 듣지 못하니 어떻게 들리는지도 알려 주세요.",
          en: "Play it, then tell the AI which bar and instrument to change. The AI can’t hear, so describe how it sounds to you.",
        },
      },
      {
        copy: [
          {
            ko: "9마디부터 드럼을 더 세게 해 줘.",
            en: "Make the drums harder from bar 9.",
          },
          {
            ko: "멜로디를 더 잔잔하게 바꿔 줘.",
            en: "Make the melody calmer.",
          },
        ],
      },
      {
        text: {
          ko: "지금 몇 마디인지는 재생 버튼 옆에 나옵니다. 9.1은 9마디 첫 박입니다.",
          en: "The current bar is shown next to the play button. 9.1 means bar 9, beat 1.",
        },
      },
    ],
    parts: [
      {
        title: { ko: "되돌리기", en: "Go back" },
        body: [
          {
            text: {
              ko: "왼쪽 위의 **되돌리기**를 누르면 AI가 고친 것도 한 단계씩 되돌립니다. 한 번에 여러 단계를 되돌리려면 **펼침** 화면에서 단계를 고르고 **여기로 되돌리기**를 누르세요.",
              en: "Press **Undo** at the top left to go back one step at a time, including the AI’s changes. To jump back several steps, pick one in the **Unfold** view and press **Go back to here**.",
            },
          },
        ],
      },
      {
        title: { ko: "취향 알려 주기", en: "Share your taste" },
        body: [
          {
            text: {
              ko: "곡을 듣고 한 말은 AI가 **배운 것**에 적어 두고 다음 곡부터 지킵니다. 오른쪽 위의 학사모 버튼을 누르면 직접 적거나 지울 수 있습니다.",
              en: "When you say what you think of a song, the AI saves it in **What AI learned** and follows it in your next songs. Press the graduation cap at the top right to add or delete notes yourself.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "screens",
    title: { ko: "화면 둘러보기", en: "Take a tour" },
    body: [
      {
        text: {
          ko: "화면은 오른쪽 위의 버튼이나 숫자 키 1~5로 바꿉니다.",
          en: "Switch views with the buttons at the top right or the number keys 1 to 5.",
        },
      },
    ],
    parts: [
      {
        title: { ko: "구성", en: "Arrange" },
        body: [
          {
            text: {
              ko: "곡 전체를 보고, 클립을 옮기거나 늘립니다.",
              en: "See the whole song, and move or stretch its clips.",
            },
          },
          sorifoldShot("arrange"),
        ],
      },
      {
        title: { ko: "노트", en: "Notes" },
        body: [
          {
            text: {
              ko: "멜로디와 드럼을 한 음씩 고칩니다.",
              en: "Edit melodies and drums note by note.",
            },
          },
          sorifoldShot("notes"),
        ],
      },
      {
        title: { ko: "소리", en: "Sound" },
        body: [
          {
            text: {
              ko: "악기의 소리를 바꿉니다.",
              en: "Change how an instrument sounds.",
            },
          },
          sorifoldShot("sound"),
        ],
      },
      {
        title: { ko: "믹스", en: "Mix" },
        body: [
          {
            text: {
              ko: "트랙마다 음량과 좌우 위치를 맞춥니다.",
              en: "Set the volume and pan of each track.",
            },
          },
          sorifoldShot("mix"),
        ],
      },
      {
        title: { ko: "펼침", en: "Unfold" },
        body: [
          {
            text: {
              ko: "곡을 만든 과정을 보고, 원하는 단계로 되돌립니다.",
              en: "See how the song was made and go back to any step.",
            },
          },
          sorifoldShot("history"),
        ],
      },
    ],
  },
  {
    id: "make",
    title: { ko: "직접 만들기", en: "Make it yourself" },
    body: [
      {
        text: {
          ko: "첫 화면의 **직접 만들기**를 누르거나, 왼쪽 위의 곡 이름을 눌러 새 곡을 만드세요.",
          en: "Press **Make it yourself** on the first screen, or click the song name at the top left to create a new song.",
        },
      },
      {
        steps: [
          {
            ko: "**코드**: 위쪽 코드 줄의 빈 마디를 누르고, 마음에 드는 진행의 **+**를 누릅니다.",
            en: "**Chords**: click an empty bar in the chord lane, then press **+** on a progression you like.",
          },
          {
            ko: "**반주**: 왼쪽 위의 **반주**를 누르고, 들어 본 뒤 **+**를 누릅니다.",
            en: "**Backing**: press **Backing** at the top left, listen, then press **+**.",
          },
          {
            ko: "**멜로디**: 왼쪽 위의 **+**로 멜로디 악기를 추가하고, **노트** 화면의 빈 곳을 더블 클릭합니다. 키에 맞지 않는 음은 테두리가 붉게 나옵니다.",
            en: "**Melody**: press **+** at the top left to add a melody instrument, then double-click an empty spot in **Notes**. Notes outside the key get a red outline.",
          },
        ],
      },
      guideShot("make", {
        ko: "새 곡의 구성 화면. 시작 안내가 짚은 코드 줄에 테두리가 있다",
        en: "The Arrange view of a new song, with the chord lane outlined by the getting started card",
      }),
      {
        text: {
          ko: "넣은 코드를 누르면 다른 코드로 바꿀 수 있습니다. 이미 넣은 반주는 바뀌지 않으니 다시 넣으세요.",
          en: "Click a chord to swap it for another one. Backing you’ve already added doesn’t change, so add it again.",
        },
      },
    ],
  },
  {
    id: "export",
    title: { ko: "내보내기", en: "Export" },
    body: [
      {
        text: {
          ko: "오른쪽 위의 **내보내기** 버튼을 누르고 형식을 고릅니다.",
          en: "Press the **Export** button at the top right and pick a format.",
        },
      },
      sorifoldShot("export"),
    ],
    parts: [
      {
        title: { ko: "영상에 쓸 때", en: "For a video" },
        body: [
          { text: { ko: "MP3 파일을 쓰면 됩니다.", en: "Use the MP3 file." } },
        ],
      },
      {
        title: { ko: "게임에서 반복할 때", en: "For a game loop" },
        body: [
          {
            text: {
              ko: "OGG나 WAV를 고르고 **이음매 없는 루프**를 켜세요. MP3는 끝에 빈틈이 생깁니다.",
              en: "Pick OGG or WAV and turn on **Seamless loop**. MP3 leaves a gap at the end.",
            },
          },
        ],
      },
      {
        title: { ko: "한 부분만 쓸 때", en: "For just one part" },
        body: [
          { text: { ko: "AI에게 부탁하세요.", en: "Ask the AI." } },
          {
            copy: [
              {
                ko: "후렴부터 30초만 MP3로 내보내 줘.",
                en: "Export 30 seconds from the chorus as an MP3.",
              },
            ],
          },
        ],
      },
      {
        title: { ko: "파일이 저장되는 곳", en: "Where files go" },
        body: [
          {
            text: {
              ko: "홈 폴더의 Sorifold > 곡 이름 > exports에 저장됩니다. 다른 곳에 저장하려면 **내보내기** 대신 **다른 폴더로**를 누르세요. 끝나면 **폴더에서 보기**를 눌러 바로 여세요.",
              en: "In your home folder, under Sorifold > song name > exports. To save somewhere else, press **Choose folder** instead of **Export**. When it’s done, press **Show in Finder** (**Show in File Explorer** on Windows) to open it.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "faq",
    title: { ko: "자주 묻는 질문", en: "Common questions" },
    body: [],
    parts: [
      {
        title: { ko: "AI가 꼭 있어야 하나요?", en: "Do I need an AI?" },
        body: [
          {
            text: {
              ko: "아니요. [직접 만들고](#make) 내보낼 수 있습니다.",
              en: "No. You can [make a song yourself](#make) and export it.",
            },
          },
        ],
      },
      {
        title: {
          ko: "ChatGPT 웹이나 휴대폰에서도 되나요?",
          en: "Does it work with ChatGPT on the web or on my phone?",
        },
        body: [
          {
            text: {
              ko: "아니요. Sorifold가 설치된 컴퓨터에서 Claude Code나 Codex를 쓰세요.",
              en: "No. Use Claude Code or Codex on the computer where Sorifold is installed.",
            },
          },
        ],
      },
      {
        title: {
          ko: "다른 AI도 연결할 수 있나요?",
          en: "Can I connect another AI?",
        },
        body: [
          {
            text: {
              ko: "Google Antigravity나 VS Code의 GitHub Copilot처럼 컴퓨터에 있는 MCP 서버를 쓰는 AI면 됩니다. 연결할 이름과 명령은 프롬프트에 적혀 있고, 명령 끝의 mcp가 인자입니다.",
              en: "Yes, if it can use MCP servers on your computer, like Google Antigravity or GitHub Copilot in VS Code. The name and command are in the prompt, and the mcp at the end of the command is its argument.",
            },
          },
        ],
      },
      {
        title: {
          ko: "녹음한 목소리나 음악 파일을 넣을 수 있나요?",
          en: "Can I add my voice or an audio file?",
        },
        body: [
          {
            text: {
              ko: "아니요. Sorifold에 들어 있는 악기와 앱에서 만든 소리만 쓸 수 있습니다.",
              en: "No. Songs use only Sorifold’s instruments and sounds you shape in the app.",
            },
          },
        ],
      },
      {
        title: {
          ko: "만든 곡은 어디에 저장되나요?",
          en: "Where are my songs saved?",
        },
        body: [
          {
            text: {
              ko: "고칠 때마다 홈 폴더의 Sorifold에 저장됩니다. 앱을 지워도 곡은 남습니다.",
              en: "In the Sorifold folder in your home folder, every time you make a change. They stay there even if you remove the app.",
            },
          },
        ],
      },
      {
        title: {
          ko: "인터넷이 없어도 되나요?",
          en: "Does it work offline?",
        },
        body: [
          {
            text: {
              ko: "네. 인터넷은 AI와 업데이트에만 필요합니다.",
              en: "Yes. You only need the internet for the AI and for updates.",
            },
          },
        ],
      },
      {
        title: { ko: "업데이트는 어떻게 하나요?", en: "How do I update?" },
        body: [
          {
            text: {
              ko: "Mac에서는 새 버전이 나오면 오른쪽 위에 **새 버전** 버튼이 생깁니다. Windows에서는 Microsoft Store가 업데이트합니다.",
              en: "On a Mac, an **Update** button appears at the top right when there’s a new version. On Windows, the Microsoft Store updates it.",
            },
          },
        ],
      },
    ],
  },
];

/** 도움말이 있는 앱. 없는 앱의 주소는 404 다 */
export const helps: Record<string, HelpSection[]> = { sorifold };
