# Issue Tracker

A lightweight Linear-style issue tracker built with Express, GraphQL Yoga, MongoDB/Mongoose, Next.js App Router, Chakra UI, React Query, and Zustand.

## Features

- JWT auth with httpOnly cookies: register, login, logout, protected dashboard.
- Projects with unique keys and project switching.
- Issue CRUD with title, description, status, priority, assignee, labels, and due date.
- Kanban board with drag and drop using `@hello-pangea/dnd`.
- List view with search, status filter, and priority filter.
- Unit tests for stores, hooks, and backend resolvers.
- Playwright E2E tests for auth, protected routes, project creation, issue editing/deleting, Kanban drag-and-drop, and filtering.
- Seed script with demo data.

## Setup

Install dependencies in both apps:

```bash
cd server
npm install

cd ../web
npm install
npx playwright install chromium
```

Create the server env file:

```bash
cp .env.example server/.env
```

Use these local defaults:

```bash
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/issue-tracker
JWT_SECRET=replace-with-a-long-random-secret
CORS_ORIGIN=http://localhost:3000
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql
```

`NEXT_PUBLIC_GRAPHQL_URL` is optional for normal local development because the frontend defaults to `http://localhost:4000/graphql`.

## Run

Start MongoDB locally, then run the API:

```bash
cd server
npm run dev
```

Run the web app:

```bash
cd web
npm run dev
```

Open `http://localhost:3000`.

## Seed

With `server/.env` configured and MongoDB running:

```bash
cd server
npm run seed
```

Demo login:

```text
demo@example.com / password123
```

## Tests

Backend unit/resolver tests:

```bash
cd server
npm test -- --runInBand
npm run test:coverage -- --runInBand
```

Frontend unit tests, lint, and typecheck:

```bash
cd web
npm test -- --runInBand
npm run test:coverage -- --runInBand
npm run lint
npx tsc --noEmit
```

E2E tests:

```bash
cd web
npm run test:e2e
```

The E2E config starts the backend with `mongodb-memory-server`, so it does not require a local MongoDB instance.

## Current Coverage Summary

- Backend: 89.69% statements, 66.3% branches, 91.66% functions, 89.77% lines.
- Frontend hooks/stores: 99.32% statements, 84.61% branches, 100% functions, 100% lines.