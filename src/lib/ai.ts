import type { Tone } from '@/store/settings';

import type { ParsedReminder, Polished } from './ai-schema';
import { toLocalStamp } from './local-time';

/**
 * Em desenvolvimento, `fetch('/api/...')` é resolvido para o servidor do Metro.
 * Em builds de produção, defina EXPO_PUBLIC_API_ORIGIN com a URL do EAS Hosting.
 */
function apiUrl(path: string): string {
  const origin = process.env.EXPO_PUBLIC_API_ORIGIN ?? '';
  return `${origin.replace(/\/$/, '')}${path}`;
}

export class AiError extends Error {}

async function call<T>(body: object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl('/api/reminder'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiError('Sem conexão com o servidor da IA.');
  }
  // Um erro fora da rota (ex.: servidor de dev quebrado devolvendo HTML) não traz
  // `error`; nesse caso usa o mesmo texto da rota para IA indisponível.
  const json = (await res.json().catch(() => ({}))) as { result?: T; error?: string };
  if (json.error) throw new AiError(json.error);
  if (!res.ok) throw new AiError('A IA está indisponível no momento.');
  if (!json.result) throw new AiError('A IA não respondeu.');
  return json.result;
}

export function parseReminder(text: string, tone: Tone, name: string): Promise<ParsedReminder> {
  const now = new Date();
  return call<ParsedReminder>({
    mode: 'parse',
    text,
    now: toLocalStamp(now),
    weekday: now.toLocaleDateString('pt-BR', { weekday: 'long' }),
    tone,
    name,
  });
}

export function polishReminder(title: string, when: string, tone: Tone, name: string): Promise<Polished> {
  return call<Polished>({ mode: 'polish', title, when, tone, name });
}
