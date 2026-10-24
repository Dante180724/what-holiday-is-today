//обязана ли функция CalendarPage() быть default async?

import { Suspense } from "react"
import { notFound } from "next/navigation"; 
import { MONTHS, isValidDay, normalizeDate, shiftDay } from "../../../../lib/dates"; 
import holidays from "../../../../data/holidays.json"; 


interface HolidayPageProps {
    params: Promise<{ '/[day]/[month]/[year]':string }>
}

export default function HolidayPage({params}:HolidayPageProps){
    //что дальше? функция по идее должна быть синхронной
    return (
        <main>
            <Suspense fallback={<p>Загружаем праздники...</p>}>
                {params.then(({ day, month, year }) => (
                    <HolidayPage day={day} month={month} year={year} />
                ))}
            </Suspense>
        </main>
    )
}