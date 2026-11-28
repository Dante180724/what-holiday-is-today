import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseRouteDate } from "../../../../utils/dates";
import { getHolidayKey, getHolidayName, getFullHolidayDate } from "../../../../utils/holidays";

export const alt = "Какой сегодня праздник?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const podkovaBold = await readFile(join(process.cwd(), "src/assets/Podkova-Bold.ttf"));

export default async function Image({ params }: { params: Promise<{ day: string, month: string, year: string }> }) {
    const { day, month, year } = await params;
    const parsed = parseRouteDate({ day, month, year });
    if (!parsed) {
        return new Response(null, { status: 404 });
    }
    const date = parsed.date;

    // TODO: заглушка src/assets/holidays/02-07.png — заменить на настоящую иллюстрацию для Дня Рождения Сенсея
    const bgBuffer = await readFile(join(process.cwd(), "src/assets/holidays", `${getHolidayKey(date)}.png`)).catch(() => null);

    const hasBg = bgBuffer !== null;
    const palette = hasBg
        ? { label: "rgba(255,255,255,0.7)", date: "#ffffff", pillBg: "rgba(255,255,255,0.92)", pillText: "#2f8f29", footer: "rgba(255,255,255,0.6)" }
        : { label: "#737373", date: "#262626", pillBg: "#39ac311a", pillText: "#2f8f29", footer: "#a3a3a3" };

    return new ImageResponse(
        (
            <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: hasBg ? "#111111" : "#ffffff", fontFamily: "Podkova", padding: "60px 80px" }}>
                {hasBg && <img alt="" src={`data:image/png;base64,${bgBuffer.toString("base64")}`} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />}
                {hasBg && <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, backgroundColor: "rgba(17,17,17,0.45)" }} />}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
                    <div style={{ fontSize: 30, letterSpacing: 8, color: palette.label }}>ПРАЗДНИКИ</div>
                    <div style={{ marginTop: 20, fontSize: 96, color: palette.date }}>{getFullHolidayDate(date)}</div>
                    <div style={{ marginTop: 48, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: palette.pillBg, borderRadius: 24, padding: "24px 48px", maxWidth: 1040 }}>
                        <div style={{ fontSize: 60, color: palette.pillText, textAlign: "center", maxWidth: 1040 }}>{getHolidayName(date)}</div>
                    </div>
                    <div style={{ marginTop: 56, fontSize: 32, color: palette.footer }}>какой сегодня праздник?</div>
                </div>
            </div>
        ),
        { ...size, fonts: [{ name: "Podkova", data: podkovaBold, weight: 700, style: "normal" }] }
    );
}
