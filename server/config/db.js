const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the MONGO_URI environment variable.
 * Avoids logging sensitive credentials on success or failure.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<db_password>')) {
    console.error(
      'MongoDB Configuration Error: MONGO_URI is missing or still contains the <db_password> placeholder in server/.env.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  } catch (error) {
    // Log error name and safe message without exposing connection string credentials
    const safeMessage = error.message
      ? error.message.replace(/mongodb(\+srv)?:\/\/[^@]+@/gi, 'mongodb$1://<credentials>@')
      : 'Unknown database connection error';
    console.error(`MongoDB Connection Error: ${safeMessage}`);
    process.exit(1);
  }
};

module.exports = connectDB;
