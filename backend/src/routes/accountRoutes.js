/**
 * Account Routes
 * All routes related to accounts and their operations
 */

import express from 'express';
import * as accountController from '../controllers/accountController.js';
import { 
  validateIdParams, 
  validateRole,
  validateRiddleCreation,
  validateAnswerSubmission,
  validateInvitationStatus
} from '../middleware/validation.js';

const router = express.Router();

// Search account by username 
router.get('/search', accountController.searchAccountByUsername);

// FR10: Update user role
// PUT /api/account/:id
router.put(
  '/:id',
  validateIdParams,
  validateRole,
  accountController.updateAccountRole
);

// DELETE /api/account/:id
router.delete(
  '/:id',
  validateIdParams,
  accountController.deleteAccount
);


// FR11: Get all stories
// GET /api/account/:id/story
router.get(
  '/:id/story',
  validateIdParams,
  accountController.getAllStories
);

// FR11: Get specific story
// GET /api/account/:id/story/:story-id
router.get(
  '/:id/story/:storyId',
  validateIdParams,
  accountController.getStoryById
);

// FR27: Get all panels for a story
// GET /api/account/:id/story/:story-id/panel
router.get(
  '/:id/story/:storyId/panel',
  validateIdParams,
  accountController.getAllPanels
);

// FR13 & FR27: Get specific panel
// GET /api/account/:id/story/:story-id/panel/:panel-id
router.get(
  '/:id/story/:storyId/panel/:panelId',
  validateIdParams,
  accountController.getPanelById
);

// FR22: Create custom riddle (Gamemaster)
// POST /api/account/:id/story/:story-id/riddle
router.post(
  '/:id/story/:storyId/riddle',
  validateIdParams,
  validateRiddleCreation,
  accountController.createCustomRiddle
);

// FR30: Update riddle (Integrate custom riddle to story)
// PUT /api/account/:id/story/:story-id/riddle/:riddle-id
router.put(
  '/:id/story/:storyId/riddle/:riddleId',
  validateIdParams,
  accountController.updateRiddle
);

// FR12: Submit answer to riddle (Solver)
// POST /api/account/:id/story/:story-id/riddle/:riddle-id/answer
router.post(
  '/:id/story/:storyId/riddle/:riddleId/answer',
  validateIdParams,
  validateAnswerSubmission,
  accountController.submitAnswer
);

// FR17: Get hint for riddle (Solver)
// GET /api/account/:id/story/:story-id/riddle/:riddle-id/hint/:hint-id
router.get(
  '/:id/story/:storyId/riddle/:riddleId/hint/:hintId',
  validateIdParams,
  accountController.getHint
);

// FR24: Get all riddles from database (Gamemaster)
// GET /api/account/:id/riddle
router.get(
  '/:id/riddle',
  validateIdParams,
  accountController.getAllRiddles
);
// Get riddles for a specific story
// GET /api/account/:id/story/:story-id/riddle
router.get(
  '/:id/story/:storyId/riddle',
  validateIdParams,
  accountController.getStoryRiddles
);

// FR23: Get all answers (Gamemaster)
// GET /api/account/:id/answer
router.get(
  '/:id/answer',
  validateIdParams,
  accountController.getAllAnswers
);

// FR23: Get specific answer (Gamemaster)
// GET /api/account/:id/answer/:answer-id
router.get(
  '/:id/answer/:answerId',
  validateIdParams,
  accountController.getAnswerById
);

// FR21: Create invitation (Gamemaster)
// POST /api/account/:id/invitation
router.post(
  '/:id/invitation',
  validateIdParams,
  accountController.createInvitation
);

// FR??: Get all invitations for a user
// GET /api/account/:id/invitation
router.get(
  '/:id/invitation',
  validateIdParams,
  accountController.getAllInvitations
);


// FR29: Respond to invitation (Solver)
// PUT /api/account/:id/invitation/:invitation-id
router.put(
  '/:id/invitation/:invitationId',
  validateIdParams,
  validateInvitationStatus,
  accountController.respondToInvitation
);

export default router;
