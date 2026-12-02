import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './seed.js';
import authRoutes from './routes/authRoutes.js';
import publicPropertyRoutes from './routes/publicPropertyRoutes.js';
import publicEnquiryRoutes from './routes/publicEnquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded property/agent images cleanly
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'estatex-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', publicPropertyRoutes);
app.use('/api/enquiries', publicEnquiryRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

connectDB(process.env.MONGODB_URI)
  .then(async () => {
    await ensureSeeded();
    app.listen(PORT, () => {
      console.log(`EstateX API server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start EstateX API server:', err);
    process.exit(1);
  });
