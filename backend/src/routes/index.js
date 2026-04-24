/**
 * Main API Routes
 * Mounts all route modules
 */

import express from 'express';
import accountRoutes from './accountRoutes.js';
import answerRoutes from './answerRoutes.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (res) => {
  res.json({
    success: true,
    message: 'Xplore API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Mount route modules
router.use('/account', accountRoutes);
router.use('/answer', answerRoutes);

export default router;
