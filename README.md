# Vocab Buddy

Vocab Buddy is a React and Express application for saving vocabulary words and their meanings. The server uses MongoDB for storage, bcrypt for password hashing, and JWT cookies for authentication.

## Features

- Create, update, and delete users
- Login and logout with HTTP-only JWT cookies
- Verify the logged-in user after a page refresh
- Hash and compare passwords with bcrypt
- Create, list, and delete saved words
- Filter saved words by authenticated user
- Validate MongoDB IDs and handle API errors
- Test API endpoints with Supertest and an in-memory MongoDB

## Project Structure

```text
src/                  React frontend
server/
  app.js              Express application and middleware
  server.js           Database startup and HTTP listener
  controllers/        Request handlers
  middleware/         Authentication middleware
  models/             Mongoose schemas
  routes/             Express routes
  tests/              API integration tests
```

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

Protected requests use the HTTP-only `authToken` cookie set by login. Frontend requests must include credentials:

```js
fetch('/api/users/me', {
  credentials: 'include'
});
```

## Testing

Run the API integration tests:

```bash
npm test
```

The tests use Supertest and `mongodb-memory-server`, so they do not modify the configured MongoDB database.

Run ESLint:

```bash
npm run lint
```

Build the frontend:

```bash
npm run build
```
