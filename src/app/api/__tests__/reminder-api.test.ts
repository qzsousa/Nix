/**
 * @jest-environment node
 */
import { POST } from '../reminder+api';

const req = (body: unknown) =>
  new Request('http://localhost/api/reminder', { method: 'POST', body: JSON.stringify(body) });

const parseBody = { mode: 'parse', text: 'beber água a cada 2h', now: '2026-12-10T14:00', weekday: 'quinta-feira', tone: 'carinhoso', name: 'Ana' };

const completion = (content: string | null, extra: object = {}) =>
  new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content, refusal: null }, ...extra }] }), {
    status: 200,
  });

describe('POST /api/reminder', () => {
  const OLD = process.env.REFLECTION_API_KEY;
  const fetchMock = jest.fn();
  beforeEach(() => {
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    process.env.REFLECTION_API_KEY = OLD;
    fetchMock.mockReset();
  });

  it('responde 503 sem chave configurada', async () => {
    delete process.env.REFLECTION_API_KEY;
    const res = await POST(req(parseBody));
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('recusa pedido inválido', async () => {
    process.env.REFLECTION_API_KEY = 'test';
    const res = await POST(req({ mode: 'parse', text: '' }));
    expect(res.status).toBe(400);
  });

  it('chama o Beam com saída estruturada e devolve o resultado', async () => {
    process.env.REFLECTION_API_KEY = 'test';
    const result = { title: 'Beber água', emoji: '💧', date: '2026-12-10T16:00', repeat: 'interval', intervalMinutes: 120, intensity: 'suave', notifTitle: 'Hora da água', notifBody: 'Um gole, Ana 💧' };
    fetchMock.mockResolvedValue(completion(JSON.stringify(result)));
    const res = await POST(req(parseBody));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ result });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.reflection.ai/openai/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test');
    const body = JSON.parse(init.body);
    expect(body.model).toBe('Beam-1.0-501B-A23B');
    expect(body.reasoning_effort).toBe('low');
    expect(body.response_format.type).toBe('json_schema');
    expect(body.response_format.json_schema.schema.$schema).toBeUndefined();
    expect(body.messages[1].content).toContain('beber água a cada 2h');
  });

  it('trata recusa do modelo como 422', async () => {
    process.env.REFLECTION_API_KEY = 'test';
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: null, refusal: 'não' } }] })),
    );
    const res = await POST(req(parseBody));
    expect(res.status).toBe(422);
  });

  it('trata JSON fora do schema como 422', async () => {
    process.env.REFLECTION_API_KEY = 'test';
    fetchMock.mockResolvedValue(completion('{"foo":1}'));
    const res = await POST(req(parseBody));
    expect(res.status).toBe(422);
  });

  it('mapeia 429 da API', async () => {
    process.env.REFLECTION_API_KEY = 'test';
    fetchMock.mockResolvedValue(new Response('{}', { status: 429 }));
    const res = await POST(req(parseBody));
    expect(res.status).toBe(429);
  });
});
