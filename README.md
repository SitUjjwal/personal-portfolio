# Personal Portfolio

Production-ready personal portfolio built with Next.js 16, TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion, React Hook Form, Zod, Supabase, Cloudinary, Resend, and Vercel.

## Features

- Responsive single-page layout (Hero, About, Work, Skills, Resume, Certificates, Contact)
- Dynamic Projects section with search, tech filters, and galleries
- Contact form (React Hook Form + Zod) with Resend email delivery
- AI assistant for resume, skills, and project questions
- Analytics dashboard (`/admin/analytics`)
- Admin uploads (`/admin`) with Cloudinary
- SEO, a11y, loading/error states, ESLint/Prettier/Husky/Vitest

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Key environment variables

- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`
- `OPENAI_API_KEY` (optional — assistant falls back to local knowledge)
- `ADMIN_TOKEN` for uploads + analytics reads
- Supabase / Cloudinary keys as needed

### Deploy to Vercel

```bash
npx vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard and set the same env vars.

## Scripts

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Development server                |
| `npm run build`        | Production build                  |
| `npm run lint`         | ESLint                            |
| `npm run typecheck`    | TypeScript                        |
| `npm test`             | Vitest                            |
| `npm run verify:media` | Media upload/download/a11y checks |

## Admin

- `/admin` — resume + certificate uploads
- `/admin/analytics` — traffic and engagement metrics
