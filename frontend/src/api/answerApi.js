/**
 * Answer API Service
 * API methods for answer operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Submit answer to riddle
 * @param {number} accountId - Account ID (solver)
 * @param {number} storyId - Story ID
 * @param {number} riddleId - Riddle ID
 * @param {Object} answerData - Answer data
 * @returns {Promise} - API response
 */
export const submitAnswer = async (accountId, storyId, riddleId, answerData) => {
  return handleApiResponse(
    apiClient.post(`/account/${accountId}/story/${storyId}/riddle/${riddleId}/answer`, {
      role: 'solver',
      answer: answerData
    })
  );
};

/**
 * Check answer correctness
 * @param {number} answerId - Answer ID
 * @returns {Promise} - API response with correctness result
 */
export const checkAnswerCorrectness = async (answerId) => {
  return handleApiResponse(
    apiClient.put(`/answer/${answerId}`)
  );
};

/**
 * Get all answers (gamemaster view)
 * @param {number} accountId - Account ID (gamemaster)
 * @returns {Promise} - API response with answers array
 */
export const getAllAnswers = async (accountId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/answer`)
  );
};

/**
 * Get specific answer by ID
 * @param {number} accountId - Account ID (gamemaster)
 * @param {number} answerId - Answer ID
 * @returns {Promise} - API response with answer object
 */
export const getAnswerById = async (accountId, answerId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/answer/${answerId}`)
  );
};

const answerApi = {
  submitAnswer,
  checkAnswerCorrectness,
  getAllAnswers,
  getAnswerById
};

export default answerApi;

