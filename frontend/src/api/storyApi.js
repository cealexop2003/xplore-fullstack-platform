/**
 * Story API Service
 * API methods for story operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Get all available stories
 * @param {number} accountId - Account ID
 * @returns {Promise} - API response with stories array
 */
export const getAllStories = async (accountId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/story`)
  );
};

/**
 * Get specific story by ID
 * @param {number} accountId - Account ID
 * @param {number} storyId - Story ID
 * @returns {Promise} - API response with story object
 */
export const getStoryById = async (accountId, storyId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/story/${storyId}`)
  );
};

/**
 * Choose/select a story (implicit via getting story details)
 * @param {number} accountId - Account ID
 * @param {number} storyId - Story ID
 * @returns {Promise} - API response
 */
export const chooseStory = async (accountId, storyId) => {
  return getStoryById(accountId, storyId);
};
/**
 * Alias for getStoryById (some components expect this)
 */
export const getStory = async (accountId, storyId) => {
  return getStoryById(accountId, storyId);
};


const storyApi = {
  getAllStories,
  getStoryById,
  chooseStory,
  getStory
};

export default storyApi;

