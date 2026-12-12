import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided connection URI.
 * Exits the process on initial connection failure during normal server startup.
 */
export async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://localhost:27017/job_tracker';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri);
  return conn;
}
