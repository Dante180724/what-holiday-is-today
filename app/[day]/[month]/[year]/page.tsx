//План на 26.10.2026: исправить баги из комментариев ниже, доелать OG картинки, задеплоить на Vercel


import { Suspense } from "react"
import Link from "next/link"
import type {Metadata} from "next"
import { Podkova } from "next/font/google"
import { notFound } from "next/navigation"; 
import { MONTHS, isValidDay, normalizeDate, shiftDay } from "../../../../lib/dates"; 
import holidaysJson from "../../../../data/holidays.json"; 
import { AUTO_HOLIDAYS } from "../../../../data/AutoHolidays";


const holidays: Record<string, {name: string, egg?: boolean}> = holidaysJson

const podkova = Podkova({
    subsets: ["cyrillic", "latin"],
});

export async function generateMetadata({ params }: PageProps<'/[day]/[month]/[year]'>): Promise<Metadata> {
    const { day, month, year } = await params; // распаковываем промис, чтобы получить day/month/year
    const date = parseRouteDate(day, month, year);
        if (!date){ 
            return { title: "Какой сегодня праздник?}", description: "Похоже, такой даты не существует. Узнайте, какой праздник отмечается сегодня!" }
        }
        return{
            
                title: `${getHolidayName(date)} — ${getFullHollidayDate(date)}`,
                description: `Праздник на ${getFullHollidayDate(date)} — ${getHolidayName(date)}. Узнайте, какой праздник отмечается в этот день!`
            
        }
    
}   

// Страница роута: каркас отдаёт сразу, распаковку params (runtime-данные) держит в слоте под Suspense
export default function HolidayPage({params}:PageProps<'/[day]/[month]/[year]'>){
    return (
        <main className="flex flex-1 flex-col items-center justify-center px-4 pt-10 pb-16">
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
// ВАЖНО: нужно поправить валидацию таким образом, чтобы числовые значения месяцев тоже вели на страницу праздника (не только "/1/января/2026", но и "/1/1/2026" → "/1/января/2026")
// ВАЖНО Х2: год должен приниматься как четырехзначное число(2026), так и как двухзначное(26) → 2026. Но не 202, 2, 0. (т.е. только 2 или 4 цифры)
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


// Собирает href для Link из даты: /29/октября/2026/ — месяц в родительном падеже, как ждёт роут
function holidayHref(date: Date): string {
    return `/${date.getDate()}/${MONTHS[date.getMonth()].genitive}/${date.getFullYear()}`;
}

function getHolidayName(date: Date): string {
    const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const found = holidays[key];         
    return( found ? found.name : AUTO_HOLIDAYS[(date.getDate() + date.getMonth() + date.getFullYear()) % AUTO_HOLIDAYS.length]) 
}

function getFullHollidayDate(date: Date): string {
    return `${date.getDate()} ${MONTHS[date.getMonth()].genitive} ${date.getFullYear()}`;
}

// Рабочая лошадка рендера: невалидная дата → notFound (404); валидная → карточка + навигация вчера/завтра
function HolidayView({ day, month, year }: { day: string; month: string; year: string }) {
    const date = parseRouteDate(day, month, year);
    if (!date) notFound();

    const normalized = normalizeDate(date);
    if (!normalized) notFound();

    const prev = shiftDay(date, -1);
    const next = shiftDay(date, 1);
   
    return (
        <article className={`w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-lg shadow-neutral-200/70 ${podkova.className}`}>
            <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">Праздники</p>
            <h1 className="mt-1 text-4xl font-bold text-neutral-800 sm:text-5xl">
                {getFullHollidayDate(date)}
            </h1>
            <div className="mt-6 rounded-xl bg-[#39ac31]/10 px-4 py-6">
                <p className="text-2xl font-semibold text-[#2f8f29]">{getHolidayName(date)}</p>
            </div>
            <nav className="mt-8 flex items-center justify-between flex-row gap-3">
                <Link href={holidayHref(prev)} className="rounded-full bg-[#39ac31] px-5 py-2.5 text-white transition-colors hover:bg-[#2f8f29]">
                    ← {getFullHollidayDate(prev)}
                </Link>
                <Link href="/" className=" rounded-full  px-5 py-2.5  text-white transition-colors bg-[#39ac31] hover:bg-[#2f8f29]"> На главную </Link>
                <Link href={holidayHref(next)} className="rounded-full bg-[#39ac31] px-5 py-2.5 text-white transition-colors hover:bg-[#2f8f29]">
                    {getFullHollidayDate(next)} →
                </Link>
            </nav>
        </article>
    );
}