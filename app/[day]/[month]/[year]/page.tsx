
import { Suspense } from "react"
import { notFound } from "next/navigation"; 
import { MONTHS, isValidDay, normalizeDate, shiftDay } from "../../../../lib/dates"; 
import holidays from "../../../../data/holidays.json"; 



// Страница роута: каркас отдаёт сразу, распаковку params (runtime-данные) держит в слоте под Suspense
export default function HolidayPage({params}:PageProps<'/[day]/[month]/[year]'>){
    return (
        <main>
            <Suspense fallback={<p>Загружаем праздники...</p>}>
                {params.then(({ day, month, year }) => (
                    <HolidayView day={day} month={month} year={year} />
                ))}
            </Suspense>
        </main>
    )
}

// Раскодирует percent-кодировку URL-сегмента (кириллицу месяца из браузера); битая последовательность → null
function decodeSegment(value: string): string | null {
    try {
        return decodeURIComponent(value);
    } catch {
        return null;
    }
}

// Пробует собрать дату из строк URL: decode → числа → месяц по genitive → рамки валидации. Не собралась → null
function parseRouteDate(day: string, month: string, year: string): Date | null {
    const decodedDay = decodeSegment(day);
    const decodedMonth = decodeSegment(month);
    const decodedYear = decodeSegment(year);
    if (decodedDay === null || decodedMonth === null || decodedYear === null) return null;

    const dayNum = Number(decodedDay);
    const yearNum = Number(decodedYear);
    const monthIndex = MONTHS.findIndex((m) => m.genitive === decodedMonth);

    if (!Number.isInteger(dayNum) || !Number.isInteger(yearNum)) return null;
    if (monthIndex === -1) return null;
    if (yearNum < 1900 || yearNum > 2100) return null;
    if (!isValidDay(dayNum, monthIndex, yearNum)) return null;

    return new Date(yearNum, monthIndex, dayNum);
}

// Рабочая лошадка рендера: невалидная дата → notFound (404); валидная → карточка праздника (пока заглушка)
function HolidayView({ day, month, year }: { day: string; month: string; year: string }) {
    const date = parseRouteDate(day, month, year);
    if (!date) notFound();

    const normalized = normalizeDate(date);
    if (!normalized) notFound();

    const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    
   
    return <div>скоро тут будет праздник</div>
}