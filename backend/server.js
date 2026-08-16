import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chatRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { initPurgeCronJob } from './jobs/purgeJob.js';

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy for accurate client IP identification on Render / load balancers
app.set('trust proxy', 1);

// Configured origins for CORS
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(null, true); // Allow during initial setup or specify strict match
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Root health check endpoint for Render deployment verification
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// API health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Pramiti Backend API',
    timestamp: new Date().toISOString()
  });
});

// Chat API Routes
app.use('/api/chat', chatRoutes);

// Admin Console API Routes
app.use('/api/admin', adminRoutes);

// Initialize Automated 7-Day Data Purge Background Cron Job
initPurgeCronJob();

// Global 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Pramiti Backend running on port ${PORT}`);
});

export default app;
