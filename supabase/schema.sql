-- ================================================================
--  YORK UNIVERSITY REM v4 — SUPABASE POSTGRESQL SCHEMA
--  Run in: Supabase Dashboard → SQL Editor → New Query → Run
-- ================================================================

-- ── DROP OLD (clean slate) ──────────────────────────────────────
drop table if exists public.course_ratings  cascade;
drop table if exists public.enrollments     cascade;
drop table if exists public.waitlist        cascade;
drop table if exists public.announcements   cascade;
drop table if exists public.students        cascade;

-- ── STUDENTS ────────────────────────────────────────────────────
create table public.students (
  id             uuid primary key default gen_random_uuid(),
  student_number text unique not null,
  full_name      text not null,
  dark_mode      boolean default false,
  created_at     timestamptz default now(),
  last_login     timestamptz default now()
);

-- ── ENROLLMENTS ─────────────────────────────────────────────────
create table public.enrollments (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid references public.students(id) on delete cascade,
  course_code  text not null,
  course_dept  text,
  course_name  text not null,
  credits      numeric(4,1) default 3,
  status       text check (status in ('enrolled','waitlisted')) default 'enrolled',
  slot_days    text[],
  slot_time    text,
  slot_start   int,
  slot_end     int,
  term         text default 'Fall',
  prereqs      text default '',
  format       text default 'In-Person',
  faculty      text default '',
  enrolled_at  timestamptz default now(),
  unique (student_id, course_code)
);

-- ── WAITLIST (global queue per course) ──────────────────────────
-- Tracks position for each student on each course waitlist
create table public.waitlist (
  id           uuid primary key default gen_random_uuid(),
  course_code  text not null,
  student_id   uuid references public.students(id) on delete cascade,
  joined_at    timestamptz default now(),
  unique (course_code, student_id)
);

-- ── COURSE RATINGS ──────────────────────────────────────────────
create table public.course_ratings (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid references public.students(id) on delete cascade,
  course_code  text not null,
  rating       int check (rating between 1 and 5) not null,
  comment      text default '',
  rated_at     timestamptz default now(),
  unique (student_id, course_code)
);

-- ── ANNOUNCEMENTS ───────────────────────────────────────────────
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null,
  type       text check (type in ('info','warning','success','urgent')) default 'info',
  active     boolean default true,
  created_at timestamptz default now()
);

-- ── SEED ANNOUNCEMENTS ──────────────────────────────────────────
insert into public.announcements (title, body, type) values
  ('Enrolment Open',     'Fall/Winter 2025–26 course enrolment is now open. Priority access for returning students until March 20.', 'success'),
  ('System Maintenance', 'REM will be unavailable Sunday March 16, 2:00–4:00 AM EST for scheduled maintenance.', 'warning'),
  ('New Courses Added',  'Over 40 new courses have been added across Lassonde, Schulich, and LA&PS. Check the latest additions.', 'info');

-- ── SEED DEMO STUDENTS ──────────────────────────────────────────
insert into public.students (student_number, full_name) values
  ('219456782', 'Jordan Smith'),
  ('200123456', 'Alex Chen'),
  ('211987654', 'Priya Sharma')
on conflict (student_number) do nothing;

-- ── ROW LEVEL SECURITY ──────────────────────────────────────────
alter table public.students        enable row level security;
alter table public.enrollments     enable row level security;
alter table public.waitlist        enable row level security;
alter table public.course_ratings  enable row level security;
alter table public.announcements   enable row level security;

create policy "open" on public.students       for all using (true) with check (true);
create policy "open" on public.enrollments    for all using (true) with check (true);
create policy "open" on public.waitlist       for all using (true) with check (true);
create policy "open" on public.course_ratings for all using (true) with check (true);
create policy "open" on public.announcements  for all using (true) with check (true);

-- ── INDEXES ─────────────────────────────────────────────────────
create index idx_enr_student  on public.enrollments(student_id);
create index idx_enr_code     on public.enrollments(course_code);
create index idx_wl_course    on public.waitlist(course_code);
create index idx_wl_student   on public.waitlist(student_id);
create index idx_rating_code  on public.course_ratings(course_code);
create index idx_stud_num     on public.students(student_number);

-- ── VIEWS ───────────────────────────────────────────────────────

-- Average rating per course
create or replace view public.course_rating_summary as
  select course_code,
         round(avg(rating)::numeric, 1) as avg_rating,
         count(*) as rating_count
  from   public.course_ratings
  group  by course_code;

-- Waitlist position for each student
create or replace view public.waitlist_positions as
  select w.course_code,
         w.student_id,
         rank() over (partition by w.course_code order by w.joined_at) as position,
         count(*) over (partition by w.course_code) as total_waiting
  from   public.waitlist w;

-- ── REALTIME ────────────────────────────────────────────────────
-- Enable realtime on enrollments and announcements
alter publication supabase_realtime add table public.enrollments;
alter publication supabase_realtime add table public.announcements;
alter publication supabase_realtime add table public.course_ratings;

-- ================================================================
--  DONE. Paste your Project URL + anon key into york-rem-v4.html
-- ================================================================
