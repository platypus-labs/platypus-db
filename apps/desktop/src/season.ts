// The holidays the platypus dresses up for, by the user's local date.
export type Season = "newyear" | "christmas" | "carnival" | "easter" | "halloween";

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);
const shift = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Easter Sunday of a Gregorian year (the anonymous Gregorian algorithm). */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  return day(year, month, ((h + l - 7 * m + 114) % 31) + 1);
}

/** Each season with its first and last day, both included; the first match wins, so New
 *  Year's Eve and Day win over Christmas, which runs from 8 December to Epiphany. */
function seasons(year: number): [Season, Date, Date][] {
  const sunday = easter(year);
  return [
    ["newyear", day(year - 1, 12, 31), day(year, 1, 1)],
    ["newyear", day(year, 12, 31), day(year + 1, 1, 1)],
    ["christmas", day(year - 1, 12, 8), day(year, 1, 6)],
    ["christmas", day(year, 12, 8), day(year + 1, 1, 6)],
    // From the Thursday before the last week of Carnival to Shrove Tuesday.
    ["carnival", shift(sunday, -59), shift(sunday, -47)],
    // From Palm Sunday to Easter Monday.
    ["easter", shift(sunday, -7), shift(sunday, 1)],
    ["halloween", day(year, 10, 24), day(year, 11, 1)],
  ];
}

/** The season of a date, or null on an ordinary day. */
export function seasonOf(date: Date): Season | null {
  const today = day(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return seasons(today.getFullYear()).find(([, from, to]) => from <= today && today <= to)?.[0] ?? null;
}
