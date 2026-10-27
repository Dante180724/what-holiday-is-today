import { NextResponse, type NextRequest } from "next/server";
import { decodeSegment, parseRouteDate, holidayHref } from "./utils/dates";

// Встроенный роут 404: реврайт на него отдаёт app/not-found.tsx с настоящим статусом HTTP 404.
const NOT_FOUND_ROUTE = "/_not-found";

// Канонизация URL праздников: proxy выполняется ДО рендера, поэтому отсюда и настоящий
// HTTP 308 с заголовком Location (из page.tsx redirect уходит мягким — RSC-инструкцией при уже
// отданном shell, см. комментарий над HolidayPage), и честный 404.
// Невалидная дата или не наш формат URL → rewrite на /_not-found: app/not-found.tsx отдаётся
// с реальным статусом 404 (реврайт внутренний — URL в адресной строке сохраняется).
// notFound() внутри страницы остаётся запасным слоем на случай, если proxy не выполнится.
export function proxy(request: NextRequest) {
  const parts = request.nextUrl.pathname.split("/").filter(Boolean);
  if (parts.length !== 3) return NextResponse.next();

  const [day, month, year] = parts.map(decodeSegment);
  if (day === null || month === null || year === null) {
    return NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url));
  }

  const parsed = parseRouteDate({ day, month, year });
  if (parsed === null) {
    return NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url));
  }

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
