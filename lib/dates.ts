// lib/dates.ts

export type NormalizedDate = { day: number, month: string, year: number };

export const MONTHS = [
  { name: 'январь', genitive: 'января' },
  { name: 'февраль', genitive: 'февраля' },
  { name: 'март', genitive: 'марта' },
  { name: 'апрель', genitive: 'апреля' },
  { name: 'май', genitive: 'мая' },
  { name: 'июнь', genitive: 'июня' },
  { name: 'июль', genitive: 'июля' },
  { name: 'август', genitive: 'августа' },
  { name: 'сентябрь', genitive: 'сентября' },
  { name: 'октябрь', genitive: 'октября' },
  { name: 'ноябрь', genitive: 'ноября' },
  { name: 'декабрь', genitive: 'декабря' },
];

export function isValidDay(day: number, monthIndex: number, year: number): boolean {
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Проверка на високосный год
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);

  // Установка количества дней для февраля
  if (isLeapYear) {
    monthDays[1] = 29;
  }

  // Проверка на существование дня в месяце
  return day >= 1 && day <= monthDays[monthIndex];
}

export function normalizeDate(date: Date): NormalizedDate | null {
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getFullYear();
  const month = MONTHS[date.getMonth()].name;
  const day = date.getDate();

  return { year, month, day };
}

// Парсит сегмент дня из URL: только 1-2 цифры ("1", "29"); "1e1", "1.0", " 1" → null
export function parseDaySegment(decoded: string): number | null {
  if (!/^\d{1,2}$/.test(decoded)) return null;
  return Number(decoded);
}

// Парсит сегмент месяца: 1-2 цифры ("1", "01") → индекс 0-11; иначе месяц ищется по genitive
export function monthIndexFromSegment(decoded: string): number | null {
  if (/^\d{1,2}$/.test(decoded)) {
    const num = Number(decoded);
    return num >= 1 && num <= 12 ? num - 1 : null;
  }
  const index = MONTHS.findIndex((m) => m.genitive === decoded);
  return index === -1 ? null : index;
}

// Парсит сегмент года: 4 цифры → как есть (в рамках 1900-2100); 2 цифры → всегда 2000+yy ("26" → 2026, "99" → 2099); остальное ("202", "0", "02026") → null
export function expandYearSegment(decoded: string): number | null {
  if (/^\d{4}$/.test(decoded)) {
    const num = Number(decoded);
    return num >= 1900 && num <= 2100 ? num : null;
  }
  if (/^\d{2}$/.test(decoded)) {
    return 2000 + Number(decoded);
  }
  return null;
}

export function shiftDay(date: Date, days: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const newDay = day + days;
  const newDate = new Date(year, month, newDay)

  if (isNaN(newDate.getTime())) {
  throw new Error("Неверная дата после сдвига");
  }

  
  return newDate;
}
