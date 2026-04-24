/**
 * Answer Service
 * Business logic for answer operations
 */

import Answer from '../models/Answer.js';
import databaseConfig from '../config/database.js';
import { mockAnswers } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';
import riddleService from './riddleService.js';

/**
 * Get all answers
 * @returns {Promise<Array>}
 */
export const getAllAnswers = async () => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Answer.find().populate('riddleId solverId');
  }
  return mockAnswers;
};

/**
 * Get answer by ID
 * @param {Number} answerId - Answer ID
 * @returns {Promise<Object>}
 */
export const getAnswerById = async (answerId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const answer = await Answer.findOne({ id: answerId }).populate('riddleId solverId');
    if (!answer) {
      throw new NotFoundError('Answer');
    }
    return answer;
  }
  
  const answer = mockAnswers.find(a => a.id === parseInt(answerId));
  if (!answer) {
    throw new NotFoundError('Answer');
  }
  return answer;
};

/**
 * Get answers by solver ID
 * @param {Number} solverId - Solver ID
 * @returns {Promise<Array>}
 */
export const getAnswersBySolverId = async (solverId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Answer.find({ solverId }).populate('riddleId');
  }
  return mockAnswers.filter(a => a.solverId === parseInt(solverId));
};

/**
 * Get answers by riddle ID
 * @param {Number} riddleId - Riddle ID
 * @returns {Promise<Array>}
 */
export const getAnswersByRiddleId = async (riddleId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Answer.find({ riddleId }).populate('solverId');
  }
  return mockAnswers.filter(a => a.riddleId === parseInt(riddleId));
};

/**
 * Create new answer and check if correct
 * @param {Object} answerData - Answer data
 * @returns {Promise<Object>}
 */
export const createAnswer = async (answerData) => {
  // Check if answer is correct
  const isCorrect = await riddleService.checkRiddleAnswer(answerData.riddleId, answerData.answerText);
  
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const answer = new Answer({
      ...answerData,
      id: newId,
      isCorrect
    });
    await answer.save();
    return answer;
  }
  
  const newAnswer = {
    ...answerData,
    id: helpers.generateId(),
    _id: helpers.generateId().toString(),
    isCorrect,
    attemptNumber: answerData.attemptNumber || 1,
    hintsUsed: answerData.hintsUsed || 0
  };
  mockAnswers.push(newAnswer);
  return newAnswer;
};

/**
 * Update answer correctness
 * @param {Number} answerId - Answer ID
 * @returns {Promise<Object>}
 */
export const checkAnswerCorrectness = async (answerId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const answer = await Answer.findOne({ id: answerId }).populate('riddleId');
    if (!answer) {
      throw new NotFoundError('Answer');
    }
    
    // Re-check the answer against the riddle
    const isCorrect = await riddleService.checkRiddleAnswer(answer.riddleId.id, answer.answerText);
    answer.isCorrect = isCorrect;
    await answer.save();
    return answer;
  }
  
  const answer = mockAnswers.find(a => a.id === parseInt(answerId));
  if (!answer) {
    throw new NotFoundError('Answer');
  }
  
  // Re-check the answer
  const isCorrect = await riddleService.checkRiddleAnswer(answer.riddleId, answer.answerText);
  answer.isCorrect = isCorrect;
  return answer;
};

/**
 * Delete answer
 * @param {Number} answerId - Answer ID
 * @returns {Promise<void>}
 */
export const deleteAnswer = async (answerId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const answer = await Answer.findOne({ id: answerId });
    if (!answer) {
      throw new NotFoundError('Answer');
    }
    await Answer.deleteOne({ id: answerId });
    return;
  }
  
  const index = mockAnswers.findIndex(a => a.id === parseInt(answerId));
  if (index === -1) {
    throw new NotFoundError('Answer');
  }
  mockAnswers.splice(index, 1);
};

export default {
  getAllAnswers,
  getAnswerById,
  getAnswersBySolverId,
  getAnswersByRiddleId,
  createAnswer,
  checkAnswerCorrectness,
  deleteAnswer
};
