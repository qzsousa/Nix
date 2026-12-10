import { useCallback, useEffect, useRef, useState } from 'react';

import { AiError, parseReminder, polishReminder } from '@/lib/ai';
import { fromLocalStamp } from '@/lib/local-time';
import { ensureExactAlarms, ensurePermission, previewReminder } from '@/lib/notifications';
import { describeWhen, type Reminder } from '@/lib/reminder-model';
import { useReminders, type ReminderDraft } from '@/store/reminders';
import { useSettings } from '@/store/settings';
import { resolveAccent } from '@/theme/palette';

function defaultDate(): Date {
  const d = new Date(Date.now() + 60 * 60000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  return d;
}

function blankDraft(color: string, tone: ReminderDraft['tone']): ReminderDraft {
  return {
    title: '',
    emoji: '🌙',
    color,
    date: defaultDate().toISOString(),
    repeat: 'none',
    intervalMinutes: 60,
    intensity: 'normal',
    tone,
    notifTitle: '',
    notifBody: '',
  };
}

/** Estado do editor de lembrete, incluindo as ações de IA. */
export function useReminderDraft(id: string, initialQuery?: string) {
  const existing = useReminders((s) => s.items.find((r) => r.id === id));
  const save = useReminders((s) => s.save);
  const { accent, theme, tone, name } = useSettings();
  const [draft, setDraft] = useState<ReminderDraft>(() => existing ?? blankDraft(resolveAccent(accent, theme).main, tone));
  const [busy, setBusy] = useState<'parse' | 'polish' | 'save' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ranQuery = useRef(false);

  const patch = useCallback((p: Partial<ReminderDraft>) => setDraft((d) => ({ ...d, ...p })), []);

  const runParse = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setBusy('parse');
      setError(null);
      try {
        const r = await parseReminder(text, draft.tone, name);
        const date = fromLocalStamp(r.date) ?? defaultDate();
        patch({
          title: r.title,
          emoji: r.emoji,
          date: date.toISOString(),
          repeat: r.repeat,
          intervalMinutes: r.intervalMinutes > 0 ? r.intervalMinutes : 60,
          intensity: r.intensity,
          notifTitle: r.notifTitle,
          notifBody: r.notifBody,
        });
      } catch (e) {
        setError(e instanceof AiError ? e.message : 'Não deu para falar com a IA.');
      } finally {
        setBusy(null);
      }
    },
    [draft.tone, name, patch],
  );

  useEffect(() => {
    if (initialQuery && !ranQuery.current && !existing) {
      ranQuery.current = true;
      runParse(initialQuery);
    }
  }, [initialQuery, existing, runParse]);

  const polish = useCallback(async () => {
    if (!draft.title.trim()) {
      setError('Dê um título ao lembrete primeiro.');
      return;
    }
    setBusy('polish');
    setError(null);
    try {
      const r = await polishReminder(draft.title, describeWhen(draft), draft.tone, name);
      patch({ emoji: r.emoji, notifTitle: r.notifTitle, notifBody: r.notifBody });
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'Não deu para falar com a IA.');
    } finally {
      setBusy(null);
    }
  }, [draft, name, patch]);

  const testNotification = useCallback(async () => {
    if (!(await ensurePermission())) {
      setError('Permita notificações nos ajustes do sistema para testar.');
      return;
    }
    await previewReminder({ ...draft, id: 'preview', notificationIds: [], done: false, createdAt: '' } as Reminder);
  }, [draft]);

  const commit = useCallback(async (): Promise<boolean> => {
    if (!draft.title.trim()) {
      setError('Dê um título ao lembrete.');
      return false;
    }
    if (draft.repeat === 'none' && new Date(draft.date).getTime() <= Date.now()) {
      setError('Esse horário já passou. Escolha um horário no futuro.');
      return false;
    }
    setBusy('save');
    setError(null);
    const allowed = await ensurePermission().catch(() => false);
    if (allowed) await ensureExactAlarms().catch(() => false);
    const saved = await save(draft, existing?.id);
    setBusy(null);
    if (!allowed) {
      setError('Salvo, mas as notificações estão bloqueadas no sistema.');
      return false;
    }
    if (saved.notificationIds.length === 0) {
      setError('Salvo, mas não consegui agendar a notificação. Tente de novo.');
      return false;
    }
    return true;
  }, [draft, existing, save]);

  return { draft, patch, busy, error, isNew: !existing, runParse, polish, testNotification, commit };
}
