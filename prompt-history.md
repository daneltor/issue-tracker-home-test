# Prompt History

## Project: Full-Stack Issue Tracker

**AI Tool Used:** GPT-5.5 (advanced version of ChatGPT)

I used GPT-5.5 extensively as a design and implementation assistant. Every piece of generated code was manually reviewed, adapted, and tested to meet the strict TypeScript, security, and testing requirements of the assignment.

---

### Phase 1: Backend Foundation (Chat 1)

**Initial architecture & environment**
- “I need to build a backend with Node.js + Express + GraphQL Yoga + MongoDB. Explain the tech stack and guide me step by step from scratch.”
- Got a detailed walkthrough: project initialization, dependency installation, TypeScript configuration, MongoDB Atlas connection, server creation with Express and Yoga, and the basic folder structure.

*Manual adjustments:* Simplified `tsconfig` to `CommonJS` (instead of `nodenext`), fixed the import of `@graphql-tools/schema`, and used `yoga.requestListener` for Express integration.

**Database models**
- “Define Mongoose models for User, Project, and Issue with enums for status and priority.”
- Generated the three schemas with proper enum usage, timestamps, and references.

*Manual changes:* Added `toJSON` transform to replace `_id` with `id`, remove `__v`, and delete `password` from serialization; typed `ret` as `Record<string, any>` to avoid TS errors.

**GraphQL schema & basic resolvers**
- “Create typeDefs and resolvers for queries: hello, issues, projects, me, and mutations: register, login, logout, createProject, createIssue.”
- Provided schema with enums and initial resolver logic using `bcrypt` and `jsonwebtoken`.

*Manual changes:* Later replaced all `any` with argument interfaces; added ownership validation on issues and projects; added the `me` query after initial omission.

**Authentication (JWT + cookies)**
- “Implement JWT auth with httpOnly cookies, middleware `requireAuth`, and protect resolvers.”
- Generated `generateToken`, `verifyToken`, `requireAuth`, and integrated them into mutations.
- Debugging session: fixed `JWT_SECRET` undefined error, corrected cookie options, and aligned CORS.

*Manual fixes:* Ensured `dotenv/config` was imported before using `process.env`, added cookie `secure: false` for local dev, and handled token expiry consistently in login/register.

---

### Phase 2: Backend Refinement & Full CRUD (Chat 2)

**TypeScript strictness & input validation**
- “Eliminate all `any` from resolvers, define proper argument interfaces, and add input validation.”
- Created `src/types/args.ts` with interfaces for every mutation/query; manually validated enum values and email format.
- Also typed the `toJSON` transform in the User model correctly.

**Complete CRUD operations for Issues**
- “Add `updateIssue` (edit all fields) and `deleteIssue` mutations with ownership checks.”
- Extended schema with `UpdateIssueInput`, implemented resolvers with project ownership verification, and updated `updateIssueStatus` with the same check.

**Seed script**
- “Write a seed script to insert a test user, project, and sample issues for demo.”
- Created `server/src/seed.ts` that connects to the database, clears collections, and inserts fixtures.

**Backend tests**
- “Write Jest tests for auth utils, middleware, and resolvers (projects, issues) using `mongodb-memory-server`.”
- Generated unit and integration tests for `generateToken`/`verifyToken`, `requireAuth`, and CRUD operations on projects and issues.
- Handled async setup/teardown with in-memory Mongo.

*Manual fixes:* Adjusted test expectations after changing resolver behavior (ownership validation), added test for duplicate project key, and sorted issues query to avoid flaky ordering.

---

### Phase 3: Frontend Core (Chat 1 & 2)

**Next.js setup with Chakra UI, React Query, Zustand**
- “Set up Next.js 14 with App Router, Chakra UI, React Query, and Zustand for the issue tracker.”
- Guided through `create-next-app`, installing dependencies, and creating providers (`QueryClientProvider`, `ChakraProvider`).

**Authentication UI**
- “Build login, register pages, `useMe` hook, and protect routes.”
- Created login/register forms, Zustand auth store, and hooks (`useLogin`, `useRegister`, `useMe`).
- Debugged hydration errors (“server rendered HTML didn't match”) by adding a `loading` flag in the auth store and delaying client-side redirects.

*Manual fixes:* Replaced `next/router` with `next/navigation`, added protected guest routes (redirect logged-in users away from login/register), and fixed `useMe` to handle loading/error states.

**Project management**
- “Create `useProjects`, `useCreateProject`, and dashboard UI for listing and selecting projects.”
- Built hooks with cache invalidation, project store in Zustand, and Chakra cards.

*Manual fixes:* Corrected `moduleNameMapper` in Jest config for `@/*` alias, and shared `QueryClient` instance between hook and test wrapper to spy on `invalidateQueries`.

**Issue list & Kanban board**
- “Add `useIssues`, `useCreateIssue`, and a Kanban board with drag-and-drop using `@hello-pangea/dnd`.”
- Implemented columns for each status, grouped issues, and drag event to trigger `updateIssueStatus` mutation.
- Later enhanced with optimistic updates (manual rollback on error) for smooth UX.

*Manual fixes:* Fixed scrolling container issues for reliable drag, added `aria-label` attributes for E2E tests, and wired optimistic updates to use the correct `projectId` in query keys.

**Full CRUD UI for issues (edit, delete)**
- “Add edit/delete functionality for issues: a modal to update title, description, priority, labels, due date, and a delete button.”
- Created `useUpdateIssue`, `useDeleteIssue`, `useLogout` hooks; added search and filter inputs (by status/priority); toggled between Kanban and list view.

*Manual refinements:* Ensured all hooks use typed variables (no `any`), corrected filter logic, and polished UI with Chakra components.

**Logout**
- “Add logout button that clears cookie and redirects.”
- Created `useLogout` hook and integrated into the dashboard header.

---

### Phase 4: Testing & E2E (Chat 2)

**Frontend unit tests**
- “Write Jest tests for Zustand stores and key hooks (useProjects, useCreateIssue, useUpdateIssue, etc.).”
- Authored tests using `@testing-library/react` and `renderHook` with mocked GraphQL client.
- Solved Jest alias mapping (`@/*`) and `QueryClient` instance sharing to properly assert `invalidateQueries`.

**Playwright E2E tests**
- “Configure Playwright and write E2E tests for register → login → logout, create project, edit/delete issue, drag on Kanban, and filtering.”
- Set up `playwright.config.ts` with baseURL and an E2E backend server using in-memory MongoDB.
- Implemented test specs with page objects and realistic user flows.

*Manual fixes:* Added `aria-label` on form inputs for stable selectors, adjusted drag test to target the correct column, and excluded E2E folder from Jest coverage.

---

### Phase 5: Documentation & Submission (Final Polish)

- **README.md, .env.example, .gitignore** – drafted with GPT-5.5 and then reviewed/expanded with exact commands and environment variables.
- **Prompt history** – this document summarizing the AI assistance, as required by the assignment.
- **Code review & final checks** – ran `tsc --noEmit`, `lint`, `test:coverage`, and E2E suite to ensure green status before submission.

---

### Developer’s Note

The entire project was built with significant AI assistance, primarily using GPT-5.5. The tool was used to accelerate coding, explain concepts, and propose architectural patterns. However, every piece of code was manually reviewed, adapted to meet the strict “no any” TypeScript standard, and tested thoroughly. I took full ownership of the final codebase, ensuring it reflects clean architecture, proper input validation, and a solid testing strategy.

All decisions—especially around state management separation (React Query vs Zustand), optimistic updates, error handling, and security (ownership checks, JWT cookies)—were mine, validated against the assignment’s evaluation criteria.