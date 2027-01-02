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
    src: `/resources/apps/sorifold/help/${name}-ko-2.webp`,
    en: `/resources/apps/sorifold/help/${name}-en-2.webp`,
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
                ko: "열린 창에서 Sorifold를 Applications 폴더로 드래그합니다.",
                en: "Drag Sorifold to the Applications folder.",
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
              en: `Get Sorifold from the [Microsoft Store](${downloadPath("sorifold", "windows")}).`,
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
          en: "Once connected, just describe the song you want.",
        },
      },
    ],
    parts: [
      {
        title: { ko: "사용할 AI 고르기", en: "Choose an AI" },
        body: [
          {
            text: {
              ko: "둘 중 하나만 있으면 됩니다.",
              en: "Either one works.",
            },
          },
          {
            list: [
              {
                ko: "**Claude Code**: [Claude 앱](https://claude.com/download)의 Code 탭에서 Local을 선택합니다. 홈 폴더(내 계정 이름으로 된 폴더) 안의 Sorifold 폴더를 선택하세요. 유료 요금제가 필요합니다.",
                en: "**Claude Code**: Open the Code tab in the [Claude app](https://claude.com/download) and choose Local. Select the Sorifold folder in your home folder. A paid plan is required.",
              },
              {
                ko: "**Codex**: [ChatGPT 앱](https://chatgpt.com/download/)에서 Codex를 선택합니다. 모든 ChatGPT 요금제에 포함되며, 사용량 한도는 요금제마다 다릅니다.",
                en: "**Codex**: Select Codex in the [ChatGPT app](https://chatgpt.com/download/). All ChatGPT plans include Codex. Usage limits vary by plan.",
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
                en: "On the welcome screen, click **Ask AI for a song**. If a song is open, click the plug icon at the top right.",
              },
              {
                ko: "**프롬프트 복사**를 누르고, Claude Code나 Codex에 붙여 넣습니다.",
                en: "Click **Copy prompt**, then paste and send it in Claude Code or Codex.",
              },
              {
                ko: "AI가 연결을 마치면 새 대화를 엽니다. Claude 앱에서는 Code 탭의 New session을 누릅니다.",
                en: "Once the AI is done, start a new chat. In the Claude app, click New session in the Code tab.",
              },
              {
                ko: "Sorifold에 **Claude Code 연결됨**이나 **Codex 연결됨**이 보이면 연결이 완료된 것입니다.",
                en: "You’re all set when the new chat is open and Sorifold shows **Claude Code connected** or **Codex connected**.",
              },
            ],
          },
          guideShot("connect", {
            ko: "첫 화면 오른쪽 아래의 시작 안내. AI 연결 단계에 프롬프트 복사 버튼이 있다.",
            en: "The Make a song with AI card at the bottom right of the welcome screen, showing Copy prompt under Connect AI",
          }),
          {
            text: {
              ko: "새 대화에서도 AI가 Sorifold를 인식하지 못하면 AI 앱을 완전히 종료한 뒤 다시 여세요.",
              en: "If the AI still can’t find Sorifold in the new chat, quit the AI app and reopen it.",
            },
          },
        ],
      },
      {
        title: { ko: "직접 연결하기", en: "Connect manually" },
        body: [
          {
            text: {
              ko: "AI가 명령을 실행하지 못하면 플러그 버튼을 누르고 **직접 연결하기**를 펼치세요.",
              en: "If your AI can’t run commands, click the plug icon, then **Connect manually**.",
            },
          },
          {
            list: [
              {
                ko: "**터미널**: **Claude Code (터미널)**이나 **Codex (터미널)**의 명령을 복사해 터미널에서 실행합니다. 새 대화를 엽니다.",
                en: "**Terminal**: Copy the command under **Claude Code in Terminal** or **Codex in Terminal**. Run it in a terminal, then start a new chat.",
              },
              {
                ko: "**Claude 앱**: Settings > Developer > Edit Config를 눌러 표시된 파일을 열어 **Claude 데스크톱 설정**을 붙여 넣고 저장합니다. 기존 내용이 있으면 그대로 두고 맨 바깥쪽 중괄호 안에 mcpServers 부분만 추가합니다. 이미 mcpServers가 있으면 그 안에 sorifold 부분만 추가합니다. 앱을 완전히 종료한 뒤 다시 엽니다.",
                en: "**Claude app**: Go to Settings > Developer > Edit Config. If the file is empty, paste the contents of **Claude desktop settings**. Otherwise, keep what’s there and add only mcpServers inside the outermost braces. If mcpServers already exists, add only sorifold inside it. Save the file, then quit and reopen the app.",
              },
              {
                ko: "**ChatGPT 앱**: Settings > MCP servers > Add server에서 STDIO를 선택합니다. 이름은 sorifold, 명령은 프롬프트에서 따옴표 안의 경로만, 인자는 mcp로 입력합니다. 저장한 뒤 Restart를 누릅니다.",
                en: "**ChatGPT app**: Go to Settings > MCP servers > Add server and choose STDIO. Use sorifold as the name. For the command, copy the path from the prompt without the quotes. Enter mcp as the argument. Save, then click Restart.",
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
          ko: "AI 앱에서 새 대화를 열고 아래 예문 하나를 복사해 붙여 넣으세요. 직접 쓸 때는 Sorifold로 만들어 달라고 요청하고 원하는 분위기와 용도, 길이도 적으세요. Sorifold를 열어 두면 곡이 만들어지는 과정을 볼 수 있습니다.",
          en: "Start a new chat with your AI and send one of these prompts. Or write your own. Mention Sorifold, the mood, what the song is for, and how long it should be. Keep Sorifold open to watch the song take shape.",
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
                ko: "Sorifold로 운동 쇼츠에 깔 빠르고 신나는 음악을 만들어 줘.",
                en: "Use Sorifold to make a fast, upbeat track for a workout Short.",
              },
            ],
          },
          {
            text: {
              ko: "쇼츠용 음악도 3분 안팎의 곡으로 완성됩니다. 짧게 쓰려면 [한 부분만 내보내세요](#export).",
              en: "Even for a Short, you’ll get a full song about three minutes long. For a shorter clip, [export just that part](#export).",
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
                ko: "Sorifold로 게임 속 마을에 어울리는 잔잔한 음악을 만들어 줘. 끊김 없이 반복되게 해 줘.",
                en: "Use Sorifold to make calm music that loops seamlessly in a game’s town.",
              },
              {
                ko: "Sorifold로 보스전에 쓸 긴장감 넘치는 음악을 만들어 줘. 끊김 없이 반복되게 해 줘.",
                en: "Use Sorifold to make tense music that loops seamlessly during a boss fight.",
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
                ko: "Sorifold로 여행 브이로그에 깔 산뜻한 어쿠스틱 기타 곡을 3분짜리로 만들어 줘.",
                en: "Use Sorifold to make a breezy three-minute acoustic guitar track for a travel vlog.",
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
    title: { ko: "듣고 고치기", en: "Listen and edit" },
    body: [
      {
        text: {
          ko: "재생해 보고, 바꾸고 싶은 마디와 악기를 AI에게 말하세요. AI는 소리를 듣지 못하니 어떻게 들리는지도 알려 주세요.",
          en: "Play the song, then tell the AI what to change and where. The AI can’t hear the song, so describe what you hear.",
        },
      },
      {
        copy: [
          {
            ko: "9번째 마디부터 드럼을 더 세게 해 줘.",
            en: "Make the drums hit harder starting at bar 9.",
          },
          {
            ko: "멜로디를 더 잔잔하게 바꿔 줘.",
            en: "Make the melody calmer.",
          },
        ],
      },
      {
        text: {
          ko: "재생 버튼 옆에 현재 몇 번째 마디인지 표시됩니다. 9.1은 9번째 마디의 첫 박입니다.",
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
              ko: "왼쪽 위의 **되돌리기**를 누르면 AI가 수정한 내용도 한 단계씩 되돌릴 수 있습니다. 여러 단계를 한 번에 되돌리려면 **작업 기록** 화면에서 원하는 단계를 고르고 **여기로 되돌리기**를 누르세요.",
              en: "Click **Undo** at the top left to undo one change at a time, including AI edits. To go back several steps, select a step in **Unfold** and click **Go back to here**.",
            },
          },
        ],
      },
      {
        title: { ko: "취향 알려 주기", en: "Teach the AI what you like" },
        body: [
          {
            text: {
              ko: "AI는 곡에 대한 의견을 **내 취향**에 기록하고 다음 곡부터 반영합니다. 오른쪽 위의 학사모 버튼을 누르면 직접 추가하거나 지울 수 있습니다.",
              en: "The AI saves your feedback in **What the AI learned** and uses it in future songs. Click the graduation cap icon at the top right to add or delete notes.",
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
          ko: "오른쪽 위의 버튼이나 숫자 키 1~5를 눌러 화면을 전환합니다.",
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
              ko: "곡 전체를 보면서 클립을 옮기거나 길이를 늘립니다.",
              en: "See the whole song and move or stretch its clips.",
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
              en: "Adjust each track’s volume and pan.",
            },
          },
          sorifoldShot("mix"),
        ],
      },
      {
        title: { ko: "작업 기록", en: "Unfold" },
        body: [
          {
            text: {
              ko: "작업 기록을 확인하고 원하는 단계로 돌아갑니다.",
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
          en: "Click **Make it yourself** on the welcome screen, or click the song name at the top left to start a new song.",
        },
      },
      {
        steps: [
          {
            ko: "**코드**: 위쪽 코드 줄에서 빈 마디를 누르고 마음에 드는 코드 진행 옆의 **+**를 누릅니다.",
            en: "**Chords**: Click an empty bar in the chord lane, then click **+** on a progression you like.",
          },
          {
            ko: "**반주**: 왼쪽 위의 **반주**를 눌러 들어 보고 마음에 드는 반주의 **+**를 누릅니다.",
            en: "**Backing**: Click **Backing** at the top left, listen, then click **+**.",
          },
          {
            ko: "**멜로디**: 왼쪽 위의 **+**를 눌러 멜로디를 연주할 악기를 추가하고 **노트** 화면의 빈 곳을 더블 클릭합니다. 곡의 키에 맞지 않는 음은 빨간 테두리로 표시됩니다.",
            en: "**Melody**: Click **+** at the top left to add an instrument for the melody, then double-click an empty spot in **Notes**. Notes outside the key have a red outline.",
          },
        ],
      },
      guideShot("make", {
        ko: "새 곡의 구성 화면. 시작 안내에서 코드 줄을 테두리로 강조하고 있다.",
        en: "A new song in Arrange, with the Make a song yourself card highlighting the chord lane",
      }),
      {
        text: {
          ko: "코드를 누르면 다른 코드로 바꿀 수 있습니다. 기존 반주는 자동으로 바뀌지 않으니 다시 넣으세요.",
          en: "Click a chord to replace it. Existing backing won’t update, so add it again.",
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
          en: "Click **Export** at the top right and choose a format.",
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
              ko: "OGG나 WAV를 선택하고 **이음매 없는 루프**를 켜세요. MP3는 반복할 때 곡 끝에서 잠깐 끊깁니다.",
              en: "Pick OGG or WAV and turn on **Seamless loop**. MP3 leaves a gap at the end.",
            },
          },
        ],
      },
      {
        title: { ko: "한 부분만 쓸 때", en: "Export part of a song" },
        body: [
          { text: { ko: "AI에게 부탁하세요.", en: "Ask your AI." } },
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
        title: { ko: "저장 위치", en: "Where files go" },
        body: [
          {
            text: {
              ko: "홈 폴더의 Sorifold > 곡 이름 > exports에 저장됩니다. 저장 위치를 바꾸려면 **내보내기** 대신 **다른 폴더로**를 누르세요. 내보낸 뒤 **폴더에서 보기**를 누르면 저장 폴더가 열립니다.",
              en: "Look in your home folder under Sorifold > song name > exports. To save elsewhere, click **Choose folder** instead of **Export**. After exporting, click **Show in Finder** (**Show in File Explorer** on Windows) to open the folder.",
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
        title: { ko: "AI가 꼭 있어야 하나요?", en: "Do I need AI?" },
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
              ko: "Google Antigravity나 VS Code의 GitHub Copilot처럼 로컬 MCP 서버를 지원하는 AI라면 연결할 수 있습니다. 서버 이름과 명령은 프롬프트에 있고, 명령 끝의 mcp가 인자입니다.",
              en: "Yes. Google Antigravity and GitHub Copilot in VS Code are examples. Your AI must support local MCP servers. Use the name and command in the prompt. The final mcp is the argument.",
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
              ko: "곡을 수정할 때마다 홈 폴더 안의 Sorifold 폴더에 저장됩니다. 앱을 지워도 곡은 남습니다.",
              en: "Sorifold saves every change to the Sorifold folder in your home folder. Your songs stay there even if you uninstall the app.",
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
              ko: "네. AI를 사용하거나 앱을 업데이트할 때만 인터넷이 필요합니다.",
              en: "Yes. You only need internet access for AI and updates.",
            },
          },
        ],
      },
      {
        title: { ko: "업데이트는 어떻게 하나요?", en: "How do I update?" },
        body: [
          {
            text: {
              ko: "Mac에서는 오른쪽 위에 **새 버전** 버튼이 나타나면 누르세요. Windows에서는 Microsoft Store에서 업데이트합니다.",
              en: "On Mac, click **Update** at the top right when a new version is available. On Windows, the Microsoft Store updates Sorifold.",
            },
          },
        ],
      },
    ],
  },
];

/** 도움말이 있는 앱. 없는 앱의 주소는 404 다 */
export const helps: Record<string, HelpSection[]> = { sorifold };
