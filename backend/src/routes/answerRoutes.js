/**
 * Answer Routes
 * Routes for answer operations
 */

import express from 'express';
import * as accountController from '../controllers/accountController.js';
import { validateIdParams } from '../middleware/validation.js';

const router = express.Router();

// FR14: Check answer correctness
// PUT /api/answer/:answer-id
router.put(
  '/:answerId',
  validateIdParams,
  accountController.checkAnswerCorrectness
);

export default router;
