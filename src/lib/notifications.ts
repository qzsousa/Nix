import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { BrandColor, Themes } from '@/theme/palette';

import { buildTrigger, ChannelFor, type Reminder, type TriggerSpec } from './reminder-model';

export const ReminderCategory = 'nix-reminder';
export const Actions = { done: 'nix-done', snooze: 'nix-snooze' } as const;

let configured = false;

/** Configura canais, categorias e o comportamento em primeiro plano. Idempotente. */
export async function setupNotifications(): Promise<void> {
  if (configured) return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    const I = AndroidImportance;
    await Notifications.setNotificationChannelAsync(ChannelFor.suave, {
      name: 'Lembretes suaves',
      importance: I.LOW,
      lightColor: BrandColor,
    });
    await Notifications.setNotificationChannelAsync(ChannelFor.normal, {
      name: 'Lembretes',
      importance: I.HIGH,
      vibrationPattern: [0, 180, 120, 180],
      lightColor: BrandColor,
    });
    await Notifications.setNotificationChannelAsync(ChannelFor.urgente, {
      name: 'Lembretes urgentes',
      importance: I.MAX,
      vibrationPattern: [0, 400, 200, 400, 200, 400],
      lightColor: Themes.sombrio.danger,
      bypassDnd: true,
    });
  }

  await Notifications.setNotificationCategoryAsync(ReminderCategory, [
    { identifier: Actions.done, buttonTitle: 'Feito ✓', options: { opensAppToForeground: false } },
    { identifier: Actions.snooze, buttonTitle: 'Mais 10 min', options: { opensAppToForeground: false } },
  ]).catch(() => {});
}

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Sem alarme exato o Android 12+ entrega a notificação com atraso (de minutos a
 * mais de uma hora). Com USE_EXACT_ALARM declarado isto já vem concedido; senão
 * abre a tela do sistema para a pessoa permitir.
 */
export async function ensureExactAlarms(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const current = await Notifications.getExactAlarmPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestExactAlarmPermissionsAsync().catch(() => current);
  return asked.granted;
}

function toExpoTrigger(spec: TriggerSpec, channelId: string, alarmClock: boolean): Notifications.NotificationTriggerInput {
  const T = Notifications.SchedulableTriggerInputTypes;
  // 'alarmClock' nunca é adiado pela economia de bateria; usado para lembretes urgentes.
  const delivery = alarmClock ? 'alarmClock' : 'bestEffort';
  switch (spec.type) {
    case 'daily':
      return { type: T.DAILY, hour: spec.hour, minute: spec.minute, channelId, delivery };
    case 'weekly':
      return { type: T.WEEKLY, weekday: spec.weekday, hour: spec.hour, minute: spec.minute, channelId, delivery };
    case 'monthly':
      return { type: T.MONTHLY, day: spec.day, hour: spec.hour, minute: spec.minute, channelId, delivery };
    case 'timeInterval':
      return { type: T.TIME_INTERVAL, seconds: spec.seconds, repeats: true, channelId };
    default:
      return { type: T.DATE, date: spec.date, channelId, delivery };
  }
}

function contentFor(r: Reminder): Notifications.NotificationContentInput {
  return {
    title: `${r.emoji} ${r.notifTitle || r.title}`,
    body: r.notifBody || undefined,
    data: { reminderId: r.id },
    color: r.color,
    categoryIdentifier: ReminderCategory,
    sound: r.intensity === 'suave' ? false : 'default',
    priority:
      r.intensity === 'urgente'
        ? Notifications.AndroidNotificationPriority.MAX
        : Notifications.AndroidNotificationPriority.DEFAULT,
  };
}

/** Agenda a notificação do lembrete e devolve os ids agendados. */
export async function scheduleReminder(r: Reminder): Promise<string[]> {
  const spec = buildTrigger(r);
  if (spec.type === 'date' && spec.date.getTime() <= Date.now()) return [];
  const id = await Notifications.scheduleNotificationAsync({
    content: contentFor(r),
    trigger: toExpoTrigger(spec, ChannelFor[r.intensity], r.intensity === 'urgente'),
  });
  return [id];
}

export async function cancelReminder(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
}

/** Reagenda o lembrete para daqui a `minutes` minutos (ação "Mais 10 min"). */
export async function snoozeReminder(r: Reminder, minutes = 10): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: contentFor(r),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: minutes * 60,
      channelId: ChannelFor[r.intensity],
    },
  });
}

/** Mostra uma prévia imediata de como a notificação vai aparecer. */
export async function previewReminder(r: Reminder): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: contentFor({ ...r, id: 'preview' }),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, channelId: ChannelFor[r.intensity] },
  });
}
