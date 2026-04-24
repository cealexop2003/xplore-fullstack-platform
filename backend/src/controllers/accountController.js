/**
 * Account Controller
 * Handles HTTP requests for account operations
 */

import accountService from '../services/accountService.js';
import storyService from '../services/storyService.js';
import answerService from '../services/answerService.js';
import riddleService from '../services/riddleService.js';
import panelService from '../services/panelService.js';
import hintService from '../services/hintService.js';
import invitationService from '../services/invitationService.js';
import { successResponse } from '../utils/responses.js';
import { SUCCESS_MESSAGES, HTTP_STATUS } from '../config/constants.js';

/**
 * FR10: Update user role
 * PUT /api/account/:id
 */
export const updateAccountRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const account = await accountService.updateAccountRole(id, role);
    
    return successResponse(
      res,
      account,
      SUCCESS_MESSAGES.ROLE_UPDATED,
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR11: Get all stories for user to choose from
 * GET /api/account/:id/story
 */
export const getAllStories = async (req, res, next) => {
  try {
    const { id } = req.params;

    // ✅ Make sure the account exists (works in mock + DB mode)
    await accountService.getAccountById(id); 
    // If it doesn't exist, this throws NotFoundError('Account')
    // and your global error handler will send a 404.

    const stories = await storyService.getAllStories();

    return successResponse(
      res,
      stories,
      'Stories retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR11: Get specific story
 * GET /api/account/:id/story/:story-id
 */
export const getStoryById = async (req, res, next) => {
  try {
    const { 'storyId': storyId } = req.params;
    
    const story = await storyService.getStoryById(storyId);
    
    return successResponse(
      res,
      story,
      'Story retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR12: Submit answer to riddle (Solver)
 * POST /api/account/:id/story/:story-id/riddle/:riddle-id/answer
 */
export const submitAnswer = async (req, res, next) => {
  try {
    const { id, 'riddleId': riddleId } = req.params;
    const { answer } = req.body;

    const answerData = {
      riddleId: parseInt(riddleId),
      solverId: parseInt(id),
      answerText: answer.answerText,
      attemptNumber: answer.attemptNumber || 1,
      hintsUsed: answer.hintsUsed || 0
    };

    const createdAnswer = await answerService.createAnswer(answerData);
    
    const message = createdAnswer.isCorrect 
      ? SUCCESS_MESSAGES.ANSWER_CORRECT 
      : SUCCESS_MESSAGES.ANSWER_INCORRECT;
    
    return successResponse(
      res,
      createdAnswer,
      message,
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR13 & FR27: Get specific panel
 * GET /api/account/:id/story/:story-id/panel/:panel-id
 */
export const getPanelById = async (req, res, next) => {
  try {
    const { 'storyId': storyId, 'panelId': panelId } = req.params;
    
    const panel = await panelService.getPanelById(storyId, panelId);
    
    return successResponse(
      res,
      panel,
      'Panel retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR14: Check answer correctness
 * PUT /api/answer/:answer-id
 */
export const checkAnswerCorrectness = async (req, res, next) => {
  try {
    const { 'answerId': answerId } = req.params;
    
    const answer = await answerService.checkAnswerCorrectness(answerId);
    
    const message = answer.isCorrect 
      ? SUCCESS_MESSAGES.ANSWER_CORRECT 
      : SUCCESS_MESSAGES.ANSWER_INCORRECT;
    
    return successResponse(
      res,
      { isCorrect: answer.isCorrect, answer },
      message,
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR17: Get hint for riddle (Solver)
 * GET /api/account/:id/story/:story-id/riddle/:riddle-id/hint/:hint-id
 */
export const getHint = async (req, res, next) => {
  try {
    const { id, 'riddleId': riddleId, 'hintId': hintId } = req.params;
    
    const hint = await hintService.getHintById(riddleId, hintId);
    
    // Mark hint as accepted by solver
    await hintService.acceptHint(riddleId, hintId, id);
    
    return successResponse(
      res,
      hint,
      SUCCESS_MESSAGES.HINT_PROVIDED,
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR21: Create invitation (Gamemaster)
 * POST /api/account/:id/invitation
 */
export const createInvitation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Invitation } = req.body;

    const invitationData = {
      fromGamemaster: parseInt(id),
      toSolver: Invitation.to?.id || Invitation.to,
      storyId: Invitation.storyId,
      message: Invitation.message,
      status: Invitation.status || 'PENDING'
    };

    const invitation = await invitationService.createInvitation(invitationData);
    
    return successResponse(
      res,
      invitation,
      SUCCESS_MESSAGES.INVITATION_SENT,
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR22: Create custom riddle (Gamemaster)
 * POST /api/account/:id/story/:story-id/riddle
 */
export const createCustomRiddle = async (req, res, next) => {
  try {
    const { id, 'storyId': storyId } = req.params;
    const { riddle } = req.body;

    const riddleData = {
      ...riddle,
      storyId: parseInt(storyId),
      createdBy: parseInt(id),
      riddleType: riddle.riddle_type || 'custom',
      riddleContent: riddle.riddle_content,
      correctAnswer: riddle.correct_answer,
      answered: false
    };

    const createdRiddle = await riddleService.createRiddle(storyId, riddleData);
    
    return successResponse(
      res,
      createdRiddle,
      SUCCESS_MESSAGES.RIDDLE_CREATED,
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR23: Get specific answer (Gamemaster)
 * GET /api/account/:id/answer/:answer-id
 */
export const getAnswerById = async (req, res, next) => {
  try {
    const { 'answerId': answerId } = req.params;
    
    const answer = await answerService.getAnswerById(answerId);
    
    return successResponse(
      res,
      answer,
      'Answer retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR23: Get all answers for invited solvers (Gamemaster)
 * GET /api/account/:id/answer
 */
export const getAllAnswers = async (res, next) => {
  try {
    const answers = await answerService.getAllAnswers();
    
    return successResponse(
      res,
      answers,
      'Answers retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR24: Get riddles from database (Gamemaster)
 * GET /api/account/:id/riddle
 */
export const getAllRiddles = async (res, next) => {
  try {
    const riddles = await riddleService.getAllRiddles();
    
    return successResponse(
      res,
      riddles,
      'Riddles retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};
/**
 * Get riddles for a specific story
 * GET /api/account/:id/story/:story-id/riddle
 */
export const getStoryRiddles = async (req, res, next) => {
  try {
    const { 'storyId': storyId } = req.params;
    
    const riddles = await riddleService.getRiddlesByStoryId(storyId);
    
    return successResponse(
      res,
      riddles,
      'Story riddles retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR27: Get all panels for a story (Gamemaster)
 * GET /api/account/:id/story/:story-id/panel
 */
export const getAllPanels = async (req, res, next) => {
  try {
    const { 'storyId': storyId } = req.params;
    
    const panels = await panelService.getPanelsByStoryId(storyId);
    
    return successResponse(
      res,
      panels,
      'Panels retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR29: Accept/Decline invitation (Solver)
 * PUT /api/account/:id/invitation/:invitation-id
 */
export const respondToInvitation = async (req, res, next) => {
  try {
    const { 'invitationId': invitationId } = req.params;
    const { status } = req.body;

    const invitation = await invitationService.updateInvitationStatus(
      invitationId,
      status
    );
    
    return successResponse(
      res,
      invitation,
      SUCCESS_MESSAGES.INVITATION_UPDATED,
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * FR30: Integrate custom riddle to story (Gamemaster)
 * PUT /api/account/:id/story/:story-id/riddle/:riddle-id
 */
export const updateRiddle = async (req, res, next) => {
  try {
    const { 'storyId': storyId, 'riddleId': riddleId } = req.params;
    const updateData = req.body;

    const riddle = await riddleService.updateRiddle(storyId, riddleId, updateData);
    
    return successResponse(
      res,
      riddle,
      SUCCESS_MESSAGES.RIDDLE_UPDATED,
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete account (Additional endpoint)
 * DELETE /api/account/:id
 */
export const deleteAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    await accountService.deleteAccount(id);
    
    return successResponse(
      res,
      null,
      'Account deleted successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};
/**
 * Get all invitations for a user (Gamemaster or Solver)
 * GET /api/account/:id/invitation
 */
export const getAllInvitations = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate that account exists (works with mock and DB)
    await accountService.getAccountById(id);

    // Retrieve invitations (sent or received)
    const invitations = await invitationService.getInvitationsByAccountId(id);

    return successResponse(
      res,
      invitations,
      'Invitations retrieved successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    next(error);
  }
};
/**
 * Search for account by username
 * GET /account/search?username=<username>
 */
/**
 * Search for account by username
 * GET /api/account/search?username=<username>
 */
export const searchAccountByUsername = async (req, res, next) => {
  try {
    const { username } = req.query;
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const account = await accountService.getAccountByUsername(username);
    return successResponse(res, account, 'Account found', HTTP_STATUS.OK);
  } catch (error) {
    next(error);
  }
};

export default {
  updateAccountRole,
  getAllStories,
  getStoryById,
  submitAnswer,
  getPanelById,
  checkAnswerCorrectness,
  getHint,
  createInvitation,
  createCustomRiddle,
  getAnswerById,
  getAllAnswers,
  getAllRiddles,
  getStoryRiddles,
  getAllPanels,
  respondToInvitation,
  updateRiddle,
  deleteAccount,
  getAllInvitations,
  searchAccountByUsername
};
