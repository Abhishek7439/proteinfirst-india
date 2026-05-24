/**
 * ProteinFirst India — Express Server
 *
 * "Indians are protein deficient. You don't have to be."
 * Inspired by Figuring Out Podcast FO501 — Raj Shamani × Prashant Desai
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { logger } from './utils/logger';
import { apiLimiter } from './middlewares/rateLimit';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { initNotificationJobs } from './jobs/notificationJob';
import { initializeElasticsearch } from './config/elasticsearch';

// Route imports
import authRoutes from './routes/auth';
import foodRoutes from './routes/food';
import mealRoutes from './routes/meal';
import analyticsRoutes from './routes/analytics';
import userRoutes from './routes/user';
import familyRoutes from './routes/family';
import whatsappRoutes from './routes/whatsapp';
import { setupSwagger } from './config/swagger';

const app = express();

// ===== MIDDLEWARE =====
app.use(helmet());
app.use(cors({
  origin: env.NODE_ENV === 'production'
    ? ['https://proteinfirst.in', 'https://www.proteinfirst.in']
    : ['http://localhost:3000', 'http://localhost:8081', 'http://localhost:19006'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
// Twilio sends urlencoded requests
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', {
  stream: { write: (message: string) => logger.info(message.trim()) },
}));

// Rate limiting
app.use('/api/', apiLimiter);

// ===== HEALTH CHECK =====
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'proteinfirst-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ===== API ROUTES =====
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/foods', foodRoutes);
app.use('/api/v1/meals', mealRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/family', familyRoutes);
app.use('/api/v1/whatsapp', whatsappRoutes);

// ===== API DOCS =====
setupSwagger(app);

// ===== ERROR HANDLING =====
app.use(notFoundHandler);
app.use(errorHandler);

// ===== START SERVER =====
const PORT = parseInt(env.PORT);

async function start() {
  try {
    // Initialize Elasticsearch (non-blocking — falls back to PostgreSQL)
    initializeElasticsearch().catch(() => {
      logger.warn('Elasticsearch initialization skipped');
    });

    // Initialize notification cron jobs
    if (env.NODE_ENV !== 'test') {
      initNotificationJobs();
    }

    app.listen(PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║   🇮🇳  ProteinFirst India API                        ║
║                                                      ║
║   "Indians are protein deficient.                    ║
║    You don't have to be."                            ║
║                                                      ║
║   Server:  http://localhost:${PORT}                    ║
║   Health:  http://localhost:${PORT}/health              ║
║   Mode:    ${env.NODE_ENV.padEnd(12)}                        ║
║                                                      ║
║   Inspired by Figuring Out FO501                     ║
║   Raj Shamani × Prashant Desai                       ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

export default app;
