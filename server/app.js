import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import savedWordRoutes from './routes/savedWordRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// The browser origin is configurable because local, preview, and production URLs differ.
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin include server-to-server clients and curl.
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to my MongoDB application."
  });
});

// routes
app.use("/api/users", userRoutes);
app.use("/api/savedWords", savedWordRoutes);

// Final API fallback after no route matched.
app.use((req, res) => {
  res.status(404).send({
    result: 404,
    error: 'Route not found'
  });
});

// Unexpected errors are logged privately and returned as a safe public 500.
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).send({
    result: 500,
    error: 'Internal server error'
  });
});

export default app;