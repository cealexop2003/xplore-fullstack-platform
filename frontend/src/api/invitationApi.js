/**
 * Invitation API Service
 * API methods for invitation operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Get all invitations for solver
 * @param {number} accountId - Account ID (solver)
 * @returns {Promise} - API response with invitations array
 */
export const getInvitations = async (accountId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/invitation`)
  );
};

/**
 * Create/send invitation
 * @param {number} accountId - Account ID (gamemaster)
 * @param {Object} invitationData - Invitation data
 * @returns {Promise} - API response
 */
export const createInvitation = async (accountId, invitationData) => {
  return handleApiResponse(
    apiClient.post(`/account/${accountId}/invitation`, {
      role: 'gamemaster',
      Invitation: invitationData
    })
  );
};

/**
 * Respond to invitation (accept/reject/decline)
 * @param {number} accountId - Account ID (solver)
 * @param {number} invitationId - Invitation ID
 * @param {string} status - Status ('ACCEPTED', 'REJECTED', 'DECLINED')
 * @returns {Promise} - API response
 */
export const respondToInvitation = async (accountId, invitationId, status) => {
  return handleApiResponse(
    apiClient.put(`/account/${accountId}/invitation/${invitationId}`, { status })
  );
};

/**
 * Accept invitation
 * @param {number} accountId - Account ID (solver)
 * @param {number} invitationId - Invitation ID
 * @returns {Promise} - API response
 */
export const acceptInvitation = async (accountId, invitationId) => {
  return respondToInvitation(accountId, invitationId, 'ACCEPTED');
};

/**
 * Reject/decline invitation
 * @param {number} accountId - Account ID (solver)
 * @param {number} invitationId - Invitation ID
 * @returns {Promise} - API response
 */
export const rejectInvitation = async (accountId, invitationId) => {
  return respondToInvitation(accountId, invitationId, 'REJECTED');
};

const invitationApi = {
  getInvitations,
  createInvitation,
  respondToInvitation,
  acceptInvitation,
  rejectInvitation
};

export default invitationApi;

