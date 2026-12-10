import { fromLocalStamp, toLocalStamp } from '@/lib/local-time';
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
