import { AiError, polishReminder } from '@/lib/ai';

const fetchMock = jest.fn();

beforeEach(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});
afterEach(() => fetchMock.mockReset());

const polish = () => polishReminder('Beber água', 'Hoje às 22:00', 'carinhoso', 'Sam');

describe('cliente da IA', () => {
  it('mostra o texto de erro que a rota devolve', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: 'Muitos pedidos agora. Tente em instantes.' }), { status: 429 }),
    );
    await expect(polish()).rejects.toThrow(new AiError('Muitos pedidos agora. Tente em instantes.'));
  });

  it('erro sem JSON (ex.: HTML do servidor de dev) vira "IA indisponível"', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html><body>Unable to resolve module</body></html>', {
        status: 500,
        headers: { 'Content-Type': 'text/html' },
      }),
    );
    await expect(polish()).rejects.toThrow('A IA está indisponível no momento.');
  });

  it('falha de rede vira "sem conexão"', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(polish()).rejects.toThrow('Sem conexão com o servidor da IA.');
  });

  it('devolve o resultado quando a rota responde certo', async () => {
    const result = { emoji: '💧', notifTitle: 'Hora da água', notifBody: 'Um gole, Sam' };
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ result }), { status: 200 }));
    await expect(polish()).resolves.toEqual(result);
  });
});
