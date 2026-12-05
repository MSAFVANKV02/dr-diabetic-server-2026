export type DateInput = string | number | Date | null | undefined;

export interface FormatOptions {
  timeZone?: string; // default: DEFAULT_TIMEZONE
  fallback?: string; // returned for invalid input, default "-"
  locale?: string;   // default "en-IN"
}

export const DEFAULT_TIMEZONE = "Asia/Kolkata";
const DEFAULT_LOCALE = "en-IN";

const pad = (n: number) => String(n).padStart(2, "0");

// ---------- Core helpers ----------

export const toDate = (input: DateInput): Date | null => {
  if (input === null || input === undefined || input === "") return null;
  const d = input instanceof Date ? input : new Date(input);
  return isNaN(d.getTime()) ? null : d;
};

/** Returns a valid IANA timezone, or the default if the value is missing or invalid. */
export const resolveTimeZone = (tz?: unknown): string => {
  if (typeof tz !== "string" || !tz.trim()) return DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIMEZONE;
  }
};

const getParts = (date: Date, timeZone: string, locale: string) => {
  const raw = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const p = Object.fromEntries(raw.map((x) => [x.type, x.value]));
  const name = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...o }).format(date);

  const hour24 = Number(p.hour);
  const hour12 = hour24 % 12 || 12;

  return {
    YYYY: p.year,
    YY: p.year.slice(-2),
    MMMM: name({ month: "long" }),
    MMM: name({ month: "short" }),
    MM: p.month,
    M: String(Number(p.month)),
    DD: p.day,
    D: String(Number(p.day)),
    dddd: name({ weekday: "long" }),
    ddd: name({ weekday: "short" }),
    HH: pad(hour24),
    H: String(hour24),
    hh: pad(hour12),
    h: String(hour12),
    mm: p.minute,
    ss: p.second,
    A: hour24 >= 12 ? "PM" : "AM",
  };
};

// ---------- Token formatter ----------
// Tokens: YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm ss A
const TOKEN_REGEX = /YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|ss|A/g;

export const formatDate = (
  input: DateInput,
  pattern = "DD/MM/YYYY",
  opts: FormatOptions = {}
): string => {
  const { timeZone, fallback = "-", locale = DEFAULT_LOCALE } = opts;
  const date = toDate(input);
  if (!date) return fallback;
  const parts = getParts(date, resolveTimeZone(timeZone), locale);
  return pattern.replace(TOKEN_REGEX, (t) => parts[t as keyof typeof parts]);
};

// ---------- Shortcuts ----------

export const formatTime = (input: DateInput, opts?: FormatOptions) =>
  formatDate(input, "hh:mm A", opts); // 08:30 AM

export const formatTime24 = (input: DateInput, opts?: FormatOptions) =>
  formatDate(input, "HH:mm", opts); // 08:30

export const formatDateTime = (input: DateInput, opts?: FormatOptions) =>
  formatDate(input, "DD MMM YYYY, hh:mm A", opts); // 05 Dec 2026, 08:30 AM

/** For date-only values stored at midnight UTC (e.g. readingDate). Always uses UTC. */
export const formatDateOnly = (
  input: DateInput,
  pattern = "DD/MM/YYYY",
  opts: Omit<FormatOptions, "timeZone"> = {}
) => formatDate(input, pattern, { ...opts, timeZone: "UTC" });

// ---------- Extractors ----------

export const getDatePart = (input: DateInput, opts?: FormatOptions) =>
  formatDate(input, "YYYY-MM-DD", opts); // 2026-12-05

export const getTimePart = (input: DateInput, opts?: FormatOptions) =>
  formatDate(input, "HH:mm", opts); // 08:30

export const getDateTimeParts = (input: DateInput, opts?: FormatOptions) => {
  const date = toDate(input);
  if (!date) return null;
  const [year, month, day, hour, minute, second] = formatDate(
    date,
    "YYYY-MM-DD-HH-mm-ss",
    opts
  )
    .split("-")
    .map(Number);
  return { year, month, day, hour, minute, second };
};

// ---------- Build a UTC Date from local date + time in a timezone ----------

const tzOffsetMs = (utcMs: number, timeZone: string): number => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(utcMs))
      .map((x) => [x.type, x.value])
  );
  const asUtc = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour),
    Number(p.minute),
    Number(p.second)
  );
  return asUtc - utcMs;
};

/**
 * zonedToUtc("2026-12-05", "08:30", "Asia/Kolkata")
 *   -> Date for 2026-12-05T03:00:00.000Z (08:30 in IST)
 */
export const zonedToUtc = (
  dateStr: string, // YYYY-MM-DD
  timeStr: string, // HH:mm
  timeZone: string
): Date | null => {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const t = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr);
  if (!d || !t) return null;

  const guess = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
  let utc = guess - tzOffsetMs(guess, timeZone);
  utc = guess - tzOffsetMs(utc, timeZone); // second pass handles DST edges

  const result = new Date(utc);
  return isNaN(result.getTime()) ? null : result;
};