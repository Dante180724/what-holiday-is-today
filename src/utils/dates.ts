// lib/dates.ts

export type NormalizedDate = { day: number, month: string, year: number };

interface DateParts {
  day: number;
  monthIndex: number;
  year: number;
}

interface DateShift {
  date: Date;
  days: number;
}

interface RouteDateSegments {
  day: string;
  month: string;
  year: string;
}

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

export function isValidDay({ day, monthIndex, year }: DateParts): boolean {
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

// Парсит сегмент месяца: 1-2 цифры ("1", "01") → индекс 0-11; иначе месяц ищется по genitive или name
// регистронезависимо ("Октября" и "октябрь" тоже распознаются); каноничность проверяется отдельно в
// parseRouteDate — канон строго родительный, именительный даёт canonical: false, и proxy.ts уводит
// настоящий 308 на канонический URL
export function monthIndexFromSegment(decoded: string): number | null {
  if (/^\d{1,2}$/.test(decoded)) {
    const num = Number(decoded);
    return num >= 1 && num <= 12 ? num - 1 : null;
  }
  const query = decoded.toLowerCase();
  const index = MONTHS.findIndex((m) => m.genitive === query || m.name === query);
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

export function shiftDay({ date, days }: DateShift): Date {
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

// Раскодирует percent-кодировку URL-сегмента (кириллица месяца из браузера); битая последовательность → null
export function decodeSegment(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}



// Пробует собрать дату из трёх строк URL (сегменты day/month/year): decode → числа → месяц по номеру или genitive → рамки валидации. Не собралось → null.
// date — развёрнутая дата; canonical — URL уже в виде /29/октября/2026 (месяц словом, год 4 цифрами), неканоничные варианты редиректятся
export function parseRouteDate({ day, month, year }: RouteDateSegments): { date: Date; canonical: boolean } | null {
  const decodedDay = decodeSegment(day);
  const decodedMonth = decodeSegment(month);
  const decodedYear = decodeSegment(year);
  if (decodedDay === null || decodedMonth === null || decodedYear === null) return null;

  const dayNum = parseDaySegment(decodedDay);
  const monthIndex = monthIndexFromSegment(decodedMonth);
  const yearNum = expandYearSegment(decodedYear);
  if (dayNum === null || monthIndex === null || yearNum === null) return null;
  if (!isValidDay({ day: dayNum, monthIndex, year: yearNum })) return null;

  const canonical = decodedDay === String(dayNum) && decodedMonth === MONTHS[monthIndex].genitive && decodedYear === String(yearNum);
  return { date: new Date(yearNum, monthIndex, dayNum), canonical };
}

// Собирает href из даты для Link и redirect: месяц в родительном падеже и percent-кодирован —
// заголовок Location принимает только ASCII; роут на входе декодирует сегмент обратно через decodeSegment
export function holidayHref(date: Date): string {
  return `/${date.getDate()}/${encodeURIComponent(MONTHS[date.getMonth()].genitive)}/${date.getFullYear()}`;
}
