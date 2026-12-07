# STORLYTIC Cloud — Customer App

The customer-facing website and dashboard, built with Next.js 16 and Tailwind CSS 4.

- A landing page with features and live pricing.
- Registration and sign-in. The session token is kept in an httpOnly cookie.
- **Dashboard:** usage meters for storage, transfer, projects and build minutes, with alerts at 70%, 85% and 95%, plus a banner when the admin has given this customer free capacity.
- **Projects:** create projects, link a GitHub repository and delete projects. The project limit is enforced by the backend.
- **Plans & Billing:** compare plans and request a paid plan.

The app talks to the backend ([storearagebackend](https://github.com/perera555/storearagebackend)) only from the server.

## Setup

```bash
cp .env.example .env.local   # set BACKEND_URL
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `BACKEND_URL` | Base URL of the backend, e.g. `https://storearagebackend.vercel.app` |

## Deploy on Vercel

Import this repository, set `BACKEND_URL` to the deployed backend URL, then deploy.
