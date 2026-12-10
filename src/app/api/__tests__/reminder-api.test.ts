/**
 * @jest-environment node
 */
const mockParse = jest.fn();

jest.mock('@anthropic-ai/sdk', () => {
  class APIError extends Error {}
  class RateLimitError extends APIError {}
  class AuthenticationError extends APIError {}
  const Anthropic = jest.fn().mockImplementation(() => ({ beta: { messages: { parse: mockParse } } }));
  Object.assign(Anthropic, { APIError, RateLimitError, AuthenticationError });
  return { __esModule: true, default: Anthropic };
});

// eslint-disable-next-line import/first
import { POST } from '../reminder+api';

const req = (body: unknown) =>
  new Request('http://localhost/api/reminder', { method: 'POST', body: JSON.stringify(body) });

const parseBody = { mode: 'parse', text: 'beber água a cada 2h', now: '2026-12-10T14:00', weekday: 'quinta-feira', tone: 'carinhoso', name: 'Ana' };

describe('POST /api/reminder', () => {
  const OLD = process.env.ANTHROPIC_API_KEY;
  afterEach(() => {
    process.env.ANTHROPIC_API_KEY = OLD;
    mockParse.mockReset();
  });

  it('responde 503 sem chave configurada', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const res = await POST(req(parseBody));
    expect(res.status).toBe(503);
    expect(mockParse).not.toHaveBeenCalled();
  });

  it('recusa pedido inválido', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    const res = await POST(req({ mode: 'parse', text: '' }));
    expect(res.status).toBe(400);
  });

  it('chama o Claude com saída estruturada e devolve o resultado', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    const result = { title: 'Beber água', emoji: '💧', date: '2026-12-10T16:00', repeat: 'interval', intervalMinutes: 120, intensity: 'suave', notifTitle: 'Hora da água', notifBody: 'Um gole, Ana 💧' };
    mockParse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: result });
    const res = await POST(req(parseBody));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ result });
    const call = mockParse.mock.calls[0][0];
    expect(call.model).toBe('claude-opus-5-5');
    expect(call.output_config.effort).toBe('low');
    expect(call.fallbacks).toBe('default');
    expect(call.messages[0].content).toContain('beber água a cada 2h');
  });

  it('trata recusa do modelo como 422', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    mockParse.mockResolvedValue({ stop_reason: 'refusal', parsed_output: null });
    const res = await POST(req(parseBody));
    expect(res.status).toBe(422);
  });
});
