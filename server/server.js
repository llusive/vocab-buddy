import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

await import('./dbConnect.js');
const { default: app } = await import('./app.js');

// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});