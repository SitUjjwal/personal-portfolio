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
