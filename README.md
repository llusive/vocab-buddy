# Vocab Buddy

Vocab Buddy is a React and Express application for saving vocabulary words and their meanings. The server uses MongoDB for storage, bcrypt for password hashing, and JWT cookies for authentication.

## Features

- Sign up and sign in from dedicated, responsive React pages
- Restore login state after a page refresh with HTTP-only JWT cookies
- Use an authenticated dashboard with Search, Flashcards, Review, Stats, and Settings tabs
- Review due flashcards using Good, Unsure, and Bad memory ratings
- Search the public dictionary API and save definitions
- Create, list, and remove flashcards for the authenticated user
- Update an email address or password
- Sign out or delete an account
- Handle expired sessions, global 401 responses, and unknown routes
- Hash and compare passwords with bcrypt
- Validate MongoDB IDs and handle API errors
- Test the server with Supertest and the frontend with Vitest

## Project Structure

```text
src/
  api.js              Shared authenticated API helper
  Dashboard.jsx       Authenticated dashboard and tab routing
  context/            Authentication state
  dashboard/          Search, Flashcards, Review, Stats, and Settings tabs
  hooks/              Reusable React hooks
  tests/              Frontend test setup
server/
  app.js              Express application and middleware
  server.js           Database startup and HTTP listener
  controllers/        Request handlers
  middleware/         Authentication middleware
  models/             Mongoose schemas
  routes/             Express routes
  tests/              API integration tests
```

## Frontend Routes

| Route | Description |
| --- | --- |
| `/signup` | Create an account |
| `/signin` | Sign in |
| `/dashboard/search` | Search the dictionary and save words |
| `/dashboard/flashcards` | View and remove flashcards |
| `/dashboard/review` | Review flashcards that are due |
| `/dashboard/stats` | View flashcard and review statistics |
| `/dashboard/settings` | Update account details or password |
| Any unknown route | Show a 404 page |

## Requirements

- Node.js 20 or newer
- npm
- MongoDB, either local or hosted

## Installation

```bash
npm install
```

Copy the environment templates:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
```

The root `.env` configures the frontend API URL:

```env
VITE_API_URL=http://localhost:8080
```

`server/.env` configures the local backend:

```env
DB_URI=mongodb://localhost/vocabBuddyDB
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
PORT=8080
NODE_ENV=development
```

`DB_URI` is required for a hosted database. `JWT_SECRET` must be set before starting the server.

When using MongoDB Atlas locally, add your Atlas connection string to `DB_URI`.
Do not commit real credentials.

## Running the Application

Start the frontend and backend in separate terminals.

Frontend:

```bash
npm run dev
```

Backend:

```bash
npm start
```

The frontend defaults to `http://localhost:5173`, and the server defaults to `http://localhost:8080`.

## Production deployment

The frontend is configured for Vercel and the Express backend for a host such
as Render.

Vercel uses the same-origin `/api` proxy configured in `vercel.json`. Leave
`VITE_API_URL` unset in Vercel.

For local development, the root `.env` uses:

```env
VITE_API_URL=http://localhost:8080
```

This avoids third-party cookie restrictions on mobile browsers by keeping the
production API under the Vercel origin.

Configure Render or the backend host with:

```env
DB_URI=mongodb+srv://your-atlas-connection-string
JWT_SECRET=your-long-production-secret
FRONTEND_URL=https://your-frontend.example
NODE_ENV=production
```

`VITE_API_URL` is public frontend configuration. Database credentials and
`JWT_SECRET` must only be configured in the backend host's environment.

The included `vercel.json` rewrites frontend routes to `index.html`, allowing
direct visits to dashboard URLs.

Render settings:

```text
Build command: npm ci && npm run build
Start command: npm start
```

Configure Atlas Network Access to allow the backend host, and ensure the Atlas
URI includes the `vocabBuddyDB` database name. A complete `DB_URI` has this
shape:

```env
DB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vocabBuddyDB
```

In production, cookie authentication requires HTTPS, exact CORS origin
matching, and `FRONTEND_URL` without a trailing slash.

## API Routes

### Users

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/create` | No | Create a user |
| `POST` | `/api/users/login` | No | Login and set an authentication cookie |
| `POST` | `/api/users/logout` | No | Clear the authentication cookie |
| `GET` | `/api/users/me` | Yes | Return the authenticated user |
| `GET` | `/api/users` | No | Return all users |
| `PATCH` | `/api/users/:userId` | Yes, owner | Update profile fields |
| `PATCH` | `/api/users/:userId/password` | Yes, owner | Update a password |
| `DELETE` | `/api/users/:userId` | Yes, owner | Delete a user |

### Flashcards

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/flashcards` | Yes | List the authenticated user's flashcards |
| `GET` | `/api/flashcards/due` | Yes | List flashcards due for review |
| `POST` | `/api/flashcards/create` | Yes | Create a flashcard |
| `POST` | `/api/flashcards/:flashcardId/review` | Yes, owner | Record a review and schedule the next one |
| `DELETE` | `/api/flashcards/:flashcardId` | Yes, owner | Delete a flashcard |

## Testing

Run all server and frontend tests:

```bash
npm test
```

Run each suite separately:

```bash
npm run test:server
npm run test:frontend
```

Run frontend tests in watch mode:

```bash
npm run test:frontend:watch
```

The server tests use Supertest and `mongodb-memory-server`, so they do not
modify the configured database. Frontend tests use Vitest and React Testing
Library with jsdom. The current suite includes 9 server tests and 36 frontend
tests.

Run ESLint:

```bash
npm run lint
```

Build the frontend:

```bash
npm run build
```
```
