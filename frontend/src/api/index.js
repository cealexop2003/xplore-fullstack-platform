/**
 * Main API Export
 * Centralized API service exports
 */

export { default as apiClient, handleApiResponse } from './client.js';
export { default as accountApi } from './accountApi.js';
export { default as storyApi } from './storyApi.js';
export { default as panelApi } from './panelApi.js';
export { default as riddleApi } from './riddleApi.js';
export { default as answerApi } from './answerApi.js';
export { default as hintApi } from './hintApi.js';
export { default as invitationApi } from './invitationApi.js';

// Re-export individual methods for convenience
export {
  updateAccountRole,
  deleteAccount,
  getAccount
} from './accountApi.js';

export {
  getAllStories,
  getStoryById,
  chooseStory
} from './storyApi.js';

export {
  getAllPanels,
  getPanelById
} from './panelApi.js';

export {
  getAllRiddles,
  createCustomRiddle,
  updateRiddle
} from './riddleApi.js';

export {
  submitAnswer,
  checkAnswerCorrectness,
  getAllAnswers,
  getAnswerById
} from './answerApi.js';

export {
  getHint,
  acceptHint
} from './hintApi.js';

export {
  createInvitation,
  respondToInvitation,
  acceptInvitation,
  rejectInvitation
} from './invitationApi.js';

