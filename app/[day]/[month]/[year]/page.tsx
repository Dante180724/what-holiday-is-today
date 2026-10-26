//План на 26.10.2026: доделать OG картинки, задеплоить на Vercel (валидация дат закрыта)


import Link from "next/link"
import type {Metadata} from "next"
import { Podkova } from "next/font/google"
import { notFound, redirect } from "next/navigation"; 
import { MONTHS, isValidDay, normalizeDate, shiftDay, parseDaySegment, monthIndexFromSegment, expandYearSegment } from "../../../../lib/dates"; 
import holidaysJson from "../../../../data/holidays.json"; 
import { AUTO_HOLIDAYS } from "../../../../data/AutoHolidays";


const holidays: Record<string, {name: string, egg?: boolean}> = holidaysJson

const podkova = Podkova({
    subsets: ["cyrillic", "latin"],
});

export async function generateMetadata({ params }: PageProps<'/[day]/[month]/[year]'>): Promise<Metadata> {
    const { day, month, year } = await params; // распаковываем промис, чтобы получить day/month/year
    const parsed = parseRouteDate(day, month, year);
        if (!parsed){ 
            return { title: "Какой сегодня праздник?}", description: "Похоже, такой даты не существует. Узнайте, какой праздник отмечается сегодня!" }
        }
        const date = parsed.date;
        return{
            
                title: `${getHolidayName(date)} — ${getFullHollidayDate(date)}`,
                description: `Праздник на ${getFullHollidayDate(date)} — ${getHolidayName(date)}. Узнайте, какой праздник отмечается в этот день!`
            
        }
    
}   

// Страница роута: каркас отдаёт сразу, распаковку params (runtime-данные) держит в слоте под Suspense
export default async function HolidayPage({params}:PageProps<'/[day]/[month]/[year]'>){
    const { day, month, year } = await params;
   
    const parsed = parseRouteDate(day, month, year);
    if (!parsed) notFound();
    if (!parsed.canonical) redirect(holidayHref(parsed.date));
    return (
        <main className="flex flex-1 flex-col items-center justify-center px-4 pt-10 pb-16">
                    <HolidayView day={day} month={month} year={year} />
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

// Пробует собрать дату из строк URL: decode → числа → месяц по номеру или genitive → рамки валидации. Не собралась → null.
// date — развёрнутая дата; canonical — URL уже в виде /29/октября/2026/ (месяц словом, год 4 цифрами), неканоничные варианты редиректятся
function parseRouteDate(day: string, month: string, year: string): { date: Date; canonical: boolean } | null {
    const decodedDay = decodeSegment(day);
    const decodedMonth = decodeSegment(month);
    const decodedYear = decodeSegment(year);
    if (decodedDay === null || decodedMonth === null || decodedYear === null) return null;

    const dayNum = parseDaySegment(decodedDay);
    const monthIndex = monthIndexFromSegment(decodedMonth);
    const yearNum = expandYearSegment(decodedYear);
    if (dayNum === null || monthIndex === null || yearNum === null) return null;
    if (!isValidDay(dayNum, monthIndex, yearNum)) return null;

    const canonical = decodedDay === String(dayNum) &&decodedMonth === MONTHS[monthIndex].genitive && decodedYear === String(yearNum);
    return { date: new Date(yearNum, monthIndex, dayNum), canonical };
}


// Собирает href из даты для Link и redirect: месяц в родительном падеже и percent-кодирован —
// заголовок Location принимает только ASCII; роут на входе декодирует сегмент обратно через decodeSegment
function holidayHref(date: Date): string {
    return `/${date.getDate()}/${encodeURIComponent(MONTHS[date.getMonth()].genitive)}/${date.getFullYear()}`;
}

function getHolidayName(date: Date): string {
    const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const found = holidays[key];         
    return( found ? found.name : AUTO_HOLIDAYS[(date.getDate() + date.getMonth() + date.getFullYear()) % AUTO_HOLIDAYS.length]) 
}

function getFullHollidayDate(date: Date): string {
    return `${date.getDate()} ${MONTHS[date.getMonth()].genitive} ${date.getFullYear()}`;
}

// Рабочая лошадка рендера: невалидная дата → notFound (404); неканоничный URL (/1/1/2026, /29/октября/26) → redirect на каноничный; валидная → карточка + навигация вчера/завтра
function HolidayView({ day, month, year }: { day: string; month: string; year: string }) {
    const parsed = parseRouteDate(day, month, year);
    if (!parsed) notFound();
    if (!parsed.canonical) redirect(holidayHref(parsed.date));

    const date = parsed.date;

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