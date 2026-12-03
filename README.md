# Appointment — интеграция в экосистему nmchv

Персональная платформа записи на занятия преподавателя по географии.
Развёрнута на центральной базе Supabase экосистемы nmchv.

## Стек
React 19 · Vite · TypeScript · Tailwind CSS v4 · Supabase (центральный проект nmchv) + Node/Express сервер для админ-сессий.

## Структура
- `src/` — клиентское SPA (React Router, публичные страницы + админ-панель).
- `server/index.js` — Express сервер: админ-аутентификация (пароль + HttpOnly куки), прокси-записи в Supabase через `service_role` (только на сервере).
- `supabase/migrations/001_appointment.sql` — миграция таблиц `appointment_*` в центральной БД.
- `.env.example` — пример переменных окружения.

## Переменные окружения

### Клиент (VITE_ — попадают в браузер, безопасны)
```
VITE_SUPABASE_URL=https://auaespbjskmbmaylnevr.supabase.co
VITE_SUPABASE_ANON_KEY=ВАШ_ANON_KEY_ИЗ_ЦЕНТРАЛЬНОГО_ПРОЕКТА
```

### Сервер (НЕ коммитить, не попадать в браузер)
```
SUPABASE_URL=https://auaespbjskmbmaylnevr.supabase.co
SUPABASE_SERVICE_ROLE_KEY=СЕКРЕТНЫЙ_КЛЮЧ_СЕРВИСА_ИЗ_СУПАБЕЙЗ_ДЭШБОРДА
ADMIN_PASSWORD_HASH=bcrypt-хеш_пароля_владельца
SESSION_SECRET=случайная_строка_подписи_куки
SESSION_TTL_MS=86400000
PORT=3000
NODE_ENV=production
```

Генерация хеша пароля владельца (один раз при настройке):
```sh
node -e "console.log(require('bcryptjs').hashSync('ВАШ_ПАРОЛЬ', 10))"
```

## База данных (Supabase, центральный проект)
Применить миграцию от имени привилегированной роли (`postgres` / `service_role`):
```sh
# через Supabase CLI
supabase db push --file supabase/migrations/001_appointment.sql
# или через SQL-редактор в Supabase Dashboard
```
Мigration создаёт только таблицы с префиксом `appointment_` и настраивает RLS:
- `anon` (публика): только `SELECT` опубликованного контента и свободных окон расписания. Запрет на любые изменения.
- `authenticated`: нет прав по умолчанию (доступ не даётся только потому, что запрос авторизован).
- `service_role` (сервер): полный доступ — используется только в `server/index.js`, ключ не попадает в фронтенд.

## Администратор
- Один администратор — владелец сайта.
- Вход: пароль, хеш хранится в `ADMIN_PASSWORD_HASH` (сервер). Проверка через `bcrypt` на сервере.
- Сессия: подписанный JWT в HttpOnly куке `appointment_session`, с истечением (SESSION_TTL_MS), выход `/api/admin/logout`.
- Ограничение частоты на `/api/admin/login` (5 попыток за 5 мин по IP).
- Параметр `?admin_login=1` убран; обхода аутентификации нет.

## Скрипты
```sh
npm install
npm run build          # клиент + типы
npm run lint           # oxlint
npm run dev            # vite (клиент, :5173)
npm run dev:server     # express-сервер (:3000)
npm run start          # production-сервер (обслуживает dist + API)
```
В разработке `vite` проксирует `/api` на `http://localhost:3000`, поэтому сессионные куки работают как same-origin.

## Публичная часть (без авторизации)
- Страницы, направления, отзывы, FAQ, расписание, центр уведомлений, контакты.
- Выбор свободного слота не резервирует его автоматически — только генерирует сообщение для связи. Статус слота меняет только администратор.

## Админ-панель (`/admin`)
Требует.server-сессии. Управление: направлениями, расписанием (статусы свободно/занято/недоступно), сервисами, отзывами (модерация), FAQ, событиями, терминами, настройками (settings).

## Безопасность
- Секретный ключ `service_role` и `SESSION_SECRET` никогда не попадают в клиентский код.
- Публичный фронтенд использует только `anon`-ключ с RLS.
- Все записи в БД проходят через доверенный серверный прокси.
