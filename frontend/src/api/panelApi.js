/**
 * Panel API Service
 * API methods for panel operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Get all panels for a story
 * @param {number} accountId - Account ID
 * @param {number} storyId - Story ID
 * @returns {Promise} - API response with panels array
 */
export const getAllPanels = async (accountId, storyId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/story/${storyId}/panel`)
  );
};

/**
 * Get specific panel by ID
 * @param {number} accountId - Account ID
 * @param {number} storyId - Story ID
 * @param {number} panelId - Panel ID
 * @returns {Promise} - API response with panel object
 */
export const getPanelById = async (accountId, storyId, panelId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/story/${storyId}/panel/${panelId}`)
  );
};

const panelApi = {
  getAllPanels,
  getPanelById
};

export default panelApi;

