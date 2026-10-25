
import { Suspense } from "react"
import { notFound } from "next/navigation"; 
import { MONTHS, isValidDay, normalizeDate, shiftDay } from "../../../../lib/dates"; 
import holidays from "../../../../data/holidays.json"; 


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

function decodeSegment(value: string): string | null {
    try {
        return decodeURIComponent(value);
    } catch {
        return null;
    }
}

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


//временная заглушка
function HolidayView({ day, month, year }: { day: string; month: string; year: string }) {
    const date = parseRouteDate(day, month, year);
    if (!date) notFound();

    const normalized = normalizeDate(date);
    if (!normalized) notFound();

    return <div>скоро тут будет праздник</div>
}