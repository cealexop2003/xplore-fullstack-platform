/**
 * Riddle Service
 * Business logic for riddle operations
 */

import Riddle from '../models/Riddle.js';
import databaseConfig from '../config/database.js';
import { mockRiddles } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * Get all riddles
 * @returns {Promise<Array>}
 */
export const getAllRiddles = async () => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Riddle.find();
  }
  return mockRiddles;
};

/**
 * Get riddles by story ID
 * @param {Number} storyId - Story ID
 * @returns {Promise<Array>}
 */
export const getRiddlesByStoryId = async (storyId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Riddle.find({ storyId }).sort({ order: 1 });
  }
  return mockRiddles
    .filter(riddle => riddle.storyId === parseInt(storyId))
    .sort((a, b) => a.order - b.order);
};

/**
 * Get riddle by ID
 * @param {Number} storyId - Story ID
 * @param {Number} riddleId - Riddle ID
 * @returns {Promise<Object>}
 */
export const getRiddleById = async (storyId, riddleId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const riddle = await Riddle.findOne({ id: riddleId, storyId });
    if (!riddle) {
      throw new NotFoundError('Riddle');
    }
    return riddle;
  }
  
  const riddle = mockRiddles.find(
    r => r.id === parseInt(riddleId) && r.storyId === parseInt(storyId)
  );
  if (!riddle) {
    throw new NotFoundError('Riddle');
  }
  return riddle;
};

/**
 * Create new riddle
 * @param {Number} storyId - Story ID
 * @param {Object} riddleData - Riddle data
 * @returns {Promise<Object>}
 */
export const createRiddle = async (storyId, riddleData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const riddle = new Riddle({
      ...riddleData,
      id: newId,
      storyId
    });
    await riddle.save();
    return riddle;
  }
  
  const newRiddle = {
    ...riddleData,
    id: helpers.generateId(),
    storyId: parseInt(storyId),
    _id: helpers.generateId().toString(),
    answered: false,
    hints: riddleData.hints || []
  };
  mockRiddles.push(newRiddle);
  return newRiddle;
};

/**
 * Update riddle
 * @param {Number} storyId - Story ID
 * @param {Number} riddleId - Riddle ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>}
 */
export const updateRiddle = async (storyId, riddleId, updateData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const riddle = await Riddle.findOne({ id: riddleId, storyId });
    if (!riddle) {
      throw new NotFoundError('Riddle');
    }
    Object.assign(riddle, updateData);
    await riddle.save();
    return riddle;
  }
  
  const riddle = mockRiddles.find(
    r => r.id === parseInt(riddleId) && r.storyId === parseInt(storyId)
  );
  if (!riddle) {
    throw new NotFoundError('Riddle');
  }
  Object.assign(riddle, updateData);
  return riddle;
};

/**
 * Delete riddle
 * @param {Number} storyId - Story ID
 * @param {Number} riddleId - Riddle ID
 * @returns {Promise<void>}
 */
export const deleteRiddle = async (storyId, riddleId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const riddle = await Riddle.findOne({ id: riddleId, storyId });
    if (!riddle) {
      throw new NotFoundError('Riddle');
    }
    await Riddle.deleteOne({ id: riddleId, storyId });
    return;
  }
  
  const index = mockRiddles.findIndex(
    r => r.id === parseInt(riddleId) && r.storyId === parseInt(storyId)
  );
  if (index === -1) {
    throw new NotFoundError('Riddle');
  }
  mockRiddles.splice(index, 1);
};

/**
 * Check if answer is correct
 * @param {Number} riddleId - Riddle ID
 * @param {String} answer - Submitted answer
 * @returns {Promise<Boolean>}
 */
export const checkRiddleAnswer = async (riddleId, answer) => {
  if (databaseConfig.isDatabaseConnected()) {
    const riddle = await Riddle.findOne({ id: riddleId });
    if (!riddle) {
      throw new NotFoundError('Riddle');
    }
    return riddle.checkAnswer(answer);
  }
  
  const riddle = mockRiddles.find(r => r.id === parseInt(riddleId));
  if (!riddle) {
    throw new NotFoundError('Riddle');
  }
  return helpers.checkAnswer(answer, riddle.correctAnswer);
};

export default {
  getAllRiddles,
  getRiddlesByStoryId,
  getRiddleById,
  createRiddle,
  updateRiddle,
  deleteRiddle,
  checkRiddleAnswer
};
