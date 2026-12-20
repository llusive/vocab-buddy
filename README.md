# Vocab Buddy

Vocab Buddy is a React and Express application for saving vocabulary words and their meanings. The server uses MongoDB for storage, bcrypt for password hashing, and JWT cookies for authentication.

## Features

- Sign up and sign in from dedicated React pages
- Restore login state after a page refresh with HTTP-only JWT cookies
- Use an authenticated dashboard with Search, Saved Words, and Settings tabs
- Search the public dictionary API and save definitions
- Create, list, and remove saved words for the authenticated user
- Update an email address or password
- Sign out or delete an account
- Handle expired sessions, global 401 responses, and unknown routes
- Hash and compare passwords with bcrypt
- Validate MongoDB IDs and handle API errors
- Test the server with Supertest and the frontend with Vitest

## Project Structure

```text
src/
  context/            Authentication state
  dashboard/          Search, Saved Words, and Settings tabs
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
| `/dashboard/saved-words` | View and remove saved words |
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

Create `server/.env`:

```env
DB_URI=mongodb://localhost/vocabBuddyDB
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
PORT=8080
```

`DB_URI` is required for a hosted database. `JWT_SECRET` must be set before starting the server.

## Running the Application

Start the frontend:

```bash
npm run dev
```

Start the server:

```bash
npm start
```

The frontend defaults to `http://localhost:5173`, and the server defaults to `http://localhost:8080`.

## Production deployment

Configure the frontend host with:

```env
VITE_API_URL=https://your-express-api.example
```

Configure the backend host with:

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

### Saved Words

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/savedWords` | Yes | List the authenticated user's saved words |
| `POST` | `/api/savedWords/create` | Yes | Create a saved word |
| `DELETE` | `/api/savedWords/:savedWordId` | Yes, owner | Delete a saved word |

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

The server tests use Supertest and `mongodb-memory-server`, so they do not modify the configured database. Frontend tests use Vitest and React Testing Library with jsdom.

Run ESLint:

```bash
npm run lint
```

Build the frontend:

```bash
npm run build
```
