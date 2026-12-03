-- Appointment integration into the central nmchv Supabase database.
-- Apply this migration with a privileged role (postgres / service_role) that can
-- create tables and manage RLS. It only adds tables prefixed with `appointment_`
-- and never touches existing ecosystem tables (profiles, projects, etc.).

-- 1. General site settings / contacts / social links
create table if not exists public.appointment_settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 2. Home page texts, teacher description, info blocks
create table if not exists public.appointment_content (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 3. Teaching directions
create table if not exists public.appointment_directions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  short_description text,
  audience text,
  topics text[] default '{}',
  goals text[] default '{}',
  materials text[] default '{}',
  duration_minutes integer default 60,
  price numeric default 0,
  currency text default 'RUB',
  format text,
  booking_link text,
  image_url text,
  order_index integer default 0,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Educational services
create table if not exists public.appointment_services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  url text not null,
  image_url text,
  order_index integer default 0,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. Schedule time slots
create table if not exists public.appointment_schedule (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'free' check (status in ('free', 'booked', 'unavailable')),
  duration_minutes integer default 60,
  is_exception boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists appointment_schedule_date_idx on public.appointment_schedule(date);
create index if not exists appointment_schedule_status_idx on public.appointment_schedule(status);

-- 6. Schedule exceptions (closed dates, modified hours)
create table if not exists public.appointment_schedule_exceptions (
  id uuid primary key default gen_random_uuid(),
  date date unique not null,
  title text not null,
  start_time time,
  end_time time,
  status text not null default 'closed' check (status in ('closed', 'modified')),
  note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 7. Reviews
create table if not exists public.appointment_reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  direction text,
  text text not null,
  result text,
  rating integer check (rating >= 1 and rating <= 5),
  date timestamptz default now(),
  order_index integer default 0,
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 8. FAQ
create table if not exists public.appointment_faq (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  question text not null,
  answer text not null,
  order_index integer default 0,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 9. Geography olympiad events
create table if not exists public.appointment_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  event_date date not null,
  registration_start date,
  registration_end date,
  url text,
  audience text,
  age_limit text,
  status text not null default 'registration_upcoming' check (status in ('registration_upcoming', 'registration_open', 'registration_closed', 'finished')),
  order_index integer default 0,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists appointment_events_date_idx on public.appointment_events(event_date);

-- 10. Geographic terms cache (term of the day)
create table if not exists public.appointment_terms_cache (
  id uuid primary key default gen_random_uuid(),
  term text not null,
  definition text not null,
  category text,
  wiki_url text,
  updated_at timestamptz default now()
);

-- 11. Row Level Security
alter table public.appointment_settings enable row level security;
alter table public.appointment_content enable row level security;
alter table public.appointment_directions enable row level security;
alter table public.appointment_services enable row level security;
alter table public.appointment_schedule enable row level security;
alter table public.appointment_schedule_exceptions enable row level security;
alter table public.appointment_reviews enable row level security;
alter table public.appointment_faq enable row level security;
alter table public.appointment_events enable row level security;
alter table public.appointment_terms_cache enable row level security;

-- Public read access (anon role). Only published content is visible.
create policy "Appointment: public read settings" on public.appointment_settings
  for select to anon using (true);
create policy "Appointment: public read content" on public.appointment_content
  for select to anon using (true);
create policy "Appointment: public read published directions" on public.appointment_directions
  for select to anon using (is_published = true);
create policy "Appointment: public read published services" on public.appointment_services
  for select to anon using (is_published = true);
create policy "Appointment: public read schedule" on public.appointment_schedule
  for select to anon using (true);
create policy "Appointment: public read schedule exceptions" on public.appointment_schedule_exceptions
  for select to anon using (true);
create policy "Appointment: public read published reviews" on public.appointment_reviews
  for select to anon using (is_published = true);
create policy "Appointment: public read published faq" on public.appointment_faq
  for select to anon using (is_published = true);
create policy "Appointment: public read published events" on public.appointment_events
  for select to anon using (is_published = true);
create policy "Appointment: public read terms cache" on public.appointment_terms_cache
  for select to anon using (true);

-- Public users MUST NOT write. No insert/update/delete policies for anon or authenticated.
-- Grants so the API can reach the tables.
grant select on public.appointment_settings to anon;
grant select on public.appointment_content to anon;
grant select on public.appointment_directions to anon;
grant select on public.appointment_services to anon;
grant select on public.appointment_schedule to anon;
grant select on public.appointment_schedule_exceptions to anon;
grant select on public.appointment_reviews to anon;
grant select on public.appointment_faq to anon;
grant select on public.appointment_events to anon;
grant select on public.appointment_terms_cache to anon;

-- service_role (trusted server) bypasses RLS and performs all admin writes.
-- No explicit grant needed for service_role; it is a superuser-like role.
