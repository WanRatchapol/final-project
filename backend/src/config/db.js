import mongoose from 'mongoose';

let connectionAttempts = 0;
const MAX_ATTEMPTS = 5;

/**
 * Connect to MongoDB with retry logic.
 * Logs connection status for API monitoring (Function 3.2).
 */
const connectDB = async () => {
  try {
    connectionAttempts += 1;
    console.log(`[DB] Connection attempt ${connectionAttempts}/${MAX_ATTEMPTS}...`);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    connectionAttempts = 0; // reset on success
  } catch (err) {
    console.error(`[DB] Connection failed: ${err.message}`);

    if (connectionAttempts < MAX_ATTEMPTS) {
      const delay = Math.min(1000 * 2 ** connectionAttempts, 30000);
      console.log(`[DB] Retrying in ${delay / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return connectDB();
    } else {
      console.error('[DB] Max retry attempts reached. Exiting.');
      process.exit(1);
    }
  }
};

export default connectDB;
