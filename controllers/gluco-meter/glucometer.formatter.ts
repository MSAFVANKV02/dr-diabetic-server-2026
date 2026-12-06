import {
  formatDateOnly,
  formatTime,
  formatTime24,
  formatDateTime,
  getDatePart,
  getTimePart,
} from "../../utils/date/dateFormatter.js";

export const formatGlucoseReading = (reading: any, timeZone: string) => ({
  ...reading, // raw readingDate / readingTime stay for sorting and filtering

  formatted: {
    // readingDate is date-only, so always format it in UTC
    date: formatDateOnly(reading.readingDate, "DD MM YYYY"),
    dateSlash: formatDateOnly(reading.readingDate, "DD/MM/YYYY"),
    dateShort: formatDateOnly(reading.readingDate, "DD MMM YYYY"),
    dateLong: formatDateOnly(reading.readingDate, "dddd, D MMMM YYYY"),

    // readingTime is a real instant, so use the user's timezone
    time: formatTime(reading.readingTime, { timeZone }),
    time24: formatTime24(reading.readingTime, { timeZone }),
    dateTime: formatDateTime(reading.readingTime, { timeZone }),
  },

  inputValues: {
    date: getDatePart(reading.readingDate, { timeZone: "UTC" }),
    time: getTimePart(reading.readingTime, { timeZone }),
  },
});


export const normalizeTime = (t: string): string | null => {
  const m = /^(\d{1,2}):(\d{2})\s*([AaPp][Mm])?$/.exec(t.trim());
  if (!m) return null;
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap) {
    if (h < 1 || h > 12) return null;
    if (ap === "PM" && h !== 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
  }
  if (h > 23) return null;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};