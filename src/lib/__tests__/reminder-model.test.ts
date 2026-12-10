import { buildTrigger, describeWhen, isActive } from '@/lib/reminder-model';

const at = (y: number, mo: number, d: number, h: number, mi: number) => new Date(y, mo - 1, d, h, mi).toISOString();

describe('buildTrigger', () => {
  it('lembrete único vira gatilho de data', () => {
    const date = at(2026, 12, 24, 20, 30);
    expect(buildTrigger({ date, repeat: 'none', intervalMinutes: 0 })).toEqual({ type: 'date', date: new Date(date) });
  });

  it('diário usa hora e minuto locais', () => {
    expect(buildTrigger({ date: at(2026, 12, 10, 7, 45), repeat: 'daily', intervalMinutes: 0 })).toEqual({
      type: 'daily',
      hour: 7,
      minute: 45,
    });
  });

  it('semanal usa weekday no padrão Expo (1 = domingo)', () => {
    // 13/12/2026 é domingo
    expect(buildTrigger({ date: at(2026, 12, 13, 9, 0), repeat: 'weekly', intervalMinutes: 0 })).toMatchObject({
      type: 'weekly',
      weekday: 1,
    });
  });

  it('mensal usa o dia do mês', () => {
    expect(buildTrigger({ date: at(2026, 12, 5, 10, 0), repeat: 'monthly', intervalMinutes: 0 })).toMatchObject({
      type: 'monthly',
      day: 5,
    });
  });

  it('intervalo converte minutos em segundos e respeita o mínimo de 60s', () => {
    expect(buildTrigger({ date: at(2026, 12, 5, 10, 0), repeat: 'interval', intervalMinutes: 120 })).toEqual({
      type: 'timeInterval',
      seconds: 7200,
      repeats: true,
    });
    expect(buildTrigger({ date: at(2026, 12, 5, 10, 0), repeat: 'interval', intervalMinutes: 0.2 })).toMatchObject({ seconds: 60 });
  });
});

describe('describeWhen', () => {
  const now = new Date(2026, 11, 10, 12, 0);
  it('diz "Hoje" e "Amanhã"', () => {
    expect(describeWhen({ date: at(2026, 12, 10, 20, 0), repeat: 'none', intervalMinutes: 0 }, now)).toMatch(/^Hoje às 20:00/);
    expect(describeWhen({ date: at(2026, 12, 11, 8, 5), repeat: 'none', intervalMinutes: 0 }, now)).toMatch(/^Amanhã às 08:05/);
  });
  it('descreve intervalos em horas ou minutos', () => {
    expect(describeWhen({ date: at(2026, 12, 10, 20, 0), repeat: 'interval', intervalMinutes: 120 }, now)).toBe('A cada 2h');
    expect(describeWhen({ date: at(2026, 12, 10, 20, 0), repeat: 'interval', intervalMinutes: 45 }, now)).toBe('A cada 45 min');
  });
});

describe('isActive', () => {
  const now = new Date(2026, 11, 10, 12, 0);
  it('único no passado não está ativo; recorrente sempre está', () => {
    expect(isActive({ date: at(2026, 12, 10, 11, 0), repeat: 'none', done: false }, now)).toBe(false);
    expect(isActive({ date: at(2026, 12, 10, 13, 0), repeat: 'none', done: false }, now)).toBe(true);
    expect(isActive({ date: at(2026, 12, 1, 11, 0), repeat: 'daily', done: false }, now)).toBe(true);
  });
  it('concluído nunca está ativo', () => {
    expect(isActive({ date: at(2026, 12, 10, 13, 0), repeat: 'daily', done: true }, now)).toBe(false);
  });
});
