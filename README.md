# English Together

A gentle English listening & speaking practice app for adult learners (built for parents).
Runs on **phone, tablet, and computer** — one codebase (Expo / React Native + React Native Web).

## Study with spaced repetition

**Learn** teaches new phrases (listen, speak, read, build), **Recall** and **Daily Review** bring them back when they are due, **My Mistakes** collects what was answered wrong in the practice modes, and **My Progress** shows the streak and topics. Home shows a daily goal in minutes; Settings has the goal, a daily reminder (phones), and a progress backup file.

## Five practice modes

1. **Listen & Choose** — the app speaks a sentence; learner picks the one they heard (with a "Slower" button).
2. **Say It** — learner reads a sentence aloud; speech-to-text checks it and points out missed words.
3. **Dialog & Question** — a short conversation plays, then a comprehension question with 3 options and right/wrong feedback.
4. **Talk Back** — an interactive conversation: the app speaks, waits for a spoken reply, advances if correct, and says *"Excuse me, what did you say?"* if not.
5. **Watch & Decide** — an acted-out scene (speaking character + voices + subtitles); learner chooses the best response to the situation.

## Running it

```bash
cd EnglishTogether
npm install      # first time only
npm run web      # open in a computer browser (Chrome/Edge)
npm start        # then scan the QR code with Expo Go on a phone/tablet
```

## Speech notes

- **Text-to-speech** (the app talking) automatically picks the **most natural voice** the device offers, and gives the two people in a dialog different voices. Choose a voice any time with the **⚙️ Settings** button on the home screen (the choice is remembered).
  - For the most lifelike free voices on a **computer, use Microsoft Edge** — it exposes neural "Natural" voices (Aria, Guy, Jenny). Chrome on Windows only has the older robotic voices.
  - **iPhone / iPad / Mac** (Safari) and **Android** already have natural voices built in.
- **Speech-to-text** (checking the learner's voice) uses `expo-speech-recognition` in the installed Android/iOS app and the browser's Web Speech API on a **computer (Chrome/Edge)**. It is not available in Expo Go; there the screens fall back to a typed answer or listen-and-repeat.

## Checking your changes

```bash
npm run verify   # type check + lesson content check + logic tests
maestro test .maestro/   # UI tests on a connected phone (app installed)
```

## Editing the content

Lesson content lives in **`src/data/`**, one typed file per mode (`listening.ts`, `speaking.ts`, `dialogs.ts`, `conversations.ts`, `scenes.ts`, `phrases.ts`). `meanings.ts` has each phrase in Korean and Spanish. Add or change items there, then run `npm run check:content`. Answer choices are shuffled in the app, so the order in the file does not matter. A scene can also have a real clip in its `video` field: a file name in `assets/scenes/` (kept off GitHub, see the README there) or an `.mp4` web address.
