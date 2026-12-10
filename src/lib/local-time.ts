/** Formata a data local como YYYY-MM-DDTHH:mm (sem fuso). */
export function toLocalStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Interpreta YYYY-MM-DDTHH:mm como horário local. Retorna null se inválido. */
export function fromLocalStamp(stamp: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(stamp);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Interpreta a hora digitada: "21:30", "9:05", "930", "2130", "21h", "21h05". Retorna null se inválida. */
export function parseTypedTime(text: string): { h: number; m: number } | null {
  const m = /^(\d{1,2})[:h.]?(\d{2})?$/.exec(text.trim().toLowerCase().replace(/\s/g, ''));
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = m[2] ? Number(m[2]) : 0;
  return hour > 23 || minute > 59 ? null : { h: hour, m: minute };
}
