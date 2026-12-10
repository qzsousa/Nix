import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { AiRequestSchema, ParsedReminderSchema, PolishedSchema, type AiRequest } from '@/lib/ai-schema';

/**
 * Rota de servidor da IA dos lembretes. A chave ANTHROPIC_API_KEY só existe
 * aqui (arquivos +api não entram no bundle do app).
 */

const MODEL = 'claude-opus-5-5';

const TONES: Record<string, string> = {
  carinhoso: 'acolhedor e gentil, como um amigo próximo que cuida',
  motivador: 'energético e encorajador, como um treinador',
  direto: 'curto, claro e objetivo, sem enfeites',
  divertido: 'bem-humorado e leve, com uma piada sutil',
  poetico: 'delicado e poético, com imagens noturnas (lua, estrelas)',
};

function systemPrompt(): string {
  return [
    'Você é a assistente de lembretes do app nix, um app noturno e etéreo.',
    'Responda sempre em português do Brasil.',
    'O texto da notificação deve ser curto, caber na tela de bloqueio e soar humano.',
    'Fale diretamente com a pessoa, usando o nome dela quando fornecido, sem exagerar.',
    'Nunca invente compromissos que a pessoa não pediu.',
  ].join('\n');
}

function userPrompt(req: AiRequest): string {
  const tone = TONES[req.tone] ?? TONES.carinhoso;
  const who = req.name ? `Nome da pessoa: ${req.name}.` : 'Nome da pessoa: desconhecido.';
  if (req.mode === 'parse') {
    return [
      `Agora são ${req.now} (${req.weekday}), horário local da pessoa.`,
      who,
      `Tom das notificações: ${tone}.`,
      'Transforme o pedido abaixo em um lembrete. Se faltar horário, escolha um razoável',
      '(manhã 09:00, tarde 15:00, noite 20:00). "Urgente" só se a pessoa indicar urgência;',
      '"suave" para hábitos leves como beber água.',
      '',
      `Pedido: """${req.text}"""`,
    ].join('\n');
  }
  return [
    who,
    `Tom: ${tone}.`,
    `Reescreva a notificação do lembrete "${req.title}" (${req.when}).`,
    'Escolha também um emoji que combine.',
  ].join('\n');
}

export async function POST(request: Request): Promise<Response> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'IA não configurada no servidor (ANTHROPIC_API_KEY).' }, { status: 503 });
  }

  const parsedBody = AiRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return Response.json({ error: 'Pedido inválido.' }, { status: 400 });
  }
  const req = parsedBody.data;
  const schema = req.mode === 'parse' ? ParsedReminderSchema : PolishedSchema;

  const client = new Anthropic();
  try {
    const message = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: systemPrompt(),
      messages: [{ role: 'user', content: userPrompt(req) }],
      output_config: { effort: 'low', format: betaZodOutputFormat(schema) },
    });

    if (message.stop_reason === 'refusal' || !message.parsed_output) {
      return Response.json({ error: 'A IA não conseguiu entender esse lembrete.' }, { status: 422 });
    }
    return Response.json({ result: message.parsed_output });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Muitos pedidos agora. Tente em instantes.' }, { status: 429 });
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: 'Chave da IA inválida no servidor.' }, { status: 503 });
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json({ error: 'A IA está indisponível no momento.' }, { status: 502 });
    }
    return Response.json({ error: 'Falha ao falar com a IA.' }, { status: 500 });
  }
}
