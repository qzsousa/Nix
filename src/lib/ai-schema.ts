import * as z from 'zod';

/** Lembrete extraído de uma frase em linguagem natural. */
export const ParsedReminderSchema = z.object({
  title: z.string().describe('Título curto do lembrete, em português, sem emoji'),
  emoji: z.string().describe('Um único emoji que represente o lembrete'),
  date: z
    .string()
    .describe('Primeiro disparo no horário local da pessoa, formato YYYY-MM-DDTHH:mm, sempre no futuro'),
  repeat: z.enum(['none', 'daily', 'weekly', 'monthly', 'interval']),
  intervalMinutes: z.number().describe('Minutos entre disparos quando repeat = interval; senão 0'),
  intensity: z.enum(['suave', 'normal', 'urgente']),
  notifTitle: z.string().describe('Título da notificação, até 40 caracteres, no tom pedido'),
  notifBody: z.string().describe('Corpo da notificação, até 110 caracteres, no tom pedido'),
});

export type ParsedReminder = z.infer<typeof ParsedReminderSchema>;

/** Texto de notificação reescrito no tom escolhido. */
export const PolishedSchema = z.object({
  emoji: z.string(),
  notifTitle: z.string(),
  notifBody: z.string(),
});

export type Polished = z.infer<typeof PolishedSchema>;

export const AiRequestSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('parse'),
    text: z.string().min(2).max(500),
    now: z.string(),
    weekday: z.string(),
    tone: z.string(),
    name: z.string().max(60),
  }),
  z.object({
    mode: z.literal('polish'),
    title: z.string().min(1).max(200),
    when: z.string().max(120),
    tone: z.string(),
    name: z.string().max(60),
  }),
]);

export type AiRequest = z.infer<typeof AiRequestSchema>;
