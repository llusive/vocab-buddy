import mongoose from 'mongoose';
// Use 127.0.0.1 instead of localhost if local MongoDB resolution fails.
// Hosted environments take precedence through MONGODB_URI or DB_URI.
const uri =
  process.env.MONGODB_URI ||
  process.env.DB_URI ||
  'mongodb://localhost/vocabBuddyDB';
const db = mongoose.connection;
// Report errors that occur after the startup connection has succeeded.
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