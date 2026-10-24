<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Проект

Учебный сайт «какой сегодня праздник»: Next.js 16.4 (App Router), TypeScript strict, Tailwind v4. UI, данные и URL — на русском.

## Команды и проверка

- `npm run dev` / `build` / `start`; `npm run lint` / `npm run lint:fix` (ESLint 9, flat-конфиг `eslint.config.mjs`)
- Скриптов `typecheck` и `test` в `package.json` нет:
  - типы: `npx tsc --noEmit`
  - тесты: смоук-скрипты через `node -e` + `import(pathToFileURL('lib/dates.ts'))` — локальный Node 26 исполняет `.ts` напрямую, без сборки
- Порядок проверки правок: lint → tsc → смоук (если тронута логика дат)

## Известный baseline tsc (на 24.10.2026)

`npx tsc --noEmit` падает (exit 2) двумя ошибками в `.next/dev/types/validator.ts`: пустой `app/[day]/[month]/[year]/layout.tsx` («is not a module») и `__InvalidParamMatchingKeys`. Это сгенерированный Next валидатор — ошибки pre-existing, не приписывай их своим правкам. Рядом ещё одна пустая заготовка `not-found.tsx`. Чинится заполнением или удалением пустых файлов-конвенций роута.

## Архитектура и договорённости

- Роут `app/[day]/[month]/[year]/` — страницы праздников по URL вида `/29/октября/2026/`: месяц в **родительном падеже**. `page.tsx` пока стаб.
- Согласованный поток валидации в странице роута: строки из `params` → числа → `isValidDay(day, monthIndex, year)` → не прошло — `notFound()` → `new Date(year, monthIndex, day)` → `normalizeDate()`. `monthIndex` ищется по `genitive` в `MONTHS` (`lib/dates.ts`); `findIndex → -1` — тоже невалидный месяц.
- `data/holidays.json` — справочник: ключ `"MM-DD"` **с ведущими нулями** (`"02-14"`), значение `{ name, egg? }`. При сборке ключа из чисел паддить оба (`padStart(2, '0')`). `egg: true` — пасхалки (`name: "secret"`), обрабатывать отдельно от обычных праздников.
- `app/page.tsx` — пока дефолтный шаблон create-next-app (главную ещё не делали).

## Конвенции кода

- `export default` — только файлы-конвенции `app/**` (`page`, `layout`, `not-found`, …); `async` — только при реальном `await` внутри. `lib/` — именованные синхронные экспорты: ни default, ни async.
- Next 16: `params`/`searchParams` — Promise; в Server Components — `const { day, month, year } = await params`, в клиентских — `use(params)`.
- `next.config.ts` включает `cacheComponents` и `partialPrefetching` — семантика кэша/пререндера отличается от Next ≤15; детали в `node_modules/next/dist/docs/01-app/`.
- Tailwind v4 подключён не через PostCSS, а правилом `@tailwindcss/turbopack` в `next.config.ts`; конфигурация стилей — в `app/globals.css` (tailwind.config не искать).
