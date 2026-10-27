import { MONTHS } from "./dates";
import holidaysJson from "../data/holidays.json";
import { AUTO_HOLIDAYS } from "../data/AutoHolidays";

const holidays: Record<string, { name: string, egg?: boolean }> = holidaysJson;

// TODO(egg): egg: true пока не влияет на подачу (страница и OG показывают name как у обычного праздника) — придумать особую плашку/фон для пасхалок
export function getHolidayName(date: Date): string {
  const found = holidays[getHolidayKey(date)];
  return found ? found.name : AUTO_HOLIDAYS[(date.getDate() + date.getMonth() + date.getFullYear()) % AUTO_HOLIDAYS.length];
}

export function getHolidayKey(date: Date): string {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getFullHolidayDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()].genitive} ${date.getFullYear()}`;
}
