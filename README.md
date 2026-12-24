# PlateForward

PlateForward matches surplus food from small restaurants and grocers with nearby pantries, meal programs, and food banks that can use it.

**Live site:** https://plateforward.liaseo2003.workers.dev

**Status:** early development. This is a portfolio project and isn't handling real donations yet.

## Docs

- [Product spec](docs/01-product-spec.md): the problem, users, requirements, and priorities
- [System design](docs/02-system-design.md): architecture, data model, and how matching works
- [Issues](https://github.com/liaseo2003/PlateForward/issues): the build plan, grouped by milestone

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.22.2 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and updates as you edit |
| `npm run check` | Runs linting, tests, and a build, the same as GitHub does on every push |
| `npm run test:watch` | Reruns tests as you edit |

### Preview each role

On your computer, a yellow **Preview as** box in the corner switches between made-up donor, recipient, driver, and admin accounts. Choose **Real login** to sign up or log in for real, which needs the Supabase settings below. The box isn't included in the published site.

### Connect to Supabase

1. Copy `.env.example` to `.env`.
2. In your Supabase project, open **Connect** and copy the project URL and publishable key into `.env`. Paste only the values, not the setting names.

Never put a secret or `service_role` key in `.env`. Anything starting with `VITE_` is public.

### Change the database

Database changes are files in `supabase/migrations`. Don't edit tables in the Supabase dashboard.

| Command | What it does |
|---|---|
| `npx supabase login` | Signs in, once per computer |
| `npx supabase link --project-ref YOUR_PROJECT_REF` | Chooses which project to use, once per copy of the repo |
| `npx supabase migration new short_name` | Creates an empty migration file |
| `npx supabase db push --dry-run --remote` | Previews changes without making them |
| `npx supabase db push --remote` | Changes the live database |

## Publishing

Cloudflare publishes the site whenever code is merged to `main`. It runs `npm run check` first, so if a check fails, the last working version stays up.

The two Supabase settings are stored in Cloudflare under **Settings > Build > Build variables and secrets**. The build stops if either is missing.

## Built with

React, TypeScript, Vite, Supabase, and Cloudflare.
