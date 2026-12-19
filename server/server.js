import dotenv from 'dotenv';
import express from 'express';
import './dbConnect.js';
import savedWordRoutes from './routes/savedWordRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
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