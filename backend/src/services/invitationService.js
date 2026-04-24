/**
 * Invitation Service
 * Business logic for invitation operations
 */

import Invitation from '../models/Invitation.js';
import databaseConfig from '../config/database.js';
import { mockInvitations } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';
import { INVITATION_STATUS } from '../config/constants.js';

/**
 * Get all invitations
 * @returns {Promise<Array>}
 */
export const getAllInvitations = async () => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Invitation.find().populate('fromGamemaster toSolver storyId');
  }
  return mockInvitations;
};
/**
 * Get all invitations where the user is either the gamemaster or solver
 * @param {Number} accountId - Account ID
 * @returns {Promise<Array>}
 */
export const getInvitationsByAccountId = async (accountId) => {
  accountId = parseInt(accountId);

  if (databaseConfig.isDatabaseConnected()) {
    return await Invitation.find({
      $or: [
        { fromGamemaster: accountId },
        { toSolver: accountId }
      ]
    }).populate('fromGamemaster toSolver storyId');
  }

  // Mock mode
  return mockInvitations.filter(inv =>
    inv.fromGamemaster === accountId || inv.toSolver === accountId
  );
};

/**
 * Get invitation by ID
 * @param {Number} invitationId - Invitation ID
 * @returns {Promise<Object>}
 */
export const getInvitationById = async (invitationId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const invitation = await Invitation.findOne({ id: invitationId })
      .populate('fromGamemaster toSolver storyId');
    if (!invitation) {
      throw new NotFoundError('Invitation');
    }
    return invitation;
  }
  
  const invitation = mockInvitations.find(inv => inv.id === parseInt(invitationId));
  if (!invitation) {
    throw new NotFoundError('Invitation');
  }
  return invitation;
};

/**
 * Get invitations by gamemaster ID
 * @param {Number} gamemasterId - Gamemaster ID
 * @returns {Promise<Array>}
 */
export const getInvitationsByGamemasterId = async (gamemasterId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Invitation.find({ fromGamemaster: gamemasterId })
      .populate('toSolver storyId');
  }
  return mockInvitations.filter(inv => inv.fromGamemaster === parseInt(gamemasterId));
};

/**
 * Get invitations by solver ID
 * @param {Number} solverId - Solver ID
 * @returns {Promise<Array>}
 */
export const getInvitationsBySolverId = async (solverId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Invitation.find({ toSolver: solverId })
      .populate('fromGamemaster storyId');
  }
  return mockInvitations.filter(inv => inv.toSolver === parseInt(solverId));
};

/**
 * Create new invitation
 * @param {Object} invitationData - Invitation data
 * @returns {Promise<Object>}
 */
export const createInvitation = async (invitationData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const invitation = new Invitation({
      ...invitationData,
      id: newId,
      status: INVITATION_STATUS.PENDING
    });
    await invitation.save();
    return invitation;
  }
  
  const newInvitation = {
    ...invitationData,
    id: helpers.generateId(),
    _id: helpers.generateId().toString(),
    status: INVITATION_STATUS.PENDING,
    respondedAt: null
  };
  mockInvitations.push(newInvitation);
  return newInvitation;
};

/**
 * Update invitation status
 * @param {Number} invitationId - Invitation ID
 * @param {String} status - New status (ACCEPTED, REJECTED, DECLINED)
 * @returns {Promise<Object>}
 */
export const updateInvitationStatus = async (invitationId, status) => {
  if (databaseConfig.isDatabaseConnected()) {
    const invitation = await Invitation.findOne({ id: invitationId });
    if (!invitation) {
      throw new NotFoundError('Invitation');
    }
    
    invitation.status = status;
    invitation.respondedAt = new Date();
    await invitation.save();
    return invitation;
  }
  
  const invitation = mockInvitations.find(inv => inv.id === parseInt(invitationId));
  if (!invitation) {
    throw new NotFoundError('Invitation');
  }
  
  invitation.status = status;
  invitation.respondedAt = new Date();
  return invitation;
};

/**
 * Accept invitation
 * @param {Number} invitationId - Invitation ID
 * @returns {Promise<Object>}
 */
export const acceptInvitation = async (invitationId) => {
  return await updateInvitationStatus(invitationId, INVITATION_STATUS.ACCEPTED);
};

/**
 * Reject/Decline invitation
 * @param {Number} invitationId - Invitation ID
 * @returns {Promise<Object>}
 */
export const rejectInvitation = async (invitationId) => {
  return await updateInvitationStatus(invitationId, INVITATION_STATUS.REJECTED);
};

/**
 * Delete invitation
 * @param {Number} invitationId - Invitation ID
 * @returns {Promise<void>}
 */
export const deleteInvitation = async (invitationId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const invitation = await Invitation.findOne({ id: invitationId });
    if (!invitation) {
      throw new NotFoundError('Invitation');
    }
    await Invitation.deleteOne({ id: invitationId });
    return;
  }
  
  const index = mockInvitations.findIndex(inv => inv.id === parseInt(invitationId));
  if (index === -1) {
    throw new NotFoundError('Invitation');
  }
  mockInvitations.splice(index, 1);
};

export default {
  getAllInvitations,
  getInvitationsByAccountId,
  getInvitationById,
  getInvitationsByGamemasterId,
  getInvitationsBySolverId,
  createInvitation,
  updateInvitationStatus,
  acceptInvitation,
  rejectInvitation,
  deleteInvitation
};
