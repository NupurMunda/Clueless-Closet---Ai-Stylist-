import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import pool from './config/database.js';
import redisConnection from './config/redis.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import jobsRoutes from './routes/jobs.js';
import wardrobeRoutes from './routes/wardrobe.js';
import stylistRoutes from './routes/stylist.js';
import shopRoutes from './routes/shop.js';
import './jobs/workers/index.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/stylist', stylistRoutes);
app.use('/api/shop', shopRoutes);

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Clueless Closet API v1.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth/*',
      profile: '/api/profile/*',
      wardrobe: '/api/wardrobe/*',
      stylist: '/api/stylist/*',
      shop: '/api/shop/*',
      jobs: '/api/jobs/*',
    },
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: config.nodeEnv === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\nShutting down gracefully...');
  try {
    await pool.end();
    await redisConnection.quit();
    console.log('✓ Connections closed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const server = app.listen(config.port, () => {
  console.log(`
╔═══════════════════════════════════════╗
║  Clueless Closet API Server           ║
║  Environment: ${config.nodeEnv.padEnd(23)}║
║  Port: ${config.port.toString().padEnd(31)}║
╚═══════════════════════════════════════╝
  `);
});

export default app;
