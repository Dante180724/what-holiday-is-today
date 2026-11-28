<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Правила

Обязательные правила работы с кодом — в `rules.md`: структура проекта, стек, безопасность, масштабируемость, отсутствие мёртвого кода, lint, тесты, актуальность документации. Соблюдать наравне с этим файлом.

## Проект

Учебный сайт «какой сегодня праздник»: Next.js 16.4 (App Router), TypeScript strict, Tailwind v4. UI, данные и URL — на русском.

## Команды и проверка

- `npm run dev` / `build` / `start`; `npm run lint` / `npm run lint:fix` (ESLint 9, flat-конфиг `eslint.config.mjs`)
- Скриптов `typecheck` и `test` в `package.json` нет:
  - типы: `npx tsc --noEmit`
  - тесты: смоук-скрипты через `node -e` + `import(pathToFileURL('src/utils/dates.ts'))` — локальный Node 26 исполняет `.ts` напрямую, без сборки
- Порядок проверки правок: lint → tsc → смоук (если тронута логика дат)

## Известный baseline tsc

По состоянию на 27.10.2026 `npx tsc --noEmit` проходит чисто (ошибки пустых файлов-конвенций роута из 24.10 чинились заполнением `layout.tsx`/`not-found.tsx`).

## Архитектура и договорённости

- Исходники лежат в `src/`: `src/app/`, `src/utils/`, `src/data/`, `src/assets/`, `src/proxy.ts`.
- Роут `src/app/[day]/[month]/[year]/` — страницы праздников по URL вида `/29/октября/2026/`: месяц в **родительном падеже**. `page.tsx` пока стаб.
- Валидация даты — два слоя. Основной: `src/proxy.ts` выполняется до рендера — `decodeSegment` → `parseRouteDate` (числа → месяц по номеру или `name`/`genitive` из `MONTHS` в `src/utils/dates.ts` → `isValidDay`); невалидное → rewrite на встроенный `/_not-found` (настоящий HTTP 404, URL в адресной строке сохраняется), неканоничное → 308 на каноничный URL через `holidayHref`. Запасной: `page.tsx` сам зовёт `parseRouteDate` и `notFound()` — с `cacheComponents` shell отдаётся до вызова, поэтому там мягкий 404 (200 + noindex).
- `src/app/not-found.tsx` — единая кастомная 404-страница (гифка пещерного человека): её отдаёт и сам роутер для несопоставимых путей, и rewrite из `src/proxy.ts` для невалидных дат.
- `src/data/holidays.json` — справочник: ключ `"MM-DD"` **с ведущими нулями** (`"02-14"`), значение `{ name, egg? }`. При сборке ключа из чисел паддить оба (`padStart(2, '0')`). `egg: true` — пасхалки, которые скоро получат особую подачу; пока выводятся как обычные праздники (02-07 → «День Рождения Сенсея»).
- Общее имя праздника и дум-строка живут в `src/utils/holidays.ts` (`getHolidayName`, `getFullHolidayDate`) — их используют и страница, и `generateMetadata`, и OG-картинка.
- `src/app/[day]/[month]/[year]/opengraph-image.tsx` — динамическая OG-картинка 1200×630 через `next/og` (satori): только inline-стили + flexbox (Tailwind/`next/font` там недоступны), шрифт — сырой TTF `src/assets/Podkova-Bold.ttf`, читаемый на уровне модуля; невалидная дата → `Response` 404.
- Фон OG-картинки по конвенции: файл `src/assets/holidays/MM-DD.png` (ключ собирается `getHolidayKey` из `src/utils/holidays.ts`, ведущие нуля обязательны). Файл есть → он фон (absolute `<img>` + тёмный оверлей, светлые тексты); файла нет → белый лейаут. Чтение — request-time внутри `Image()` (зависит от params), не на уровне модуля. JSON-правки не нужны; пока формат строго `.png` (satori декодирует png/jpeg/gif/webp/svg, но конвенцию держим одной), выход OG всегда png. В `02-07.png` сейчас заглушка — ждёт настоящую иллюстрацию.
- `src/app/page.tsx` — главная с карточкой сегодняшнего праздника и примером URL другой даты.

## Конвенции кода

- `export default` — только файлы-конвенции `src/app/**` (`page`, `layout`, `not-found`, …); `async` — только при реальном `await` внутри. `src/utils/` — именованные синхронные экспорты: ни default, ни async.
- Next 16: `params`/`searchParams` — Promise; в Server Components — `const { day, month, year } = await params`, в клиентских — `use(params)`.
- `next.config.ts` включает `cacheComponents` и `partialPrefetching` — семантика кэша/пререндера отличается от Next ≤15; детали в `node_modules/next/dist/docs/01-app/`.
- Tailwind v4 подключён не через PostCSS, а правилом `@tailwindcss/turbopack` в `next.config.ts`; конфигурация стилей — в `src/app/globals.css` (tailwind.config не искать).
