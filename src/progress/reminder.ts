import { Platform } from "react-native";
import { translate } from "../i18n/strings";
import { getUiLanguage } from "./preferences";
import { getItem, setItem } from "./storage";

/** One notification a day at a time the learner picks. Phones and tablets only. */

export type Reminder = { on: boolean; minutes: number }; // minutes after midnight

const KEY = "et_reminder_v1";
const ID = "daily-practice";
const CHANNEL = "practice";
export const DAY_MINUTES = 24 * 60;

export const remindersSupported = Platform.OS !== "web";

export async function getReminder(): Promise<Reminder> {
  try {
    const saved = JSON.parse((await getItem(KEY)) ?? "null");
    if (typeof saved?.on === "boolean" && Number.isInteger(saved.minutes)) return saved;
  } catch {}
  return { on: false, minutes: 19 * 60 };
}

const notifications = () => require("expo-notifications") as typeof import("expo-notifications");

/** Returns false when the learner has not allowed notifications (nothing is changed then). */
export async function setReminder(reminder: Reminder): Promise<boolean> {
  const N = notifications();
  if (reminder.on) {
    const text = (key: "reminderTitle" | "reminderBody") => translate(key, getUiLanguage());
    // Android asks for permission only once the app has a channel.
    await N.setNotificationChannelAsync(CHANNEL, {
      name: translate("settingsReminderTitle", getUiLanguage()),
      importance: N.AndroidImportance.DEFAULT,
    });
    if (!(await N.requestPermissionsAsync()).granted) return false;
    await N.scheduleNotificationAsync({
      identifier: ID, // replaces the one already scheduled
      content: { title: text("reminderTitle"), body: text("reminderBody") },
      trigger: {
        type: N.SchedulableTriggerInputTypes.DAILY,
        hour: Math.floor(reminder.minutes / 60),
        minute: reminder.minutes % 60,
        channelId: CHANNEL,
      },
    });
  } else {
    await N.cancelScheduledNotificationAsync(ID);
  }
  await setItem(KEY, JSON.stringify(reminder));
  return true;
}

/** Put the reminder's text in the language just chosen. */
export async function refreshReminder(): Promise<void> {
  if (!remindersSupported) return;
  const reminder = await getReminder();
  if (reminder.on) await setReminder(reminder);
}
