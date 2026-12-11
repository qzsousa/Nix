import { fromLocalStamp, parseTypedTime, toLocalStamp } from '@/lib/local-time';
import { widgetPropsFor } from '@/lib/widget-sync';

describe('carimbo de horário local', () => {
  it('ida e volta preserva data e hora locais', () => {
    const d = new Date(2026, 0, 3, 7, 9);
    expect(toLocalStamp(d)).toBe('2026-01-03T07:09');
    expect(fromLocalStamp('2026-01-03T07:09')?.getTime()).toBe(d.getTime());
  });
  it('recusa formato inválido', () => {
    expect(fromLocalStamp('amanhã às 9')).toBeNull();
  });
});

describe('widgetPropsFor', () => {
  const notes = [
    { id: 'a', title: 'Primeira', body: 'corpo a', color: '#fff', emoji: '🌙' },
    { id: 'b', title: '  ', body: 'x'.repeat(400), color: '#000', emoji: '✦' },
  ];
  it('usa a nota escolhida para o widget', () => {
    const p = widgetPropsFor(notes, 'b');
    expect(p.title).toBe('Sem título');
    expect(p.body).toHaveLength(280);
    expect(p.count).toBe(2);
  });
  it('cai na primeira nota quando nenhuma foi escolhida', () => {
    expect(widgetPropsFor(notes, null).title).toBe('Primeira');
  });
  it('sem notas mostra um convite', () => {
    expect(widgetPropsFor([], null).count).toBe(0);
  });
});

describe('hora digitada', () => {
  it.each([
    ['21:30', { h: 21, m: 30 }],
    ['9:05', { h: 9, m: 5 }],
    ['930', { h: 9, m: 30 }],
    ['2137', { h: 21, m: 37 }],
    ['21h', { h: 21, m: 0 }],
    ['21h05', { h: 21, m: 5 }],
    ['7', { h: 7, m: 0 }],
    [' 08 : 15 ', { h: 8, m: 15 }],
  ])('%s', (text, expected) => {
    expect(parseTypedTime(text)).toEqual(expected);
  });

  it.each(['', '24:00', '12:60', 'abc', '12:5', '12345'])('rejeita %p', (text) => {
    expect(parseTypedTime(text)).toBeNull();
  });
});
