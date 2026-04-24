/**
 * Express Application Configuration
 */

import dotenv from 'dotenv';
dotenv.config();               

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { getLogger } from './middleware/logger.js';

const app = express();

// CORS configuration (must be before helmet)
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:3000', 
    'http://localhost:5173', 
    'http://localhost:3001',
    'https://xplorefrontend.onrender.com'
  ],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Security middleware (after CORS)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting - configurable via environment variables
// For performance tests, set high limits in .env or CI environment
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    data: null,
    error: 'Rate limit exceeded'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// Compression middleware
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware - disabled in test/production for performance
if (process.env.NODE_ENV === 'development' && !process.env.DISABLE_LOGGING) {
  app.use(getLogger());
}

// Request timestamp
app.use((req, _, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// Welcome route
app.get('/', (res) => {
  res.json({
    success: true,
    message: 'Welcome to Xplore API',
    description: 'Educational storytelling Web Application - Making education fun through interactive learning',
    version: '1.0.0',
    documentation: '/api/health',
    endpoints: {
      health: 'GET /api/health',
      accounts: 'GET /api/account/:id',
      stories: 'GET /api/account/:id/story',
      riddles: 'GET /api/account/:id/riddle',
      answers: 'GET /api/account/:id/answer',
      invitations: 'POST /api/account/:id/invitation'
    }
  });
});

// API routes
app.use('/api', routes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
