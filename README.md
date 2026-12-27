# eNavbat Web

[![CI](https://github.com/b-sanjar/eNavbat-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/b-sanjar/eNavbat-Frontend/actions/workflows/ci.yml)

Web app for a clinic appointment system. Patients book visits online, doctors and the
reception desk run the day's queue, and admins manage doctors, departments and patients.
The interface is in Uzbek.

It talks to the [eNavbat API](https://github.com/b-sanjar/eNavbat-Backend) (Express 5,
MongoDB). The shared plan for both repositories is in the API's
[ROADMAP.md](https://github.com/b-sanjar/eNavbat-Backend/blob/main/ROADMAP.md).

## Stack

React 19, TypeScript, Vite, MUI 7, Redux Toolkit for the signed-in user, axios with automatic
token refresh, react-router 7, Recharts for statistics.

## Run it locally

Needs Node 22 or newer and a running API (see the API's README).

```bash
npm ci
cp .env.example .env   # point it at your API
npm run dev            # http://localhost:5173
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API address, e.g. `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Socket.IO address, reserved for live queue updates (not used yet) |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript checks for the app and the build config |
| `npm test` | Vitest and React Testing Library tests (`npm run test:watch` while working) |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |

CI runs lint, typecheck, tests and build on Node 22 and 24 for every push to `main` and every pull
request.

## Roles and pages

| Role | What they can do |
| --- | --- |
| Patient | Book a visit with a free time slot, see and cancel upcoming visits, see their history |
| Doctor | See their appointments, confirm, finish or mark a no-show, see the day's schedule, keep their profile |
| Reception | Run today's queue, book visits for patients, show the waiting-room display |
| Admin | Manage doctors, departments and patients, set a new password for a patient, see statistics and settings |

A forgotten password is reset by the clinic's admin from the Patients page.

## Project structure

```
src/
  pages/        one folder per role (admin, doctor, patient, reception) and auth
  components/   layout, shared UI and appointment widgets
  services/     API calls, one file per resource
  store/        Redux store with the signed-in user
  constants/    routes, settings and appointment status labels
  types/        shared TypeScript types
  theme/        MUI theme and light or dark mode
```

## Deployment

The app is deployed on Vercel. `vercel.json` sends every path to `index.html`, so deep links
such as `/doctor/appointments` work on reload. Set `VITE_API_BASE_URL` in the Vercel
project settings.
