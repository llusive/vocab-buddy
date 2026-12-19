import dotenv from 'dotenv';
import express from 'express';
import './dbConnect.js';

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

// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});