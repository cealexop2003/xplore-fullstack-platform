/**
 * Request validation middleware
 */

import { validationResult } from 'express-validator';
import { validationErrorResponse } from '../utils/responses.js';
import { 
  isValidRole, 
  isValidRiddleType, 
  isValidInvitationStatus,
  isPositiveInteger 
} from '../utils/validators.js';

/**
 * Handle validation errors from express-validator
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return validationErrorResponse(res, errors.array());
  }
  
  next();
};

/**
 * Validate role in request body
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateRole = (req, res, next) => {
  const { role } = req.body;
  
  if (role && !isValidRole(role)) {
    return validationErrorResponse(res, [{
      field: 'role',
      message: 'Invalid role. Must be "gamemaster" or "solver"'
    }]);
  }
  
  next();
};

/**
 * Validate riddle type in request body
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateRiddleType = (req, res, next) => {
  const riddleType = req.body.riddle_type || req.body.riddle?.riddle_type;
  
  if (riddleType && !isValidRiddleType(riddleType)) {
    return validationErrorResponse(res, [{
      field: 'riddle_type',
      message: 'Invalid riddle type. Must be "custom", "default", or "database"'
    }]);
  }
  
  next();
};

/**
 * Validate invitation status in request body
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateInvitationStatus = (req, res, next) => {
  const { status } = req.body;
  
  if (status && !isValidInvitationStatus(status)) {
    return validationErrorResponse(res, [{
      field: 'status',
      message: 'Invalid status. Must be "PENDING", "ACCEPTED", "REJECTED", or "DECLINED"'
    }]);
  }
  
  next();
};

/**
 * Validate ID parameters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateIdParams = (req, res, next) => {
  const params = ['id', 'storyId', 'riddleId', 'panelId', 'answerId', 'hintId', 'invitationId'];
  const errors = [];
  
  params.forEach(param => {
    if (req.params[param] && !isPositiveInteger(req.params[param])) {
      errors.push({
        field: param,
        message: `${param} must be a positive integer`
      });
    }
  });
  
  if (errors.length > 0) {
    return validationErrorResponse(res, errors);
  }
  
  next();
};

/**
 * Validate answer submission
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateAnswerSubmission = (req, res, next) => {
  const { answer } = req.body;
  const errors = [];
  
  if (!answer) {
    errors.push({ field: 'answer', message: 'Answer object is required' });
  } else {
    if (!answer.answerText || answer.answerText.trim() === '') {
      errors.push({ field: 'answer.answerText', message: 'Answer text is required' });
    }
    if (answer.answerText && answer.answerText.length > 500) {
      errors.push({ field: 'answer.answerText', message: 'Answer text must not exceed 500 characters' });
    }
  }
  
  if (errors.length > 0) {
    return validationErrorResponse(res, errors);
  }
  
  next();
};

/**
 * Validate riddle creation
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateRiddleCreation = (req, res, next) => {
  const { riddle } = req.body;
  const errors = [];
  
  if (!riddle) {
    errors.push({ field: 'riddle', message: 'Riddle object is required' });
  } else {
    if (!riddle.riddle_content || riddle.riddle_content.trim() === '') {
      errors.push({ field: 'riddle.riddle_content', message: 'Riddle content is required' });
    }
    if (!riddle.correct_answer || riddle.correct_answer.trim() === '') {
      errors.push({ field: 'riddle.correct_answer', message: 'Correct answer is required' });
    }
    if (!riddle.riddle_type) {
      errors.push({ field: 'riddle.riddle_type', message: 'Riddle type is required' });
    }
  }
  
  if (errors.length > 0) {
    return validationErrorResponse(res, errors);
  }
  
  next();
};

export default {
  handleValidationErrors,
  validateRole,
  validateRiddleType,
  validateInvitationStatus,
  validateIdParams,
  validateAnswerSubmission,
  validateRiddleCreation
};
