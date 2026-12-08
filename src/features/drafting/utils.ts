import { OTHER_PREFIX, type DurationUnit, type Locale, type TokenSegment } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Shortcut dates offered by the start-date chips, relative to `now`. */
export function dateShortcuts(now = new Date()) {
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
  return {
    today: iso(now),
    nextMonday: iso(nextMonday),
    nextMonthFirst: iso(new Date(now.getFullYear(), now.getMonth() + 1, 1)),
  };
}

export const fmtDate = (v: string, locale: Locale): string =>
  v
    ? new Date(`${v}T00:00:00`).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

const DAYS_PER_UNIT: Record<DurationUnit, number> = { day: 1, week: 7, month: 30, year: 360 };

const UNIT_WORDS: Record<Locale, Record<DurationUnit, string>> = {
  en: { day: 'day', week: 'week', month: 'month', year: 'year' },
  id: { day: 'hari', week: 'minggu', month: 'bulan', year: 'tahun' },
};

/**
 * Reads a `<count>:<unit>` duration answer; either side may still be empty while the user picks.
 * A bare number comes from drafts saved when the question offered pills in one unit.
 */
export function parseDuration(
  raw = '',
  legacyUnit: DurationUnit = 'month',
): { count: string; unit: DurationUnit | '' } {
  if (/^\d+$/.test(raw)) return { count: raw, unit: legacyUnit };
  const [count = '', unit = ''] = raw.split(':');
  return { count, unit: unit in DAYS_PER_UNIT ? (unit as DurationUnit) : '' };
}

/** The contract length in months, or 0 until both parts are picked. */
export function durationMonths(raw = ''): number {
  const { count, unit } = parseDuration(raw);
  return count && unit ? (Number(count) * DAYS_PER_UNIT[unit]) / DAYS_PER_UNIT.month : 0;
}

/** Document wording such as "3 months" or "3 bulan"; empty until both parts are picked. */
export function fmtDuration(raw: string, locale: Locale, legacyUnit?: DurationUnit): string {
  const { count, unit } = parseDuration(raw, legacyUnit);
  if (!count || !unit) return '';
  const word = UNIT_WORDS[locale][unit];
  return `${count} ${word}${locale === 'en' && count !== '1' ? 's' : ''}`;
}

/** The free text of an "Others" answer, or null when the answer is not "Others". */
export const otherText = (raw = ''): string | null =>
  raw.startsWith(OTHER_PREFIX) ? raw.slice(OTHER_PREFIX.length) : null;

export const digits = (v: string): string => String(v).replace(/\D/g, '');

export const fmtNumber = (v: string): string => (v ? Number(v).toLocaleString('id-ID') : '');

export const fmtMoney = (v: string): string => `Rp ${fmtNumber(v)}`;

const TOKEN_RE = /\{\{(\w+)\}\}/g;

function splitTokens(text: string, bold: boolean): TokenSegment[] {
  const out: TokenSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    const at = match.index ?? 0;
    if (at > last) out.push({ kind: 'text', text: text.slice(last, at), bold });
    out.push({ kind: 'token', id: match[1], bold });
    last = at + match[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last), bold });
  return out;
}

/**
 * Splits a clause into literal runs and `{{field}}` tokens, honouring `**bold**` runs, so
 * the preview renders real React nodes instead of injected HTML.
 */
export function parseClause(text: string): TokenSegment[] {
  return text.split('**').flatMap((chunk, index) => splitTokens(chunk, index % 2 === 1));
}

/** Every token id a clause references. */
export const clauseTokens = (text: string): string[] =>
  [...text.matchAll(TOKEN_RE)].map((match) => match[1]);

/** Short date and time ("17 Nov, 14:05") for comments, versions and changes. */
export const fmtDateTime = (iso: string, locale: Locale): string =>
  new Date(iso).toLocaleString(locale === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
