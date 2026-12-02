import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import { initializeData } from './seed.js';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'healthy', service: 'shopsphere-api', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

const port = process.env.PORT || 5000;
async function start() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from backend/.env');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    await initializeData();
    app.listen(port, '0.0.0.0', () => console.log(`API listening on ${port}`));
  } catch (err) {
    console.error('Backend startup failed:', err.message);
    process.exit(1);
  }
}
start();
