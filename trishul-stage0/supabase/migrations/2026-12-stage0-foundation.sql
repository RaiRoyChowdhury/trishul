-- TRISHUL Stage 0: foundation for roles, organisations and in-app notifications.
-- ADDITIVE ONLY: this creates new tables. It does not change or delete anything that already exists.
-- HOW TO USE: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Safe to run twice. Run it on STAGING first. Do not run it on production until you have tested and approved.

-- ---------- Organisations (pharmacies, hospitals, employers ...) ----------
create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  org_type text not null check (org_type in ('pharmacy','hospital','ambulance','nursing_home','employer','other')),
  name text not null check (char_length(name) between 2 and 100),
  status text not null default 'pending' check (status in ('pending','active','suspended')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- Staff roles ----------
-- Your existing administrator (profiles.role = 'admin') stays the Super Admin and is NOT stored here.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in (
    'safety_coordinator','delivery_coordinator','employment_coordinator',
    'volunteer','delivery_worker',
    'employer','pharmacy_staff','hospital_staff','ambulance_staff','nursing_home_staff')),
  organisation_id uuid references public.organisations(id) on delete cascade,
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  -- Organisation roles MUST name an organisation. Other roles must NOT.
  check ((role in ('employer','pharmacy_staff','hospital_staff','ambulance_staff','nursing_home_staff')) = (organisation_id is not null))
);
create unique index if not exists uq_user_roles
  on public.user_roles (user_id, role, coalesce(organisation_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index if not exists idx_user_roles_user on public.user_roles (user_id);

-- ---------- In-app notifications ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 40),
  title text not null check (char_length(title) between 1 and 120),
  body text check (char_length(body) <= 500),
  link text check (link is null or (link like '/%' and link not like '//%' and char_length(link) <= 200)),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);

-- ---------- Row Level Security ----------
alter table public.organisations enable row level security;   -- no policies: only our server reads or writes it
alter table public.user_roles enable row level security;      -- no policies: only our server reads or writes it
alter table public.notifications enable row level security;
do $$ begin
  create policy "own notifications read" on public.notifications for select using (user_id = auth.uid());
exception when duplicate_object then null; end $$;
-- Notifications are CREATED and marked read only by our server.
