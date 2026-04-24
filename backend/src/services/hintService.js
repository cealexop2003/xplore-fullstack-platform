/**
 * Hint Service
 * Business logic for hint operations
 */

import Hint from '../models/Hint.js';
import databaseConfig from '../config/database.js';
import { mockHints } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * Get hints by riddle ID
 * @param {Number} riddleId - Riddle ID
 * @returns {Promise<Array>}
 */
export const getHintsByRiddleId = async (riddleId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Hint.find({ riddleId }).sort({ order: 1 });
  }
  return mockHints
    .filter(hint => hint.riddleId === parseInt(riddleId))
    .sort((a, b) => a.order - b.order);
};

/**
 * Get hint by ID
 * @param {Number} riddleId - Riddle ID
 * @param {Number} hintId - Hint ID
 * @returns {Promise<Object>}
 */
export const getHintById = async (riddleId, hintId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const hint = await Hint.findOne({ id: hintId, riddleId });
    if (!hint) {
      throw new NotFoundError('Hint');
    }
    return hint;
  }
  
  const hint = mockHints.find(
    h => h.id === parseInt(hintId) && h.riddleId === parseInt(riddleId)
  );
  if (!hint) {
    throw new NotFoundError('Hint');
  }
  return hint;
};

/**
 * Create new hint
 * @param {Object} hintData - Hint data
 * @returns {Promise<Object>}
 */
export const createHint = async (hintData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const hint = new Hint({
      ...hintData,
      id: newId
    });
    await hint.save();
    return hint;
  }
  
  const newHint = {
    ...hintData,
    id: helpers.generateId(),
    _id: helpers.generateId().toString(),
    accepted: false,
    usedBy: []
  };
  mockHints.push(newHint);
  return newHint;
};

/**
 * Mark hint as accepted by solver
 * @param {Number} riddleId - Riddle ID
 * @param {Number} hintId - Hint ID
 * @param {Number} solverId - Solver ID
 * @returns {Promise<Object>}
 */
export const acceptHint = async (riddleId, hintId, solverId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const hint = await Hint.findOne({ id: hintId, riddleId });
    if (!hint) {
      throw new NotFoundError('Hint');
    }
    hint.markUsedBy(solverId);
    await hint.save();
    return hint;
  }
  
  const hint = mockHints.find(
    h => h.id === parseInt(hintId) && h.riddleId === parseInt(riddleId)
  );
  if (!hint) {
    throw new NotFoundError('Hint');
  }
  
  if (!hint.usedBy.includes(parseInt(solverId))) {
    hint.usedBy.push(parseInt(solverId));
    hint.accepted = true;
  }
  return hint;
};

/**
 * Update hint
 * @param {Number} riddleId - Riddle ID
 * @param {Number} hintId - Hint ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>}
 */
export const updateHint = async (riddleId, hintId, updateData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const hint = await Hint.findOne({ id: hintId, riddleId });
    if (!hint) {
      throw new NotFoundError('Hint');
    }
    Object.assign(hint, updateData);
    await hint.save();
    return hint;
  }
  
  const hint = mockHints.find(
    h => h.id === parseInt(hintId) && h.riddleId === parseInt(riddleId)
  );
  if (!hint) {
    throw new NotFoundError('Hint');
  }
  Object.assign(hint, updateData);
  return hint;
};

/**
 * Delete hint
 * @param {Number} riddleId - Riddle ID
 * @param {Number} hintId - Hint ID
 * @returns {Promise<void>}
 */
export const deleteHint = async (riddleId, hintId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const hint = await Hint.findOne({ id: hintId, riddleId });
    if (!hint) {
      throw new NotFoundError('Hint');
    }
    await Hint.deleteOne({ id: hintId, riddleId });
    return;
  }
  
  const index = mockHints.findIndex(
    h => h.id === parseInt(hintId) && h.riddleId === parseInt(riddleId)
  );
  if (index === -1) {
    throw new NotFoundError('Hint');
  }
  mockHints.splice(index, 1);
};

export default {
  getHintsByRiddleId,
  getHintById,
  createHint,
  acceptHint,
  updateHint,
  deleteHint
};
