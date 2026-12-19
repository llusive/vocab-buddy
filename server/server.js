import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import './dbConnect.js';
import savedWordRoutes from './routes/savedWordRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config({ path: './server/.env' });

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

// parse requests of content-type - application/json
app.use(express.json());
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to my MongoDB application."
  });
});

// routes
app.use("/api/users", userRoutes);
app.use("/api/savedWords", savedWordRoutes);

// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});