import * as z from 'zod';

import { AiRequestSchema, ParsedReminderSchema, PolishedSchema, type AiRequest } from '@/lib/ai-schema';

/**
 * Rota de servidor da IA dos lembretes, usando o Beam da Reflection pela API
 * compatível com OpenAI. A chave REFLECTION_API_KEY só existe aqui (arquivos
 * +api não entram no bundle do app).
 */

const BASE_URL = 'https://api.reflection.ai/openai/v1';
const MODEL = 'Beam-1.0-501B-A23B';

function jsonSchema(schema: z.ZodType): Record<string, unknown> {
  const { $schema: _ignored, ...rest } = z.toJSONSchema(schema) as Record<string, unknown>;
  return rest;
}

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
  const apiKey = process.env.REFLECTION_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'IA não configurada no servidor (REFLECTION_API_KEY).' }, { status: 503 });
  }

  const parsedBody = AiRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return Response.json({ error: 'Pedido inválido.' }, { status: 400 });
  }
  const req = parsedBody.data;
  const schema = req.mode === 'parse' ? ParsedReminderSchema : PolishedSchema;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        // O Beam sempre raciocina; o raciocínio conta no orçamento de saída.
        reasoning_effort: 'low',
        max_completion_tokens: 8000,
        messages: [
          { role: 'system', content: systemPrompt() },
          { role: 'user', content: userPrompt(req) },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: { name: req.mode === 'parse' ? 'reminder' : 'polished', strict: true, schema: jsonSchema(schema) },
        },
      }),
    });
  } catch {
    return Response.json({ error: 'Falha ao falar com a IA.' }, { status: 500 });
  }

  if (res.status === 429) {
    return Response.json({ error: 'Muitos pedidos agora. Tente em instantes.' }, { status: 429 });
  }
  if (res.status === 401 || res.status === 403) {
    return Response.json({ error: 'Chave da IA inválida no servidor.' }, { status: 503 });
  }
  if (!res.ok) {
    return Response.json({ error: 'A IA está indisponível no momento.' }, { status: 502 });
  }

  const data = (await res.json().catch(() => null)) as {
    choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
  } | null;
  const choice = data?.choices?.[0];
  const content = choice?.message?.content;
  if (!choice || choice.message?.refusal || choice.finish_reason === 'length' || !content) {
    return Response.json({ error: 'A IA não conseguiu entender esse lembrete.' }, { status: 422 });
  }

  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    json = null;
  }
  const output = schema.safeParse(json);
  if (!output.success) {
    return Response.json({ error: 'A IA não conseguiu entender esse lembrete.' }, { status: 422 });
  }
  return Response.json({ result: output.data });
}
