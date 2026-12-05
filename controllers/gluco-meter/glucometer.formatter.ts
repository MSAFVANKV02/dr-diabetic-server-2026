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
