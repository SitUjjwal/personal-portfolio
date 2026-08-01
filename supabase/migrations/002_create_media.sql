-- Resume + certificates media tables
create extension if not exists "pgcrypto";

create table if not exists public.resume_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Resume',
  file_url text not null,
  public_id text,
  mime_type text not null default 'application/pdf',
  bytes integer,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint resume_title_length check (char_length(title) between 2 and 120)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  issued_on date,
  image_url text not null,
  public_id text,
  credential_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint certificates_title_length check (char_length(title) between 2 and 160)
);

create index if not exists certificates_sort_order_idx
  on public.certificates (sort_order asc, created_at desc);

alter table public.resume_assets enable row level security;
alter table public.certificates enable row level security;

drop policy if exists "Public can read resume" on public.resume_assets;
create policy "Public can read resume"
on public.resume_assets for select to anon, authenticated using (true);

drop policy if exists "Public can read certificates" on public.certificates;
create policy "Public can read certificates"
on public.certificates for select to anon, authenticated using (true);
