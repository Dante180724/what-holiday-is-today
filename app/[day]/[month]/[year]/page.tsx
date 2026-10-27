//План на 27.10.2026: OG картинки, Vercel


import Link from "next/link"
import type {Metadata} from "next"
import { Podkova } from "next/font/google"
import { notFound } from "next/navigation";
import { shiftDay, parseRouteDate, holidayHref } from "../../../../utils/dates";
import { getHolidayName, getFullHolidayDate } from "../../../../utils/holidays";

export const instant = false

const podkova = Podkova({
    subsets: ["cyrillic", "latin"],
});

export async function generateMetadata({ params }: PageProps<'/[day]/[month]/[year]'>): Promise<Metadata> {
    const { day, month, year } = await params; // распаковываем промис, чтобы получить day/month/year
    const parsed = parseRouteDate({ day, month, year });
        if (!parsed){ 
            return { title: "Какой сегодня праздник?", description: "Похоже, такой даты не существует. Узнайте, какой праздник отмечается сегодня!" }
        }
        const date = parsed.date;
        return{
            
                title: `${getHolidayName(date)} — ${getFullHolidayDate(date)}`,
                description: `Праздник на ${getFullHolidayDate(date)} — ${getHolidayName(date)}. Узнайте, какой праздник отмечается в этот день!`
            
        }
    
}   

// Про redirect и 404: честные HTTP-ответы — в корневом proxy.ts, он выполняется до рендера и умеет
// NextResponse.redirect (настоящий 308 с Location) и rewrite на встроенный /_not-found (настоящий 404).
// notFound() здесь — запасной слой на случай, если proxy не выполнится: с cacheComponents shell
// отдаётся до его вызова (x-nextjs-postponed), поэтому он даёт мягкий 404 (200 + noindex), а не HTTP 404.
export default async function HolidayPage({params}:PageProps<'/[day]/[month]/[year]'>){
    
    const { day, month, year } = await params;
   
    const parsed = parseRouteDate({ day, month, year });
    if (!parsed) notFound();
    return (
        <main className="flex flex-1 flex-col items-center justify-center px-4 pt-10 pb-16">
            <HolidayView date={parsed.date} />
        </main>
    )
}

// Разбор и валидация URL уже сделаны в HolidayPage (canonical-check — в proxy.ts), вид принимает готовую date.
function HolidayView({ date }: { date: Date }) {
    
    const prev = shiftDay({ date, days: -1 });
    const next = shiftDay({ date, days: 1 });
   
    return (
        <article className={`w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-lg shadow-neutral-200/70 ${podkova.className}`}>
            <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">Праздники</p>
            <h1 className="mt-1 text-4xl font-bold text-neutral-800 sm:text-5xl">
                {getFullHolidayDate(date)}
            </h1>
            <div className="mt-6 rounded-xl bg-[#39ac31]/10 px-4 py-6">
                <p className="text-2xl font-semibold text-[#2f8f29]">{getHolidayName(date)}</p>
            </div>
            <nav className="mt-8 flex items-center justify-between flex-row gap-3">
                <Link href={holidayHref(prev)} className="rounded-full bg-[#39ac31] px-5 py-2.5 text-white transition-colors hover:bg-[#2f8f29]">
                    ← {getFullHolidayDate(prev)}
                </Link>
                <Link href="/" className=" rounded-full  px-5 py-2.5  text-white transition-colors bg-[#39ac31] hover:bg-[#2f8f29]"> На главную </Link>
                <Link href={holidayHref(next)} className="rounded-full bg-[#39ac31] px-5 py-2.5 text-white transition-colors hover:bg-[#2f8f29]">
                    {getFullHolidayDate(next)} →
                </Link>
            </nav>
        </article>
    );
}