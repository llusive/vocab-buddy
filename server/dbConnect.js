'use strict';
import 'dotenv/config';
import mongoose from 'mongoose';
// Use 127.0.0.1 instead of localhost if local MongoDB resolution fails.
const uri =
  process.env.DB_URI || 'mongodb://localhost/vocabBuddyDB';
const db = mongoose.connection;
// Log connection errors that occur after the initial connection attempt
db.on(
  'error',
  console.error.bind(console, 'MongoDB connection error:')
);

// Connect before the server starts so requests never run without a database
const connectToDatabase = async () => {
  await mongoose.connect(uri);
  console.log('MongoDB Connected');
};

export default mongoose;
export { connectToDatabase };