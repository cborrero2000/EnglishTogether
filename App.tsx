import React, { useEffect, useState, useSyncExternalStore } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Appearance, BackHandler, Platform, StyleSheet, useColorScheme, useWindowDimensions, View } from "react-native";
import { md, setColorScheme, themedStyles } from "./src/theme";
import { initProgress } from "./src/progress/store";
import { ScreenName } from "./src/navigation";
import { HomeScreen }     from "./src/screens/HomeScreen";
import { LearnScreen }    from "./src/screens/LearnScreen";
import { RecallScreen }   from "./src/screens/RecallScreen";
import { ReviewScreen }   from "./src/screens/ReviewScreen";
import { ListeningScreen } from "./src/screens/ListeningScreen";
import { SpeakingScreen } from "./src/screens/SpeakingScreen";
import { DialogScreen }   from "./src/screens/DialogScreen";
import { TalkBackScreen } from "./src/screens/TalkBackScreen";
import { SceneScreen }    from "./src/screens/SceneScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { MistakesScreen } from "./src/screens/MistakesScreen";
import { ProgressScreen } from "./src/screens/ProgressScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { initMistakes } from "./src/progress/practice";
import { usePracticeTimer } from "./src/progress/usePracticeTimer";
import { initSpeech, stopSpeaking } from "./src/speech/speech";
import {
  initPreferences,
  hasSeenOnboarding,
  setOnboardingSeen,
  getThemeMode,
  onThemeModeChange,
} from "./src/progress/preferences";

const NOT_PRACTICE: ScreenName[] = ["home", "settings", "progress", "mistakes", "onboarding"];

export default function App() {
  const [screen, setScreen] = useState<ScreenName>("home");
  const [mistakesOnly, setMistakesOnly] = useState(false); // the practice was opened from My Mistakes
  const [ready, setReady] = useState(false);
  useWindowDimensions(); // re-render on rotate / fold so layouts pick phone or wide again

  const themeMode = useSyncExternalStore(onThemeModeChange, getThemeMode, getThemeMode);
  const deviceScheme = useColorScheme();
  const scheme = themeMode !== "auto" ? themeMode : deviceScheme === "dark" ? "dark" : "light";
  setColorScheme(scheme); // before the screens below read any color

  // Tell the system too, so its navigation bar and keyboard match a choice made in Settings.
  useEffect(() => {
    if (ready && Platform.OS !== "web") Appearance.setColorScheme(themeMode === "auto" ? "unspecified" : themeMode);
  }, [ready, themeMode]);

  useEffect(() => {
    initSpeech();
    Promise.all([initPreferences(), initProgress(), initMistakes()]).then(() => {
      if (!hasSeenOnboarding()) setScreen("onboarding");
      setReady(true);
    });
  }, []);

  // Android hardware/gesture back: leave the activity instead of closing the app.
  // On Home (or onboarding) let the system handle it.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "home" || screen === "onboarding") return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [screen, mistakesOnly]);

  const touched = usePracticeTimer(!NOT_PRACTICE.includes(screen));

  function go(s: ScreenName, fromMistakes = false) {
    stopSpeaking();
    setMistakesOnly(fromMistakes);
    setScreen(s);
  }
  const back = () => go(mistakesOnly ? "mistakes" : "home");

  function finishOnboarding() {
    setOnboardingSeen();
    go("home");
  }

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={["top","left","right","bottom"]}>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
        <View
          style={styles.fill}
          onStartShouldSetResponderCapture={() => {
            touched();
            return false; // only noticing the touch, not taking it
          }}
        >
          {screen === "onboarding" && <OnboardingScreen onDone={finishOnboarding} />}
          {screen === "home"      && <HomeScreen go={go} />}
          {screen === "learn"     && <LearnScreen onBack={back} />}
          {screen === "recall"    && <RecallScreen onBack={back} />}
          {screen === "review"    && <ReviewScreen onBack={back} go={go} />}
          {screen === "mistakes"  && <MistakesScreen onBack={back} onPick={(mode) => go(mode, true)} />}
          {screen === "progress"  && <ProgressScreen onBack={back} />}
          {screen === "listening" && <ListeningScreen onBack={back} mistakesOnly={mistakesOnly} />}
          {screen === "speaking"  && <SpeakingScreen onBack={back} mistakesOnly={mistakesOnly} />}
          {screen === "dialog"    && <DialogScreen onBack={back} mistakesOnly={mistakesOnly} />}
          {screen === "talkback"  && <TalkBackScreen onBack={back} mistakesOnly={mistakesOnly} />}
          {screen === "scenes"    && <SceneScreen onBack={back} mistakesOnly={mistakesOnly} />}
          {screen === "settings"  && <SettingsScreen onBack={back} go={go} />}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = themedStyles(() => StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1, backgroundColor: md.colors.background },
}));
