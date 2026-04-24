/**
 * Hint API Service
 * API methods for hint operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Get hint for a riddle
 * @param {number} accountId - Account ID (solver)
 * @param {number} storyId - Story ID
 * @param {number} riddleId - Riddle ID
 * @param {number} hintId - Hint ID
 * @returns {Promise} - API response with hint object
 */
export const getHint = async (accountId, storyId, riddleId, hintId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/story/${storyId}/riddle/${riddleId}/hint/${hintId}`)
  );
};

/**
 * Accept/use a hint (marks hint as used)
 * @param {number} accountId - Account ID (solver)
 * @param {number} storyId - Story ID
 * @param {number} riddleId - Riddle ID
 * @param {number} hintId - Hint ID
 * @returns {Promise} - API response
 */
export const acceptHint = async (accountId, storyId, riddleId, hintId) => {
  return getHint(accountId, storyId, riddleId, hintId);
};

const hintApi = {
  getHint,
  acceptHint
};

export default hintApi;

