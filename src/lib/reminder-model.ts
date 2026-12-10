import type { Tone } from '@/store/settings';

export type RepeatKind = 'none' | 'daily' | 'weekly' | 'monthly' | 'interval';
export type Intensity = 'suave' | 'normal' | 'urgente';

export type Reminder = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  /** Próximo disparo, ISO 8601. */
  date: string;
  repeat: RepeatKind;
  intervalMinutes: number;
  intensity: Intensity;
  tone: Tone;
  /** Texto da notificação (escrito pela IA ou pela pessoa). */
  notifTitle: string;
  notifBody: string;
  notificationIds: string[];
  done: boolean;
  createdAt: string;
};

export const RepeatLabels: Record<RepeatKind, string> = {
  none: 'Uma vez',
  daily: 'Todo dia',
  weekly: 'Toda semana',
  monthly: 'Todo mês',
  interval: 'A cada…',
};

export const IntensityLabels: Record<Intensity, string> = {
  suave: 'Suave',
  normal: 'Normal',
  urgente: 'Urgente',
};

/** Canal Android usado por cada intensidade. */
export const ChannelFor: Record<Intensity, string> = {
  suave: 'nix-suave',
  normal: 'nix-normal',
  urgente: 'nix-urgente',
};

export type TriggerSpec =
  | { type: 'date'; date: Date }
  | { type: 'daily'; hour: number; minute: number }
  | { type: 'weekly'; weekday: number; hour: number; minute: number }
  | { type: 'monthly'; day: number; hour: number; minute: number }
  | { type: 'timeInterval'; seconds: number; repeats: true };

/**
 * Converte a recorrência de um lembrete na especificação de gatilho
 * do expo-notifications. `weekday` segue o padrão do iOS/Expo: 1 = domingo.
 */
export function buildTrigger(r: Pick<Reminder, 'date' | 'repeat' | 'intervalMinutes'>): TriggerSpec {
  const d = new Date(r.date);
  const hour = d.getHours();
  const minute = d.getMinutes();
  switch (r.repeat) {
    case 'daily':
      return { type: 'daily', hour, minute };
    case 'weekly':
      return { type: 'weekly', weekday: d.getDay() + 1, hour, minute };
    case 'monthly':
      return { type: 'monthly', day: d.getDate(), hour, minute };
    case 'interval':
      return { type: 'timeInterval', seconds: Math.max(60, Math.round(r.intervalMinutes * 60)), repeats: true };
    default:
      return { type: 'date', date: d };
  }
}

/** Texto curto de quando o lembrete toca, em português. */
export function describeWhen(r: Pick<Reminder, 'date' | 'repeat' | 'intervalMinutes'>, now = new Date()): string {
  const d = new Date(r.date);
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  switch (r.repeat) {
    case 'daily':
      return `Todo dia às ${time}`;
    case 'weekly':
      return `Toda ${d.toLocaleDateString('pt-BR', { weekday: 'long' })} às ${time}`;
    case 'monthly':
      return `Todo dia ${d.getDate()} às ${time}`;
    case 'interval':
      return r.intervalMinutes % 60 === 0
        ? `A cada ${r.intervalMinutes / 60}h`
        : `A cada ${r.intervalMinutes} min`;
    default: {
      const sameDay = d.toDateString() === now.toDateString();
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      if (sameDay) return `Hoje às ${time}`;
      if (d.toDateString() === tomorrow.toDateString()) return `Amanhã às ${time}`;
      return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} às ${time}`;
    }
  }
}

/** Um lembrete que toca uma vez e já passou não está mais ativo. */
export function isActive(r: Pick<Reminder, 'date' | 'repeat' | 'done'>, now = new Date()): boolean {
  if (r.done) return false;
  if (r.repeat !== 'none') return true;
  return new Date(r.date).getTime() > now.getTime();
}
