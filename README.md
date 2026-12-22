# Vocab Buddy

Vocab Buddy is a full-stack vocabulary flashcard app. It lets you look up
English words in a public dictionary, save their definitions as flashcards,
review cards on a schedule, and track your progress over time.

The app uses React and Vite for the frontend, Express for the API, and MongoDB
for storage. Accounts are protected with bcrypt password hashing and
HTTP-only JWT cookies. The frontend is deployed to Vercel, the backend to
Render, and application data is stored in MongoDB Atlas.

## Problem statement

**Problem and value:** Learners often discover unfamiliar words in a dictionary
but practise them later in a separate flashcard app. This disconnect interrupts
the learning workflow and makes it easier to forget words before reviewing
them.

**Current state:** Learners must switch between applications and manually
create, organise, and review flashcard content. Existing tools such as Anki and
Quizlet provide flashcard study features, but they require a separate dictionary
workflow and manual content creation for newly discovered words.

**Desired state:** Vocab Buddy focuses specifically on vocabulary learning by
combining dictionary lookup, flashcard creation, scheduled review, and progress
tracking in one streamlined workflow.

**Target users:** The intended users are English-language learners, including
ESL/EFL students, and other people who are actively building their vocabulary.

**Intended outcome:** Users can move directly from discovering a word to
practising it without switching applications. The project aims to reduce setup
time, encourage consistent review, and help learners identify words that
require further practice.

## Design

- [Wireframes](docs/wireframes/README.md)
- [Database](docs/database/README.md)

## System overview

```text
Browser (React + Vite on Vercel)
        |
        | HTTP/JSON and HTTP-only auth cookie
        v
Express API (Render)
        |
        | Mongoose
        v
MongoDB Atlas
```

The React frontend manages routes, forms, dashboard state, dictionary search,
and review interactions. It sends authenticated requests to the Express API.
The API validates requests, verifies the JWT cookie, applies account and
flashcard rules, and reads or writes application data through Mongoose.
MongoDB Atlas stores users and flashcards, with dictionary definitions
embedded inside each flashcard document.

## How it works

1. Create an account and sign in.
2. Search for an English word in the **Search** tab.
3. Save a dictionary result as a flashcard.
4. Open **Review** to reveal definitions and rate your recall as Good, Unsure,
   or Bad.
5. Use **Flashcards**, **Stats**, and **Settings** to manage cards, follow your
   progress, and update your account.

New flashcards are available to review immediately. A Good rating increases
the review interval, an Unsure rating schedules the card for the next day, and
a Bad rating brings it back after 10 minutes.

## Review scheduling

Review timing is stored on each flashcard as `nextReviewAt` and
`reviewIntervalDays`:

| Rating | Next review                                      | Progress effect                                 |
| ------ | ------------------------------------------------ | ----------------------------------------------- |
| Good   | At least 1 day; the previous interval is doubled | Increases the streak                            |
| Unsure | 1 day                                            | Resets the current streak                       |
| Bad    | 10 minutes                                       | Resets the streak and increases the lapse count |

A newly saved flashcard is due immediately. Only due cards are included in the
review queue, and every rating updates the card's last review time, next review
time, interval, review count, and relevant streak information. This is a
lightweight interval scheduler rather than a full spaced-repetition algorithm.

## Features

- Responsive sign-up and sign-in pages
- Dictionary search using the Free Dictionary API
- Personal flashcard collections with duplicate protection
- Scheduled reviews with Good, Unsure, and Bad recall ratings
- Review counts, lapses, streaks, due-card counts, and average intervals
- Account, email, password, sign-out, and account deletion controls
- Persistent sessions using HTTP-only authentication cookies
- Server integration tests and React component tests

## Prerequisites

Install these before starting:

- **Node.js 20.19+ on 20.x, 22.13+ on 22.x, or 24+**
- **npm**
- **MongoDB**
  - A local MongoDB server, or
  - A MongoDB Atlas database and its connection string

## Local setup

Run all commands from the repository root.

### 1. Install dependencies

```bash
npm install
```

### 2. Start MongoDB

If MongoDB is installed locally, start its service or run `mongod`.

If you use Atlas, create a database user, allow your IP address in Atlas
Network Access, and copy the connection string for the next step.

### 3. Configure the backend

Copy the backend environment template.

On macOS, Linux, or Git Bash:

```bash
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env`:

```env
DB_URI=mongodb://localhost/vocabBuddyDB
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
PORT=8080
NODE_ENV=development
```

- For Atlas, replace `DB_URI` with your connection string and keep the
  `vocabBuddyDB` database name in the URI.
- Replace `JWT_SECRET` before starting the backend. You can generate one with:

  ```bash
  node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
  ```

- Do not commit `server/.env`; it is ignored by Git.

The default frontend configuration works with Vite's local `/api` proxy. You
do not need a root `.env` file for the normal local setup.

### 4. Start the backend

In the first terminal:

```bash
npm start
```

The API will be available at `http://localhost:8080`. Startup stops with an
error if MongoDB cannot be reached, so confirm that the database is available
if this command fails.

### 5. Start the frontend

In a second terminal:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Local configuration reference

### Backend: `server/.env`

| Variable       | Required    | Purpose                                                               |
| -------------- | ----------- | --------------------------------------------------------------------- |
| `DB_URI`       | No\*        | MongoDB connection string                                             |
| `MONGODB_URI`  | No\*        | Alternative MongoDB connection string; takes precedence over `DB_URI` |
| `JWT_SECRET`   | Yes         | Secret used to sign authentication tokens                             |
| `FRONTEND_URL` | Yes locally | Exact frontend origin allowed by CORS                                 |
| `PORT`         | No          | API port; defaults to `8080`                                          |
| `NODE_ENV`     | No          | Set to `development` locally and `production` on a production host    |

`*` If neither MongoDB variable is set, the backend uses
`mongodb://localhost/vocabBuddyDB`.

### Frontend: `.env`

The repository includes `.env.example`. Copy it only when you need to override
the frontend API location:

```env
VITE_API_URL=
```

Keep it blank for normal local development; Vite proxies relative `/api`
requests to `http://localhost:8080`. For a backend on another origin, set
`VITE_API_URL` to that origin, for example:

```env
VITE_API_URL=https://api.example.com
```

## Using the app

After both processes are running:

1. Visit `http://localhost:5173`.
2. Sign up at `/signup`.
3. Sign in at `/signin`.
4. Search for a word on the Search tab and save it.
5. Review the saved card on the Review tab.

## Frontend routes

| Route                   | Description                          |
| ----------------------- | ------------------------------------ |
| `/`                     | Redirect to sign-up                  |
| `/signup`               | Create an account                    |
| `/signin`               | Sign in                              |
| `/dashboard/search`     | Search the dictionary and save words |
| `/dashboard/flashcards` | View and remove flashcards           |
| `/dashboard/review`     | Review cards that are due            |
| `/dashboard/stats`      | View flashcard and review statistics |
| `/dashboard/settings`   | Update or delete the account         |
| Any unknown route       | Show the 404 page                    |

## Production deployment

The included configuration targets Vercel for the frontend and an Express
host such as Render for the backend.

### Vercel frontend

Use these settings:

```text
Build command: npm run build
Output directory: dist
```

Leave `VITE_API_URL` unset so API requests use the same-origin `/api` proxy in
`vercel.json`. The included rewrite sends `/api` requests to
`https://vocab-buddy.onrender.com/api` and sends direct frontend route visits
to `index.html`.

Change the backend destination in `vercel.json` when deploying a different
API.

### Express backend

Configure these variables on the backend host:

```env
DB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vocabBuddyDB
JWT_SECRET=your-long-production-secret
FRONTEND_URL=https://your-frontend.example
NODE_ENV=production
```

Example Render commands:

```text
Build command: npm ci && npm run build
Start command: npm start
```

Production cookie authentication requires:

- HTTPS
- An exact `FRONTEND_URL` match with the frontend origin
- No trailing slash in `FRONTEND_URL`
- Backend host access allowed in MongoDB Atlas Network Access

`VITE_API_URL` is public frontend configuration. Keep database credentials and
`JWT_SECRET` only in backend environment variables.

## API routes

All authenticated routes use the HTTP-only `authToken` cookie.

### Users

| Method   | Route                         | Authentication | Description                               |
| -------- | ----------------------------- | -------------- | ----------------------------------------- |
| `POST`   | `/api/users/create`           | No             | Create a user                             |
| `POST`   | `/api/users/login`            | No             | Sign in and set the authentication cookie |
| `POST`   | `/api/users/logout`           | No             | Clear the authentication cookie           |
| `GET`    | `/api/users/me`               | Yes            | Return the authenticated user             |
| `PATCH`  | `/api/users/:userId`          | Yes, owner     | Update profile fields                     |
| `PATCH`  | `/api/users/:userId/password` | Yes, owner     | Update a password                         |
| `DELETE` | `/api/users/:userId`          | Yes, owner     | Delete a user and their flashcards        |

### Flashcards

| Method   | Route                                 | Authentication | Description                               |
| -------- | ------------------------------------- | -------------- | ----------------------------------------- |
| `GET`    | `/api/flashcards`                     | Yes            | List the authenticated user's flashcards  |
| `GET`    | `/api/flashcards/due`                 | Yes            | List flashcards due for review            |
| `POST`   | `/api/flashcards/create`              | Yes            | Create a flashcard                        |
| `POST`   | `/api/flashcards/:flashcardId/review` | Yes, owner     | Record a review and schedule the next one |
| `DELETE` | `/api/flashcards/:flashcardId`        | Yes, owner     | Delete a flashcard                        |

## Project structure

```text
src/
  api.js              Authenticated API helper
  Dashboard.jsx       Authenticated dashboard and tab routing
  context/            Authentication state
  dashboard/          Search, flashcard, review, stats, and settings views
  hooks/              Reusable React hooks
  tests/              Frontend test setup
server/
  app.js              Express application and middleware
  server.js           Environment loading, database startup, and listener
  controllers/        Request handlers
  middleware/         Authentication middleware
  models/             Mongoose schemas
  routes/             Express routes
  tests/              API integration tests
```

## Development commands

Run both test suites:

```bash
npm test
```

Run one suite:

```bash
npm run test:server
npm run test:frontend
```

Run frontend tests in watch mode:

```bash
npm run test:frontend:watch
```

Server tests use Supertest and `mongodb-memory-server`, so they do not modify
the configured database. Frontend tests use Vitest, React Testing Library, and
jsdom.

Run ESLint:

```bash
npm run lint
```

Build the production frontend:

```bash
npm run build
```

Preview the production frontend build:

```bash
npm run preview
```

## Known limitations and planned improvements

### Current limitations

- Dictionary definitions are currently limited to the English dictionary
  endpoint.
- Dictionary may produce multiple instances of words (behaviour can be
  replicated on the external API's own site) where the app is designed to
  only allow for 1 instance of such words.
- Flashcards contain definitions only; custom meanings, pronunciation audio,
  images, and tags are not supported yet.
- Review scheduling uses a small fixed interval strategy rather than a
  personalized spaced-repetition model.
- Review and progress data is personal and private, with no shared decks or
  collaborative study.
- Reminders are not sent outside the app.
- Email addresses are not verified.
- Password requirements are not yet configurable or strongly enforced.
- Password confirmation when signing up.
- And probably more\*

### Possible improvements

- Add configurable review settings and more adaptive spacing.
- Support custom flashcard content, tags, and deck organization.
- Add in-app review reminders and offline-friendly review sessions.
- Explore additional languages and richer dictionary results (though this might be dependent on the external API)
- And more! feel free to suggest :D
