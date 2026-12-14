require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  console.error('MONGO_URI and JWT_SECRET must be set in server/.env');
  process.exit(1);
}

// The example value is public, so tokens signed with it could be forged
if (JWT_SECRET.length < 32 || JWT_SECRET.startsWith('replace-with')) {
  console.error('JWT_SECRET must be a random string of at least 32 characters');
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
