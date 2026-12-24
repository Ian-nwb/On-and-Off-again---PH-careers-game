import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { today } from '../game/days';
import type { Progress } from '../game/progress';

/** Only on a phone. In a browser there is nobody to deliver it. */
export const canRemind = () => Capacitor.isNativePlatform();
export const TIMES = ['08:00', '12:30', '18:00', '20:30'] as const;

/** Two weeks of them. Whoever stays away longer than that has heard enough. */
const DAYS = 14;
const LINES: [string, string][] = [
  ['Five minutes?', 'One lesson, a few cards, done. The coffee is still warm.'],
  ['The phone is ringing', 'It is Fe. It is always Fe. One ticket, and she is happy.'],
  ['Your cards miss you', 'A few answers are about to fall out of your head. Catch them.'],
  ['Gerald is making a noise', 'You do not have to fix him. But you could learn how.'],
  ['Have you tried turning yourself on again?', 'One lesson is enough for today.'],
  ['Mags here', 'I will not say anything. I will just stand here and look at the lab.'],
  ['It was DNS', 'It always is. Come and find out why.'],
];

const at = (time: string, days: number) => {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h!, m!, 0, 0);
  return d;
};

/** Throws away the old ones and plans new ones. Called when the app opens and when something was learned. */
export async function plan(p: Progress) {
  if (!canRemind()) return;
  try {
    // You are here now, so nobody has to call you any more.
    await LocalNotifications.removeAllDeliveredNotifications();
    const old = await LocalNotifications.getPending();
    if (old.notifications.length) await LocalNotifications.cancel({ notifications: old.notifications.map(({ id }) => ({ id })) });
    const time = p.settings.remind;
    if (!time) return;
    const day = today();
    // Whoever was here today is left alone today.
    const first = p.days[day] || at(time, 0).getTime() < Date.now() + 60_000 ? 1 : 0;
    await LocalNotifications.schedule({
      notifications: Array.from({ length: DAYS }, (_, i) => {
        const [title, body] = LINES[(day + first + i) % LINES.length]!;
        // A few minutes late is fine. Asking for the exact time would send people to a page in the settings of Android.
        return { id: 100 + i, title, body, isExactNotification: false, schedule: { at: at(time, first + i), allowWhileIdle: true } };
      }),
    });
  } catch {
    /* No reminders then. Nothing else depends on them. */
  }
}

/** Android asks the person. False when the answer is no. */
export async function askFirst(): Promise<boolean> {
  try {
    const now = await LocalNotifications.checkPermissions();
    if (now.display === 'granted') return true;
    return (await LocalNotifications.requestPermissions()).display === 'granted';
  } catch {
    return false;
  }
}
