# PlateForward

PlateForward matches surplus food from small restaurants and grocers with nearby pantries, meal programs, and food banks that can use it.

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

No settings are needed yet. Once Supabase is connected, copy `.env.example` to `.env` and fill it in.

## Built with

React, TypeScript, and Vite. Supabase and Cloudflare are planned next.
