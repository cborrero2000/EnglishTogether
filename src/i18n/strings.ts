/**
 * UI strings for the app's own menus/navigation (NOT the English lesson
 * content, which stays in English on purpose since that's what's being
 * practiced). Korean translations are provided so a Korean-speaking parent
 * can navigate the app confidently before they're comfortable with English
 * menus. Spanish is in es.ts.
 */

import { ES, TOPICS_ES } from "./es";

export type Lang = "en" | "ko" | "es";

export const STRINGS = {
  appTitle: { en: "English Together", ko: "English Together (영어 함께)" },
  appSubtitle: {
    en: "Practice listening and speaking, one step at a time.",
    ko: "한 걸음씩 듣기와 말하기를 연습해요.",
  },
  settingsButton: { en: "⚙️ Settings", ko: "⚙️ 설정" },

  statLearned: { en: "learned", ko: "학습 완료" },
  statDueToday: { en: "due today", ko: "오늘 복습" },
  reviewNow: { en: "Review now ›", ko: "지금 복습하기 ›" },

  sectionStudy: { en: "STUDY", ko: "학습" },
  sectionPractice: { en: "PRACTICE", ko: "연습" },

  tileLearnTitle: { en: "Learn", ko: "배우기" },
  tileLearnDesc: {
    en: "Listen → Speak → Read → Build. The full sensory lesson.",
    ko: "듣기 → 말하기 → 읽기 → 만들기. 모든 감각을 사용한 학습.",
  },
  tileRecallTitle: { en: "Recall", ko: "기억하기" },
  tileRecallDesc: {
    en: "Test your memory. Reconstruct phrases from their meaning.",
    ko: "기억력 테스트. 의미를 보고 문장을 다시 만들어요.",
  },
  tileReviewTitle: { en: "Daily Review", ko: "매일 복습" },
  tileReviewDesc: {
    en: "Keep phrases fresh. A short review of what you have learned.",
    ko: "배운 내용을 잊지 않도록 짧게 복습해요.",
  },
  tileProgressTitle: { en: "My Progress", ko: "나의 진도" },
  tileProgressDesc: {
    en: "See how much you've learned and your practice streak.",
    ko: "지금까지의 학습량과 연속 학습일을 확인해요.",
  },

  tileListeningTitle: { en: "Listen & Choose", ko: "듣고 고르기" },
  tileListeningDesc: {
    en: "Hear a sentence, pick the one you heard.",
    ko: "문장을 듣고 들은 것을 고르세요.",
  },
  tileSpeakingTitle: { en: "Say It", ko: "말해보기" },
  tileSpeakingDesc: {
    en: "Read it out loud and check your speaking.",
    ko: "큰 소리로 읽고 발음을 확인해요.",
  },
  tileDialogTitle: { en: "Dialog & Question", ko: "대화와 질문" },
  tileDialogDesc: {
    en: "Hear a short talk, then answer a question.",
    ko: "짧은 대화를 듣고 질문에 답해요.",
  },
  tileTalkbackTitle: { en: "Talk Back", ko: "대화하기" },
  tileTalkbackDesc: {
    en: "Have a real conversation. Answer out loud.",
    ko: "실제처럼 대화해요. 소리내어 답하세요.",
  },
  tileScenesTitle: { en: "Watch & Decide", ko: "보고 선택하기" },
  tileScenesDesc: {
    en: "Watch a scene, choose the best reply.",
    ko: "장면을 보고 가장 좋은 대답을 고르세요.",
  },

  settingsScreenTitle: { en: "Settings", ko: "설정" },
  settingsVoiceSection: { en: "Voice", ko: "음성" },
  settingsLanguageTitle: { en: "App Language", ko: "앱 언어" },
  settingsLanguageDesc: {
    en: "Choose the language for menus, instructions and meanings. Lessons stay in English.",
    ko: "메뉴, 안내문, 뜻에 사용할 언어를 선택하세요. 학습 내용은 영어로 유지됩니다.",
  },
  languageEnglish: { en: "English", ko: "English (영어)" },
  languageKorean: { en: "Korean (한국어)", ko: "한국어" },

  settingsLevelTitle: { en: "Difficulty Level", ko: "난이도" },
  settingsLevelDesc: {
    en: "Choose which sentences appear in practice sessions.",
    ko: "연습에 나올 문장의 난이도를 선택하세요.",
  },
  levelAll: { en: "All levels", ko: "전체" },
  levelBeginner: { en: "Beginner", ko: "초급" },
  levelIntermediate: { en: "Intermediate", ko: "중급" },

  settingsThemeTitle: { en: "Colors", ko: "화면 색상" },
  themeAuto: { en: "Same as device", ko: "기기 설정과 동일" },
  themeLight: { en: "Light", ko: "밝게" },
  themeDark: { en: "Dark", ko: "어둡게" },

  settingsTutorialTitle: { en: "Tutorial", ko: "사용법 안내" },
  settingsTutorialButton: { en: "Show app tour again", ko: "앱 사용법 다시 보기" },

  progressTitle: { en: "My Progress", ko: "나의 진도" },
  progressStreak: { en: "day streak", ko: "일 연속 학습" },
  progressLearned: { en: "phrases learned", ko: "학습한 문장" },
  progressAccuracy: { en: "overall accuracy", ko: "전체 정확도" },
  progressDue: { en: "due for review", ko: "복습 대기" },
  progressByTopic: { en: "By topic", ko: "주제별 진도" },
  progressEmpty: {
    en: "Start with Learn to begin tracking your progress.",
    ko: "‘배우기’를 시작하면 진도가 표시됩니다.",
  },
  progressNoStreak: {
    en: "Practice today to start a streak!",
    ko: "오늘 연습을 시작해 연속 기록을 만들어 보세요!",
  },

  onboardingSkip: { en: "Skip", ko: "건너뛰기" },
  onboardingNext: { en: "Next", ko: "다음" },
  onboardingGetStarted: { en: "Get started", ko: "시작하기" },
  onboardingTitle1: { en: "Welcome!", ko: "환영합니다!" },
  onboardingBody1: {
    en: "English Together helps you practice listening and speaking English, a little every day.",
    ko: "English Together는 매일 조금씩 영어 듣기와 말하기를 연습하도록 도와줍니다.",
  },
  onboardingTitle2: { en: "Five ways to practice", ko: "5가지 연습 방법" },
  onboardingBody2: {
    en: "Listen & Choose, Say It, Dialog & Question, Talk Back, and Watch & Decide — try them all from the Home screen.",
    ko: "듣고 고르기, 말해보기, 대화와 질문, 대화하기, 보고 선택하기 — 홈 화면에서 모두 시작할 수 있어요.",
  },
  onboardingTitle3: { en: "Choose your voice", ko: "음성 선택하기" },
  onboardingBody3: {
    en: "Tap ⚙️ Settings on the Home screen to pick the voice you like best, the app language, and the difficulty.",
    ko: "홈 화면의 ⚙️ 설정 버튼을 눌러 마음에 드는 음성, 앱 언어, 난이도를 선택하세요.",
  },
  onboardingTitle4: { en: "We'll remember your progress", ko: "진도가 자동으로 저장됩니다" },
  onboardingBody4: {
    en: "Recall and Daily Review bring back phrases at the right time, so they stick. Check My Progress any time.",
    ko: "‘기억하기’와 ‘매일 복습’이 적절한 때에 문장을 다시 보여줘서 오래 기억하게 도와줍니다. ‘나의 진도’에서 언제든 확인하세요.",
  },

  dialogListenFirst: {
    en: "Listen first. The words appear after you answer.",
    ko: "먼저 들어 보세요. 답을 고르면 대화 내용이 나타나요.",
  },
  dialogShowText: { en: "Show the words", ko: "대화 내용 보기" },

  /* ---- shared by the activity screens ---- */
  menu: { en: "Menu", ko: "메뉴" },
  backToMenu: { en: "Back to menu", ko: "메뉴로 돌아가기" },
  stepOf: { en: "Step {n} of {total}", ko: "{total}단계 중 {n}단계" },
  next: { en: "Next", ko: "다음" },
  skip: { en: "Skip", ko: "건너뛰기" },
  finish: { en: "Finish", ko: "끝내기" },
  seeResults: { en: "See results", ko: "결과 보기" },
  tryAgain: { en: "Try again", ko: "다시 해보기" },
  playAgain: { en: "Play again", ko: "다시 듣기" },
  slower: { en: "Slower", ko: "천천히" },
  hearIt: { en: "Hear it", ko: "들어보기" },
  playing: { en: "Playing…", ko: "재생 중…" },
  correct: { en: "✓ Correct!", ko: "✓ 정답이에요!" },
  notQuite: { en: "Not quite — the highlighted one is right.", ko: "아쉬워요 — 표시된 것이 정답이에요." },
  percentCorrect: { en: "{pct}% correct", ko: "정답률 {pct}%" },
  whatMeans: { en: "What does this mean?", ko: "무슨 뜻일까요?" },

  doneGreat: { en: "Wonderful work!", ko: "정말 잘했어요!" },
  doneGood: { en: "Good job — keep going!", ko: "잘했어요 — 계속해요!" },
  doneTry: { en: "Nice try. Practice makes perfect!", ko: "좋은 시도예요. 연습하면 더 좋아져요!" },
  scoreOf: { en: "Score: {n} out of {total}", ko: "{total}개 중 {n}개 정답" },
  newQuestions: { en: "New questions", ko: "새 문제 풀기" },
  sameQuestions: { en: "Try these again", ko: "같은 문제 다시 풀기" },

  /* ---- speaking ---- */
  tapAndSpeak: { en: "Tap and speak", ko: "누르고 말하기" },
  listeningStop: { en: "Listening… tap to stop", ko: "듣는 중… 누르면 멈춰요" },
  iHeard: { en: "I heard you say:", ko: "이렇게 들렸어요:" },
  speakGreat: { en: "✓ Great pronunciation!", ko: "✓ 발음이 훌륭해요!" },
  speakAlmost: { en: "Almost! Try once more.", ko: "거의 맞았어요! 한 번 더 해보세요." },
  speakRetry: { en: "Let's try again.", ko: "다시 해볼까요?" },
  focusWords: { en: "Focus on these words:", ko: "이 단어를 연습해 보세요:" },
  micNoSpeech: { en: "I didn't hear anything. Tap the button, then speak.", ko: "아무 소리도 들리지 않았어요. 버튼을 누른 뒤 말해 보세요." },
  micNotAllowed: {
    en: "The microphone is turned off for this app. Allow it in your device's settings, then try again.",
    ko: "이 앱의 마이크 사용이 꺼져 있어요. 기기 설정에서 허용한 뒤 다시 해보세요.",
  },
  micNetwork: { en: "Speech checking needs the internet. Check your connection and try again.", ko: "말하기 확인에는 인터넷이 필요해요. 연결을 확인하고 다시 해보세요." },
  micFailed: { en: "The microphone didn't work this time. Please try again.", ko: "이번에는 마이크가 작동하지 않았어요. 다시 해보세요." },
  micUnavailable: {
    en: "This device can't check your speaking. Tap “Hear it”, then say the sentence out loud and compare.",
    ko: "이 기기에서는 말하기를 확인할 수 없어요. ‘들어보기’를 누른 뒤 소리 내어 따라 말하며 비교해 보세요.",
  },

  /* ---- Learn ---- */
  stepListen: { en: "Listen", ko: "듣기" },
  stepSpeak: { en: "Speak", ko: "말하기" },
  stepRead: { en: "Read", ko: "읽기" },
  stepBuild: { en: "Build it", ko: "문장 만들기" },
  whichHeard: { en: "Which sentence did you hear?", ko: "어떤 문장을 들었나요?" },
  meaningLabel: { en: "Meaning:", ko: "뜻:" },
  lessonComplete: { en: "Lesson complete!", ko: "학습 완료!" },
  lessonCompleteBody: {
    en: "You practiced {n} phrases by listening, speaking, reading, and building. They are saved for your Daily Review.",
    ko: "{n}개의 문장을 듣고, 말하고, 읽고, 만들어 봤어요. ‘매일 복습’에 저장되었어요.",
  },
  learnMore: { en: "Learn more", ko: "더 배우기" },

  /* ---- word tiles ---- */
  arrangeHelp: { en: "Tap the words in the right order:", ko: "단어를 알맞은 순서로 누르세요:" },
  arrangeEmpty: { en: "Your sentence appears here…", ko: "여기에 문장이 나타나요…" },
  clear: { en: "Clear", ko: "지우기" },
  check: { en: "Check", ko: "확인" },
  arrangeCorrect: { en: "✓ Perfect — that's correct!", ko: "✓ 완벽해요 — 정답이에요!" },
  arrangeWrong: { en: "Not quite. The correct sentence is:", ko: "아쉬워요. 올바른 문장은:" },
  addWord: { en: "Add word: {word}", ko: "단어 넣기: {word}" },
  removeWord: { en: "Remove word: {word}", ko: "단어 빼기: {word}" },
  usedWord: { en: "{word}, already used", ko: "{word}, 이미 사용함" },

  /* ---- Recall ---- */
  recallQuestion: { en: "What is the English sentence?", ko: "영어 문장은 무엇일까요?" },
  recallHint: { en: "Hear a hint", ko: "힌트 듣기" },
  recallSayToo: { en: "Now say it out loud too:", ko: "이제 소리 내어 말해 보세요:" },
  recallGreat: { en: "Excellent memory!", ko: "기억력이 훌륭해요!" },
  recallKeepGoing: { en: "Keep practicing!", ko: "계속 연습해요!" },
  scheduleNote: {
    en: "Phrases you got right will come back later. Ones you missed will come back sooner.",
    ko: "맞힌 문장은 나중에, 틀린 문장은 곧 다시 나와요.",
  },
  recallAgain: { en: "Recall more", ko: "더 기억하기" },

  /* ---- Daily Review ---- */
  listenCarefully: { en: "Listen carefully…", ko: "잘 들어보세요…" },
  reviewRemember: { en: "I remember — what does it mean?", ko: "기억나요 — 무슨 뜻일까요?" },
  reviewRight: { en: "✓ You remembered!", ko: "✓ 기억했어요!" },
  reviewWrong: { en: "Not quite — you'll see this one again soon.", ko: "아쉬워요 — 곧 다시 나올 거예요." },
  reviewDone: { en: "Review finished!", ko: "복습을 마쳤어요!" },
  percentRemembered: { en: "{pct}% remembered", ko: "{pct}% 기억했어요" },
  reviewMore: { en: "Review {n} more", ko: "{n}개 더 복습하기" },
  startLearnFirst: { en: "Start with Learn first!", ko: "먼저 ‘배우기’를 시작하세요!" },
  startLearnFirstBody: {
    en: "Complete a Learn session and your phrases will appear here for daily review.",
    ko: "‘배우기’를 마치면 배운 문장이 여기에 나타나요.",
  },
  goToLearn: { en: "Go to Learn", ko: "배우기로 가기" },
  allCaughtUp: { en: "All caught up!", ko: "모두 복습했어요!" },
  allCaughtUpBody: {
    en: "Phrases learned: {n}. Nothing is due right now — check back tomorrow!",
    ko: "배운 문장: {n}개. 지금은 복습할 것이 없어요 — 내일 다시 오세요!",
  },

  /* ---- Listen & Choose / Say It ---- */
  listenPrompt: { en: "Listen carefully, then choose the sentence you heard.", ko: "잘 듣고, 들은 문장을 고르세요." },
  whichHeardShort: { en: "Which did you hear?", ko: "무엇을 들었나요?" },
  readOutLoud: { en: "Read this out loud:", ko: "소리 내어 읽어 보세요:" },

  /* ---- Dialog / Watch & Decide ---- */
  playConversation: { en: "Play the conversation", ko: "대화 듣기" },
  playScene: { en: "Play scene", ko: "장면 보기" },
  watchAgain: { en: "Watch again", ko: "다시 보기" },
  sceneHint: { en: "▶ Press play to watch the scene.", ko: "▶ 재생을 눌러 장면을 보세요." },
  sceneAnswer: { en: "Now answer the question below.", ko: "이제 아래 질문에 답하세요." },

  /* ---- Talk Back ---- */
  otherSays: { en: "The other person says:", ko: "상대방이 말해요:" },
  youCouldSay: { en: "You could say:", ko: "이렇게 말할 수 있어요:" },
  hearAgain: { en: "Hear it again", ko: "다시 듣기" },
  tapAndAnswer: { en: "Tap and answer", ko: "누르고 대답하기" },
  typeInstead: { en: "This device can't check your speaking. Type your reply to practice:", ko: "이 기기에서는 말하기를 확인할 수 없어요. 답을 입력해 연습하세요:" },
  typeAnswer: { en: "Type your answer…", ko: "답을 입력하세요…" },
  checkAnswer: { en: "Check my answer", ko: "답 확인하기" },
  youSaid: { en: "You said:", ko: "내가 한 말:" },
  movingOn: { en: "✓ Perfect — moving on!", ko: "✓ 완벽해요 — 다음으로!" },
  talkRetry: { en: "Try again. You can use the example above.", ko: "다시 해보세요. 위의 예문을 사용해도 돼요." },
  talkFinished: { en: "You finished “{title}”!", ko: "“{title}” 대화를 마쳤어요!" },
  talkFinishedBody: { en: "You had a whole conversation in English. Wonderful!", ko: "영어로 대화를 끝까지 했어요. 훌륭해요!" },
  nextConversation: { en: "Next conversation", ko: "다음 대화" },
  repeatThis: { en: "Repeat this one", ko: "이 대화 다시 하기" },

  /* ---- Settings: voice ---- */
  voiceHelp: { en: "Choose the voice you like best. Tap one to hear a sample.", ko: "가장 마음에 드는 음성을 고르세요. 누르면 들어볼 수 있어요." },
  voiceSample: { en: "Hear a sample", ko: "음성 들어보기" },
  voiceMoreTitle: { en: "💡 Want more natural voices?", ko: "💡 더 자연스러운 음성을 원하세요?" },
  voiceMoreWeb: { en: "Open in Microsoft Edge for free lifelike voices (Aria, Guy, Jenny).", ko: "Microsoft Edge에서 열면 자연스러운 음성(Aria, Guy, Jenny)을 무료로 쓸 수 있어요." },
  voiceMoreAndroid: { en: "In your phone's Settings, search for “Text-to-speech” to choose an engine and download English voices.", ko: "휴대폰 설정에서 ‘글자 읽어주기(TTS)’를 검색해 엔진을 고르고 영어 음성을 내려받으세요." },
  voiceMoreIos: { en: "Download an enhanced English voice in Settings → Accessibility → Spoken Content.", ko: "설정 → 손쉬운 사용 → 콘텐츠 말하기에서 고품질 영어 음성을 내려받으세요." },
  voiceRecommended: { en: "RECOMMENDED", ko: "추천" },
  voiceAutomatic: { en: "Automatic", ko: "자동" },
  voiceAutomaticDesc: { en: "The best voice on this device", ko: "이 기기에서 가장 좋은 음성" },
  voiceNatural: { en: "Natural", ko: "자연스러움" },
  voiceNaturalDesc: { en: "Natural — sounds more human", ko: "자연스러운 음성 — 사람 목소리에 가까워요" },
  voiceStandardDesc: { en: "Standard voice", ko: "기본 음성" },
  voiceFemale: { en: "Female voice {n}", ko: "여성 음성 {n}" },
  voiceMale: { en: "Male voice {n}", ko: "남성 음성 {n}" },
  voiceNumbered: { en: "Voice {n}", ko: "음성 {n}" },
  voiceOnline: { en: "needs internet", ko: "인터넷 필요" },
  selected: { en: "Selected", ko: "선택됨" },

  /* ---- mistakes, goal, reminder, backup ---- */
  tileMistakesTitle: { en: "My Mistakes", ko: "틀린 문제" },
  tileMistakesDesc: { en: "Practice again what you got wrong.", ko: "틀린 문제를 다시 연습해요." },
  languageSpanish: { en: "Spanish (Español)", ko: "Español (스페인어)" },
  settingsGoalTitle: { en: "Daily Goal", ko: "하루 목표" },
  settingsGoalDesc: { en: "Choose how long you want to practice each day.", ko: "하루에 얼마나 연습할지 선택하세요." },
  goalMinutes: { en: "{n} minutes a day", ko: "하루 {n}분" },
  goalToday: { en: "{n} of {total} minutes today", ko: "오늘 {total}분 중 {n}분" },
  goalDone: { en: "Today's goal is done!", ko: "오늘의 목표를 달성했어요!" },
  goalTitle: { en: "Today's goal", ko: "오늘의 목표" },
  goalStreak: { en: "🔥 Days in a row: {n}", ko: "🔥 연속 {n}일" },
  settingsReminderTitle: { en: "Daily Reminder", ko: "매일 알림" },
  settingsReminderDesc: { en: "Your phone can remind you to practice.", ko: "연습할 시간을 휴대폰이 알려 줘요." },
  reminderOff: { en: "No reminder", ko: "알림 없음" },
  reminderOn: { en: "Remind me every day", ko: "매일 알려 주기" },
  reminderAt: { en: "Time: {time}", ko: "시간: {time}" },
  reminderEarlier: { en: "Earlier", ko: "더 일찍" },
  reminderLater: { en: "Later", ko: "더 늦게" },
  reminderDenied: { en: "Notifications are turned off for this app. Allow them in your phone's settings, then try again.", ko: "이 앱의 알림이 꺼져 있어요. 휴대폰 설정에서 허용한 뒤 다시 해보세요." },
  reminderTitle: { en: "Time to practice English", ko: "영어 연습 시간이에요" },
  reminderBody: { en: "A few minutes today keep your streak going.", ko: "오늘 몇 분만 연습하면 연속 기록이 이어져요." },
  backupTitle: { en: "Backup", ko: "백업" },
  backupDesc: { en: "Save your progress to a file, and restore it on another phone.", ko: "진도를 파일로 저장하고 다른 휴대폰에서 복원할 수 있어요." },
  backupSave: { en: "Save my progress", ko: "진도 저장하기" },
  backupRestore: { en: "Restore my progress", ko: "진도 복원하기" },
  backupConfirm: { en: "This replaces the progress on this device with the one in the file. It cannot be undone.", ko: "이 기기의 진도가 파일의 진도로 바뀝니다. 되돌릴 수 없어요." },
  backupReplace: { en: "Replace", ko: "바꾸기" },
  cancel: { en: "Cancel", ko: "취소" },
  backupBad: { en: "This file is not an English Together backup, or it is damaged. Nothing was changed.", ko: "English Together 백업 파일이 아니거나 손상된 파일이에요. 바뀐 것은 없어요." },
  backupFailed: { en: "That didn't work. Please try again.", ko: "작동하지 않았어요. 다시 해보세요." },
  mistakesNone: { en: "No mistakes to fix!", ko: "고칠 문제가 없어요!" },
  mistakesNoneBody: { en: "When you get something wrong in a practice, it waits for you here.", ko: "연습에서 틀린 문제가 여기에 모여요." },
  mistakesPick: { en: "Choose what to practice. A right answer takes it off the list.", ko: "연습할 것을 고르세요. 맞히면 목록에서 사라져요." },
  mistakesCount: { en: "{n} to practice", ko: "연습할 문제 {n}개" },
  mistakesCleared: { en: "You fixed every mistake in this practice!", ko: "이 연습에서 틀린 문제를 모두 고쳤어요!" },
  mistakesMore: { en: "Practice {n} more", ko: "{n}개 더 연습하기" },
  hearYourself: { en: "Compare: you, then the app", ko: "비교하기: 내 목소리, 그다음 앱" },
  talkThink: { en: "What would you say? Answer in your own words.", ko: "뭐라고 말할까요? 자유롭게 대답해 보세요." },
  showExample: { en: "Show an example", ko: "예문 보기" },
} as const;

export type StringKey = keyof typeof STRINGS;

export type Params = Record<string, string | number>;

export function translate(key: StringKey, lang: Lang, params: Params = {}): string {
  const text: string = lang === "es" ? ES[key] : STRINGS[key][lang];
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in params ? String(params[name]) : whole));
}

/** Phrase topics shown as labels and in My Progress. */
export const TOPICS_KO: Record<string, string> = {
  Greetings: "인사", Politeness: "예의", Directions: "길 찾기", Shopping: "쇼핑", Restaurant: "식당",
  Everyday: "일상", Health: "건강", Phone: "전화", Plans: "약속", Transport: "교통", School: "학교",
  Bank: "은행", Errands: "볼일", Home: "집", Weather: "날씨", Work: "직장", Emergency: "긴급 상황",
  Feelings: "감정", Celebrations: "축하",
};

export function translateTopic(topic: string, lang: Lang): string {
  const names: Record<string, string> = lang === "ko" ? TOPICS_KO : lang === "es" ? TOPICS_ES : {};
  return names[topic] ?? topic;
}
