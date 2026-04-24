/**
 * Helper utility functions
 */

/**
 * Generate unique ID (simple implementation)
 * @returns {Number}
 */
export const generateId = () => {
  return Date.now() + Math.floor(Math.random() * 1000);
};

/**
 * Check if answer matches correct answer (case-insensitive, trimmed)
 * @param {String} submittedAnswer - Answer submitted by user
 * @param {String} correctAnswer - Correct answer to riddle
 * @returns {Boolean}
 */
export const checkAnswer = (submittedAnswer, correctAnswer) => {
  if (!submittedAnswer || !correctAnswer) return false;
  return submittedAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
};

/**
 * Format date to ISO string
 * @param {Date} date - Date object
 * @returns {String}
 */
export const formatDate = (date = new Date()) => {
  return date.toISOString();
};

/**
 * Sleep function for async operations
 * @param {Number} ms - Milliseconds to sleep
 * @returns {Promise}
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 * @returns {Object}
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Filter object by keys
 * @param {Object} obj - Source object
 * @param {Array} keys - Keys to keep
 * @returns {Object}
 */
export const filterObject = (obj, keys) => {
  return keys.reduce((acc, key) => {
    if (key in obj) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
};

/**
 * Check if object is empty
 * @param {Object} obj - Object to check
 * @returns {Boolean}
 */
export const isEmptyObject = (obj) => {
  return Object.keys(obj).length === 0;
};

/**
 * Generate random element from array
 * @param {Array} array - Source array
 * @returns {*}
 */
export const randomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

/**
 * Paginate array
 * @param {Array} array - Source array
 * @param {Number} page - Page number (1-indexed)
 * @param {Number} limit - Items per page
 * @returns {Object}
 */
export const paginate = (array, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const items = array.slice(startIndex, endIndex);
  
  return {
    items,
    page,
    limit,
    total: array.length,
    totalPages: Math.ceil(array.length / limit),
    hasNext: endIndex < array.length,
    hasPrev: page > 1
  };
};

/**
 * Remove sensitive fields from object
 * @param {Object} obj - Object to clean
 * @returns {Object}
 */
export const removeSensitiveFields = (obj) => {
  const cleaned = { ...obj };
  delete cleaned.password;
  delete cleaned.__v;
  return cleaned;
};
export default {
  generateId,
  checkAnswer,
  formatDate,
  sleep,
  deepClone,
  filterObject,
  isEmptyObject,
  randomElement,
  paginate,
  removeSensitiveFields
};
