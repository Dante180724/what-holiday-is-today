import Link from "next/link";
import { Podkova } from "next/font/google";
import { TodayCard } from "./components/today-card";

const podkova = Podkova({
    subsets: ["cyrillic", "latin"],
});

export default function Home() {
    return (
        <main className="flex items-center justify-center px-4 pt-10 pb-16 flex-1 flex-col">
            <article className="w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-lg shadow-neutral-200/70">
                <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
                    Календарь праздников
                </p>
                <h1 className={`mt-1 text-4xl font-bold text-neutral-800 sm:text-5xl ${podkova.className}`}>
                    Какой сегодня праздник?
                </h1>
                <p className="mt-3 text-neutral-500">
                    Выбирайте любой день - и узнаете, что за праздник прячется в календаре.
                </p>
                <TodayCard />
                <p className="mt-8 text-neutral-500">
                    Любопытно про другой день? Наберите в адресной строке дату, например:{" "}
                    <Link href="/14/февраля/2026" className="font-medium text-[#2f8f29] hover:underline">
                        /14/февраля/2026
                    </Link>
                </p>
            </article>
        </main>
    );
}
