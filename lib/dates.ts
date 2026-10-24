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
