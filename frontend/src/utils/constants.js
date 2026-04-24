/**
 * Application Constants
 * Centralized configuration and constant values
 */

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api';
export const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT) || 10000;

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: process.env.REACT_APP_TOKEN_KEY || 'xplore_auth_token',
  USER: process.env.REACT_APP_USER_KEY || 'xplore_user_data',
  CURRENT_STORY: 'xplore_current_story',
  CURRENT_PANEL: 'xplore_current_panel',
  SETTINGS: 'xplore_settings'
};

// User Roles
export const ROLES = {
  GAMEMASTER: 'gamemaster',
  SOLVER: 'solver'
};

// Riddle Types
export const RIDDLE_TYPES = {
  DEFAULT: 'default',
  CUSTOM: 'custom',
  DATABASE: 'database'
};

// Invitation Status
export const INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  DECLINED: 'DECLINED'
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  AUTHENTICATION_FAILED: 'Authentication failed. Please login again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  EMAIL_EXISTS: 'An account with this email already exists.',
  ACCOUNT_NOT_FOUND: 'Account not found.',
  STORY_NOT_FOUND: 'Story not found.',
  RIDDLE_NOT_FOUND: 'Riddle not found.',
  PANEL_NOT_FOUND: 'Panel not found.',
  INVALID_ANSWER: 'Please provide an answer.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in!',
  REGISTRATION_SUCCESS: 'Account created successfully!',
  ROLE_UPDATED: 'Role updated successfully!',
  ANSWER_CORRECT: 'Correct answer! Moving to next panel...',
  ANSWER_INCORRECT: 'Incorrect answer. Try again!',
  HINT_ACCEPTED: 'Hint revealed!',
  INVITATION_SENT: 'Invitation sent successfully!',
  INVITATION_ACCEPTED: 'Invitation accepted!',
  INVITATION_DECLINED: 'Invitation declined.',
  RIDDLE_CREATED: 'Custom riddle created successfully!',
  STORY_COMPLETED: 'Congratulations! Story completed!'
};

// Validation Rules
export const VALIDATION_RULES = {
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MIN_LENGTH: 5,
    MAX_LENGTH: 255
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 50
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100
  },
  RIDDLE_CONTENT: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 500
  },
  ANSWER: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 25
  }
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ROLE_SELECTION: '/role-selection',
  STORY_SELECTION: '/story-selection',
  STORY_VIEW: '/story/:storyId',
  GAMEMASTER_DASHBOARD: '/gamemaster',
  SOLVER_DASHBOARD: '/solver',
  PROFILE: '/profile'
};

// Feature Flags
export const FEATURES = {
  ENABLE_REGISTRATION: process.env.REACT_APP_ENABLE_REGISTRATION === 'true',
  ENABLE_CUSTOM_RIDDLES: process.env.REACT_APP_ENABLE_CUSTOM_RIDDLES === 'true',
  ENABLE_INVITATIONS: process.env.REACT_APP_ENABLE_INVITATIONS === 'true'
};

// Story Difficulty Levels
export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
};

// Panel Content Types
export const PANEL_CONTENT_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  MIXED: 'mixed'
};

// Animation Durations (ms)
export const ANIMATION = {
  FADE_IN: 300,
  FADE_OUT: 200,
  SLIDE: 400,
  MODAL: 250
};

// Debounce/Throttle Delays (ms)
export const DELAYS = {
  SEARCH: 300,
  AUTO_SAVE: 1000,
  NOTIFICATION: 3000
};

// App Metadata
export const APP_INFO = {
  NAME: 'Xplore',
  DESCRIPTION: 'Educational Storytelling Web Application',
  VERSION: process.env.REACT_APP_VERSION || '1.0.0',
  ENVIRONMENT: process.env.REACT_APP_ENV || 'development'
};
