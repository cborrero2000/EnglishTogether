import { useEffect, useState } from "react";
import { getUiLanguage, setUiLanguage, initPreferences, UiLanguage } from "../progress/preferences";
import { refreshReminder } from "../progress/reminder";
import { Params, StringKey, translate, translateTopic } from "./strings";

type Listener = () => void;
const listeners = new Set<Listener>();

/** Re-render every screen using this hook when the language changes. */
export function useLanguage(): {
  lang: UiLanguage;
  setLang: (lang: UiLanguage) => void;
  t: (key: StringKey, params?: Params) => string;
  topic: (name: string) => string;
} {
  const [lang, setLangState] = useState<UiLanguage>(getUiLanguage());

  useEffect(() => {
    let mounted = true;
    initPreferences().then(() => {
      if (mounted) setLangState(getUiLanguage());
    });
    const listener = () => setLangState(getUiLanguage());
    listeners.add(listener);
    return () => {
      mounted = false;
      listeners.delete(listener);
    };
  }, []);

  function setLang(next: UiLanguage) {
    setUiLanguage(next).then(() => {
      listeners.forEach((l) => l());
      refreshReminder().catch(() => {});
    });
  }

  return {
    lang,
    setLang,
    t: (key, params) => translate(key, lang, params),
    topic: (name) => translateTopic(name, lang),
  };
}
