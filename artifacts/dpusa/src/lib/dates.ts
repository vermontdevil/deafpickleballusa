import type { Tournament } from '@/lib/content';

/** Tournament dates are plain YYYY-MM-DD strings, so read them as local days. */
export function parseLocalDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayString(): string {
  const n = new Date();
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}

export function formatDateRange(start: string, end: string): string {
  const a = parseLocalDate(start);
  const b = parseLocalDate(end || start);
  const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'long' });
  if (a.getTime() === b.getTime())
    return `${month(a)} ${a.getDate()}, ${a.getFullYear()}`;
  if (a.getFullYear() !== b.getFullYear())
    return `${month(a)} ${a.getDate()}, ${a.getFullYear()} – ${month(b)} ${b.getDate()}, ${b.getFullYear()}`;
  if (a.getMonth() !== b.getMonth())
    return `${month(a)} ${a.getDate()} – ${month(b)} ${b.getDate()}, ${a.getFullYear()}`;
  return `${month(a)} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`;
}

export function splitTournaments(list: Tournament[]) {
  const today = todayString();
  const byStart = [...list].sort((a, b) => a.startDate.localeCompare(b.startDate));
  return {
    upcoming: byStart.filter((t) => t.endDate >= today),
    past: byStart.filter((t) => t.endDate < today).reverse(),
  };
}
