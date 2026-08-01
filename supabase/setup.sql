-- Full setup: run this once in Supabase SQL Editor
-- Project: qegprityhlcsjlatakss

create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  tech_stack text[] not null default '{}'::text[],
  github_url text,
  live_url text,
  images text[] not null default '{}'::text[],
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint projects_title_length check (char_length(title) between 2 and 120),
  constraint projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint projects_description_length check (char_length(description) between 10 and 2000)
);

create index if not exists projects_tech_stack_idx on public.projects using gin (tech_stack);
create index if not exists projects_sort_order_idx on public.projects (sort_order asc, created_at desc);

create or replace function public.set_projects_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row
execute function public.set_projects_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
on public.projects
for select
to anon, authenticated
using (true);

insert into public.projects (
  title,
  slug,
  description,
  tech_stack,
  github_url,
  live_url,
  images,
  featured,
  sort_order
) values
(
  'Northwind Commerce',
  'northwind-commerce',
  'A headless storefront with realtime inventory, edge caching, and a modular checkout flow.',
  array['Next.js', 'TypeScript', 'Stripe', 'PostgreSQL'],
  'https://github.com/example/northwind-commerce',
  'https://example.com/northwind',
  array[
    'https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80'
  ],
  true,
  1
),
(
  'Pulse Analytics',
  'pulse-analytics',
  'Product analytics dashboard with streaming events, role-based access, and exportable reports.',
  array['React', 'Node.js', 'ClickHouse', 'Redis'],
  'https://github.com/example/pulse-analytics',
  'https://example.com/pulse',
  array[
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=1200&q=80'
  ],
  true,
  2
),
(
  'Harbor Docs',
  'harbor-docs',
  'Documentation platform with MDX, versioned content, and search that stays fast at scale.',
  array['Next.js', 'MDX', 'Algolia', 'Tailwind'],
  'https://github.com/example/harbor-docs',
  'https://example.com/harbor',
  array[
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80'
  ],
  false,
  3
),
(
  'Signal Desk',
  'signal-desk',
  'Incident response toolkit with automated playbooks, Slack alerts, and audit trails.',
  array['Go', 'React', 'gRPC', 'Kubernetes'],
  'https://github.com/example/signal-desk',
  'https://example.com/signal',
  array[
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80'
  ],
  false,
  4
)
on conflict (slug) do nothing;
