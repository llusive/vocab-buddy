// Production receives env vars from the host; local development loads files.
if (process.env.NODE_ENV !== 'production') {
  const { default: dotenv } = await import('dotenv');

  dotenv.config({
    path: [
      './server/.env',
      './server/atlas-credentials.env'
    ]
  });
}

// Load database code after env vars so its URI is not captured too early.
const { connectToDatabase } = await import('./dbConnect.js');

try {
  // Do not start the app unless MongoDB is reachable
  await connectToDatabase();
} catch (error) {
  console.error(`MongoDB Error: ${error.message}`);
  process.exit(1);
}

// Import the app only after the database connection succeeds
const { default: app } = await import('./app.js');

// Set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});