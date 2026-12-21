const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const SHORT_DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Yerel tarihi YYYY-AA-GG olarak verir (toISOString UTC'ye kaydırır). */
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** 2026-03-05 -> 05.03.2026 */
export const showDate = (iso: string) => iso.split('-').reverse().join('.');

/** 05.03.2026 -> 2026-03-05; geçersizse null */
export function parseDate(text: string): string | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const iso = isoDate(new Date(year, month - 1, day));
  return iso === `${match[3]}-${match[2]}-${match[1]}` ? iso : null;
}

/** 08:30 biçimini doğrular; geçersizse null */
export const parseTime = (text: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(text.trim()) ? text.trim() : null;

export function maskDate(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('.');
}

export function maskTime(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 4);
  return [d.slice(0, 2), d.slice(2)].filter(Boolean).join(':');
}

export function daysUntil(iso: string, today = new Date()): number {
  return Math.round((Date.parse(iso) - Date.parse(isoDate(today))) / 86_400_000);
}

export function expiryText(days: number): string {
  if (days < 0) return `${-days} gün önce geçti`;
  if (days === 0) return 'Bugün son gün';
  if (days === 1) return 'Yarın son gün';
  return `${days} gün kaldı`;
}

export const longDate = (d: Date) =>
  `${d.getDate()} ${MONTHS[d.getMonth()]} ${WEEKDAYS[d.getDay()]}`;

export const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function dueText(due: Date, today = new Date()): string {
  const days = daysUntil(isoDate(due), today);
  const day =
    days === 0 ? 'Bugün' : days === 1 ? 'Yarın' : days === -1 ? 'Dün' : showDate(isoDate(due));
  return `${day} ${clock(due)}`;
}

/** Ajandanın sol sütunu için kısa gün: Bugün, Yarın, Dün veya 18 Ara */
export function shortDay(due: Date, today = new Date()): string {
  const days = daysUntil(isoDate(due), today);
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Yarın';
  if (days === -1) return 'Dün';
  return dayMonth(due);
}

/** 18 Ara */
export const dayMonth = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

/** 18 Aralık */
export const fullDayMonth = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

/** YYYY-AA-GG metnini yerel gün olarak okur. */
export const fromIso = (iso: string) => new Date(`${iso}T00:00:00`);

export function daysText(days: number[]): string {
  if (days.length === 7) return 'Her gün';
  const key = days.join('');
  if (key === '01234') return 'Hafta içi';
  if (key === '56') return 'Hafta sonu';
  return days.map((d) => SHORT_DAYS[d]).join(', ');
}
