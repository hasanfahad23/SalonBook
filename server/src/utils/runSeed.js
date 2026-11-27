import mongoose from 'mongoose';
import { connectDB, getDBStatus } from '../config/db.js';
import { seedInitialData } from './seedData.js';

try {
  await connectDB();
  if (!getDBStatus()) {
    throw new Error('Could not connect to MongoDB. Check MONGODB_URI.');
  }

  await seedInitialData();
  console.log('[Seed] Demo data is ready.');
} catch (error) {
  console.error('[Seed Error]:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
