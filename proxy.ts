import { NextResponse, type NextRequest } from "next/server";
import { decodeSegment, parseRouteDate, holidayHref } from "./lib/dates";

// Канонизация URL праздников: proxy выполняется ДО рендера, поэтому redirect отсюда — настоящий
// HTTP 308 с заголовком Location (из page.tsx redirect уходит мягким — RSC-инструкцией при уже
// отданном shell, см. комментарий над HolidayPage).
// Невалидная дата или не наш формат URL → next(): страницу обслужит app/[day]/[month]/[year]
// со своим notFound() (мягкий 404: 200 + noindex).
export function proxy(request: NextRequest) {
  const parts = request.nextUrl.pathname.split("/").filter(Boolean);
  if (parts.length !== 3) return NextResponse.next();

  const [day, month, year] = parts.map(decodeSegment);
  if (day === null || month === null || year === null) return NextResponse.next();

  const parsed = parseRouteDate(day, month, year);
  if (parsed === null) return NextResponse.next();

  if (!parsed.canonical) {
    // Канонический URL фиксирован навечно → 308 Permanent Redirect (сильнейший сигнал для склейки дублей)
    return NextResponse.redirect(new URL(holidayHref(parsed.date), request.url), 308);
  }

  return NextResponse.next();
}

export const config = {
  // Ровно три корневых сегмента: /:day/:month/:year. Всё остальное (/, /_next/..., favicon) не входит.
  matcher: "/:day/:month/:year",
};
