const rome = 'Europe/Rome';

export function formatWhen(iso: string, withTime = true): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: rome,
  }).format(date);
  if (!withTime) return day;
  const time = new Intl.DateTimeFormat('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: rome,
  }).format(date);
  return `${day}, ${time}`;
}

export function formatHoursPair(given: number, received: number): string {
  return `${formatHoursSide(given, 'data')} · ${formatHoursSide(received, 'ricevuta')}`;
}

function formatHoursSide(value: number, one: 'data' | 'ricevuta'): string {
  const rounded = Math.round(value * 10) / 10;
  const abs = Math.abs(rounded);
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
  if (abs === 1) return `${text} ora ${one}`;
  return `${text} ore ${one === 'data' ? 'date' : 'ricevute'}`;
}

export function formatHours(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const abs = Math.abs(rounded);
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
  const word = abs === 1 ? 'ora' : 'ore';
  return `${text} ${word}`;
}

export function formatScore(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
}

export function asPoint(person: { lat: number | null; lng: number | null }): { lat: number; lng: number } | null {
  if (person.lat == null || person.lng == null) return null;
  return { lat: person.lat, lng: person.lng };
}

export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const radius = 6371;
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = ((b.lat - a.lat) * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * radius * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number): string {
  const rounded = Math.round(km * 10) / 10;
  return `${rounded.toFixed(1).replace('.', ',')} km in linea d'aria`;
}

export function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function currentMonth(now = new Date()): number {
  return Number(
    new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: rome }).format(now),
  );
}

function romeOffsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: rome,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(utcMs));
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(read('year'), read('month') - 1, read('day'), read('hour'), read('minute'));
  return (asUtc - utcMs) / 60000;
}

/** Interpreta una data italiana e un'ora di casa (Roma). Ritorna null se non è una data vera. */
export function parseItalianDateTime(date: string, time: string): string | null {
  const dayMatch = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const timeMatch = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!dayMatch || !timeMatch) return null;
  const day = Number(dayMatch[1]);
  const month = Number(dayMatch[2]);
  const year = Number(dayMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;

  let utc = Date.UTC(year, month - 1, day, hour, minute);
  utc -= romeOffsetMinutes(utc) * 60000;
  const check = new Date(utc);
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: rome,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(check);
  const [dd, mm, yyyy] = formatted.split('/');
  if (Number(dd) !== day || Number(mm) !== month || Number(yyyy) !== year) return null;
  const shown = new Intl.DateTimeFormat('en-GB', {
    timeZone: rome,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(check);
  const [hh, min] = shown.split(':');
  if (Number(hh) !== hour || Number(min) !== minute) return null;
  return check.toISOString();
}

export function parseHours(value: string): number | null {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d+(\.\d)?$/.test(normalized)) return null;
  const hours = Number(normalized);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return null;
  return hours;
}
