# AuraTask

AuraTask is a personal task manager built as a single page application with **React, TypeScript and Vite** for the module 5COSC026W Advanced Client-Side Development (final coursework, 2026/27).

- **Live site (GitHub Pages):** https://yaalenthren.github.io/auratask/#/
- **Repository:** https://github.com/Yaalenthren/auratask
- **Chosen domain:** Personal Task Manager

**Demo login** (simulated, for this coursework only):

| Email               | Password   |
| ------------------- | ---------- |
| `demo@auratask.app` | `demo1234` |

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Setup and running](#setup-and-running)
4. [Testing](#testing)
5. [Project structure](#project-structure)
6. [Routes](#routes)
7. [JSON data structure](#json-data-structure)
8. [State management](#state-management)
9. [Authentication and security](#authentication-and-security)
10. [Accessibility and responsive design](#accessibility-and-responsive-design)
11. [Deployment](#deployment)
12. [Known limitations](#known-limitations)
13. [Screenshots](#screenshots)
14. [Reflection](#reflection)
15. [AI tools declaration](#ai-tools-declaration)

## Features

- Simulated login and logout, with a token, protected routes and redirect-back after login
- Dashboard with task statistics, an overall progress bar, and overdue and upcoming panels
- Full CRUD on tasks: create, read (list and details page), update (pre-filled edit form) and delete (with a confirmation dialog)
- Quick "mark as done" toggle from the list and the details page
- Search by title, description or tag, filters for status, priority and tag, and sorting
- Controlled forms with field-level validation, focus moved to the first invalid field, and a submit button that is disabled while saving
- Loading skeletons, friendly error messages, empty states, an error boundary and a not-found page
- Reusable components: `TaskCard`, `PriorityBadge`, `StatusBadge`, `EmptyState`, `ErrorBanner`, `ConfirmDialog`, `StatCard`
- Responsive layout (mobile menu) and accessibility support (see below)

## Tech stack

- React and TypeScript (strict), built with Vite
- React Router (`HashRouter`) for routing
- Zustand for global authentication state
- `useReducer` with React Context for task data
- Vitest, React Testing Library and jsdom for tests
- GitHub Actions for continuous deployment to GitHub Pages

## Setup and running

Requirements: Node.js (check with `node -v`; the deployment workflow uses Node 22) and npm.

```bash
git clone https://github.com/Yaalenthren/auratask.git
cd auratask
npm install
```

| Command              | What it does                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run dev`        | Starts the dev server. Because the Vite `base` is `/auratask/`, open **http://localhost:5173/auratask/** |
| `npm test`           | Runs all tests once                                                                                      |
| `npm run test:watch` | Runs tests in watch mode                                                                                 |
| `npm run build`      | Type-checks (`tsc -b`) and creates the production build in `dist/`                                       |
| `npm run preview`    | Serves the production build locally                                                                      |

Log in with the demo account above.

## Testing

Tests use **Vitest** with **React Testing Library** in a **jsdom** environment. The configuration is the `test` block in `vite.config.ts` (`globals: true`, `environment: "jsdom"`) and the setup file `src/test/setup.ts`, which registers the jest-dom matchers. Run them with `npm test`.

**42 tests in 8 files:**

| File                                 | Tests | What it covers                                                                                             |
| ------------------------------------ | ----- | ---------------------------------------------------------------------------------------------------------- |
| `store/taskStore.test.ts`            | 8     | task actions, immutable updates, and JSON loading and error state                                           |
| `utils/taskForm.test.ts`             | 8     | task form validation rules, tag parsing and form-to-input conversion                                       |
| `utils/loginForm.test.ts`            | 3     | login validation rules                                                                                     |
| `services/taskService.test.ts`       | 6     | fetching the JSON file (success, network error, HTTP error, invalid JSON, wrong shape) and creating a task |
| `store/authStore.test.ts`            | 4     | login, failed login, logout and what is kept in `sessionStorage`                                           |
| `components/ProtectedRoute.test.tsx` | 2     | redirect to login without a token, access with a token                                                     |
| `components/TaskCard.test.tsx`       | 5     | rendering, links, and the optional checkbox and delete callbacks                                           |
| `components/ConfirmDialog.test.tsx`  | 6     | dialog semantics, initial focus, buttons, Escape, backdrop click and the focus trap                        |

The simulated network delay is replaced with an instant promise in the service and store tests. Service tests replace `fetch` with a fake so each failure path can be triggered on demand; store tests mock the `taskService` methods (including `fetchTasks`) so they make no real network calls.

## Project structure

```
auratask/
├── .github/workflows/deploy.yml   # test, build and deploy to GitHub Pages
├── public/data/tasks.json         # the JSON "server" data
├── src/
│   ├── components/                # reusable UI and route guards
│   ├── store/                     # Zustand auth and task stores
│   ├── pages/                     # one component per route
│   ├── services/                  # taskService, authService (simulated API)
│   ├── types/                     # shared TypeScript types
│   ├── utils/                     # form validation, date and wait helpers
│   └── test/                      # test setup and shared fixtures
└── vite.config.ts
```

## Routes

| Path              | Page                             | Access    |
| ----------------- | -------------------------------- | --------- |
| `/login`          | Login                            | Public    |
| `/`               | Dashboard                        | Protected |
| `/tasks`          | All tasks (search, filter, sort) | Protected |
| `/tasks/new`      | New task form                    | Protected |
| `/tasks/:id`      | Task details (dynamic route)     | Protected |
| `/tasks/:id/edit` | Edit task form                   | Protected |
| `*`               | Not found                        | Public    |

All pages share one `Layout` (header, navigation, footer). Protected pages are wrapped in `ProtectedRoute`, which redirects to `/login` when there is no token.

## JSON data structure

Tasks are stored in `public/data/tasks.json` as an array of at least ten records. Each record has this shape:

| Field         | Type                                    | Notes                                    |
| ------------- | --------------------------------------- | ---------------------------------------- |
| `id`          | string                                  | Unique identifier                        |
| `title`       | string                                  | Required, 3 to 80 characters in the form |
| `description` | string, optional                        | Up to 500 characters in the form         |
| `status`      | `"todo"` \| `"in-progress"` \| `"done"` |                                          |
| `priority`    | `"low"` \| `"medium"` \| `"high"`       |                                          |
| `dueDate`     | string                                  | `YYYY-MM-DD`                             |
| `createdAt`   | string                                  | `YYYY-MM-DD`                             |
| `tags`        | string[]                                | Up to 5 tags in the form                 |

`fetchTasks()` in `services/taskService.ts` is the only place that knows the file location. It checks the shape of every record before the app uses it.

## State management

- **Local state (`useState`)** for things only one component needs: form values and errors, the open or closed mobile menu, the dialog being shown.
- **Zustand** for authentication (`token`, `user`, `login`, `logout`). Authentication is needed by the layout, the route guard and the login page, and the store persists the session in `sessionStorage`.
- **React Context with `useReducer`** for the task list. The tasks are server state loaded from the JSON file. Several pages read and change them through a set of clearly named actions (`ADD_TASK`, `EDIT_TASK`, `DELETE_TASK`, `TOGGLE_COMPLETE`), which suit a reducer.

I used a reducer with Context for the task list because the tasks are loaded from the JSON file and many pages use them: the list, the details page, the form and the dashboard. A reducer keeps all the changes (add, edit, delete, mark as done) in one place with clear action names, and it is a plain function, so it was easy to test. I did not use TanStack Query because my data comes from one static file that never changes on a server, so caching and refetching would only add extra code. I did not put the tasks in Zustand because Context with a reducer already worked well, and I wanted to keep Zustand for the login state.

## Authentication and security

Authentication is **simulated** and is not secure. Its limitations:

- The demo credentials are checked in the browser code, so anyone can read them in the built JavaScript. A real application must verify credentials on a server.
- The token (`demo-token-<random id>`) is generated on the client and is never validated by anything. Route protection only controls what the interface shows. It cannot protect data, because the JSON file is public.
- The token is kept in **`sessionStorage`**. It is cleared when the tab is closed and is not shared between tabs, which limits how long it exists. But any JavaScript running on the page can read it, so a cross-site scripting (XSS) flaw would expose it. React escapes rendered values by default, which reduces that risk. In a real system the token would be an `HttpOnly`, `Secure` cookie set by a server, which scripts cannot read.
- The app uses no localStorage and no cookies. The only browser storage it writes is the login session in sessionStorage; task data is never saved in the browser.
- There is no token expiry, no refresh and no rate limiting.

## Accessibility and responsive design

Accessibility features:

- Semantic landmarks (`header`, `nav`, `main`, `footer`) and a "Skip to main content" link
- Every form field has an accessible name. The task and login forms use visible `<label>` elements, and the search and filter controls on the task list use `aria-label`
- Form errors use `aria-invalid`, `aria-describedby` and `role="alert"`
- Focus moves to `<main>` after navigation and to the first invalid field on a failed submit
- The delete dialog uses `role="dialog"` with `aria-modal`, focuses Cancel when opened, traps Tab, closes on Escape and returns focus to where it was
- The mobile menu button uses `aria-expanded` and `aria-controls`
- Reduced-motion preferences are respected

**Lighthouse accessibility scores** (Chrome DevTools, Mobile preset, run on the deployed site):

| Page             | Route      | Accessibility score |
| ---------------- | ---------- | ------------------- |
| Login            | `/#/login` | 100                 |
| Home (dashboard) | `/#/`      | 100                 |
| Task list        | `/#/tasks` | 100                 |

## Deployment

The site is deployed to GitHub Pages by a GitHub Actions workflow (`.github/workflows/deploy.yml`) on every push to `main`. The workflow installs dependencies, runs `npm test`, builds the app and publishes `dist/`. A failing test stops the deployment.

- `vite.config.ts` sets `base: "/auratask/"` so assets load from the repository path.
- The app uses **`HashRouter`**. GitHub Pages serves static files only, so a path such as `/auratask/tasks/3` would return a 404 on refresh. With hash routing the route is after the `#` and is never sent to the server, so every URL loads `index.html`.
- The JSON file URL is built from `import.meta.env.BASE_URL`, so it works both locally and on GitHub Pages.

## Known limitations

- Task changes (create, edit, delete, mark as done) are held in browser memory only and **reset when the page is refreshed**, because GitHub Pages is static hosting and the JSON file cannot be written to. The app shows a notice about this.
- Authentication is simulated (see above).

## Screenshots

TODO: add screenshots to `docs/screenshots/` and link them here. Suggested set:

| Page                              | File                                  |
| --------------------------------- | ------------------------------------- |
| Login (with validation error)     | `docs/screenshots/login.png`          |
| Dashboard                         | `docs/screenshots/dashboard.png`      |
| All tasks with filters            | `docs/screenshots/tasks.png`          |
| Task details                      | `docs/screenshots/details.png`        |
| New task form (invalid and valid) | `docs/screenshots/form.png`           |
| Delete confirmation               | `docs/screenshots/delete-confirm.png` |
| Not-found page                    | `docs/screenshots/not-found.png`      |
| Mobile view (about 375 px)        | `docs/screenshots/mobile.png`         |

Example of how to embed one: `![Dashboard](docs/screenshots/dashboard.png)`

## Reflection

I built AuraTask, a task manager where you log in, see a dashboard, and create, view, edit and delete tasks. I chose the Personal Task Manager domain because it is easy to understand, so I could spend my time on the technical parts: routing, forms, state, testing and deployment.

The hardest part was deploying to GitHub Pages. GitHub Pages only serves static files, so refreshing a page like /tasks/3 gave a 404 error with normal routing. I fixed this by switching to HashRouter and setting the Vite base path to /auratask/. I also built the URL of my JSON file from import.meta.env.BASE_URL, so the app can still find tasks.json after deployment.

Testing was another challenge. Fetching data and the fake delay made tests slow and hard to control. I replaced fetch with a fake one and removed the delay in the tests. This let me test every error case, like a network error or invalid JSON. The project now has 39 tests for the reducer, form validation, the data service, the login store, the protected route and two components.

I learned a lot about accessibility. I added a skip link, a label on every field, focus on the first invalid field, and a delete dialog that keeps keyboard focus inside it. I also learned to check my own work. I found a character counter that showed twice, and I found old localStorage keys in my browser from an earlier version, so I searched my code to make sure nothing still used them.

The login is only a simulation. The demo account is checked in the browser, so it is not secure. I kept the token in sessionStorage, which is cleared when the tab closes. But any script on the page can read it, so an XSS bug could steal it. In a real app, the server would set an HttpOnly cookie instead.

Task changes reset when the page is refreshed, because GitHub Pages cannot save to a JSON file. The app shows a notice about this. With more time I would save changes in the browser, add token expiry, write tests for the pages, and improve the mobile layout further.

I used Claude as a learning helper, and I describe how in the AI declaration below.

## AI tools declaration

I used Claude as a learning and coding helper during this project.

What I used it for:

- Planning the project as step-by-step part, and explaining what each step is and why it is needed.
- Drafting the GitHub Actions deployment workflow, and explaining HashRouter and the Vite base path for GitHub Pages.
- Drafting the README structure.
- To check my grammar.
