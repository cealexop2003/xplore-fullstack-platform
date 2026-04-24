/**
 * Application constants
 */

export const ROLES = {
  GAMEMASTER: 'gamemaster',
  SOLVER: 'solver'
};

export const RIDDLE_TYPES = {
  CUSTOM: 'custom',
  DEFAULT: 'default',
  DATABASE: 'database'
};

export const INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  DECLINED: 'DECLINED'
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  NOT_MODIFIED: 304,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

export const ERROR_MESSAGES = {
  ACCOUNT_NOT_FOUND: 'Account not found',
  STORY_NOT_FOUND: 'Story not found',
  PANEL_NOT_FOUND: 'Panel not found',
  RIDDLE_NOT_FOUND: 'Riddle not found',
  ANSWER_NOT_FOUND: 'Answer not found',
  HINT_NOT_FOUND: 'Hint not found',
  INVITATION_NOT_FOUND: 'Invitation not found',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  INVALID_ROLE: 'Invalid role',
  INVALID_INPUT: 'Invalid input',
  VALIDATION_ERROR: 'Validation failed',
  SERVER_ERROR: 'Internal server error',
  ONLY_GAMEMASTER: 'Only gamemaster can perform this action',
  ONLY_SOLVER: 'Only solver can perform this action'
};

export const SUCCESS_MESSAGES = {
  ANSWER_CORRECT: 'Congratulations! Your answer is correct!',
  ANSWER_INCORRECT: 'Sorry, your answer is incorrect. Try again!',
  ANSWER_SUBMITTED: 'Answer submitted successfully',
  ANSWER_CHECKED: 'Answer checked successfully',
  ROLE_UPDATED: 'User role updated successfully',
  RIDDLE_CREATED: 'Riddle created successfully',
  RIDDLE_UPDATED: 'Riddle updated successfully',
  INVITATION_SENT: 'Invitation sent successfully',
  INVITATION_UPDATED: 'Invitation response recorded successfully',
  HINT_PROVIDED: 'Hint provided successfully'
};

export const DEFAULT_VALUES = {
  PAGE: 1,
  LIMIT: 10,
  SESSION_TIMEOUT: 3 * 60 * 60 * 1000, // 3 hours in milliseconds
  MAX_HINTS_PER_RIDDLE: 3,
  MAX_ANSWER_LENGTH: 500,
  MAX_RIDDLE_CONTENT_LENGTH: 2000
};

export const VALIDATION_RULES = {
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 100,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MIN_EMAIL_LENGTH: 5,
  MAX_EMAIL_LENGTH: 255
};

export default {
  ROLES,
  RIDDLE_TYPES,
  INVITATION_STATUS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  DEFAULT_VALUES,
  VALIDATION_RULES
};
