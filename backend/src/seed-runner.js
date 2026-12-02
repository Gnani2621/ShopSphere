import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { initializeData } from './seed.js';
dotenv.config();
try {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from backend/.env');
  await mongoose.connect(process.env.MONGO_URI);
  await initializeData();
} catch (err) {
  console.error('Seed/init failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
