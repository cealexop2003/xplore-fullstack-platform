/**
 * Custom validation functions
 */

/**
 * Validate email format
 * @param {String} email - Email to validate
 * @returns {Boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate role
 * @param {String} role - Role to validate
 * @returns {Boolean}
 */
export const isValidRole = (role) => {
  const validRoles = ['gamemaster', 'solver'];
  return validRoles.includes(role);
};

/**
 * Validate riddle type
 * @param {String} type - Riddle type to validate
 * @returns {Boolean}
 */
export const isValidRiddleType = (type) => {
  const validTypes = ['custom', 'default', 'database'];
  return validTypes.includes(type);
};

/**
 * Validate invitation status
 * @param {String} status - Status to validate
 * @returns {Boolean}
 */
export const isValidInvitationStatus = (status) => {
  const validStatuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'DECLINED'];
  return validStatuses.includes(status);
};

/**
 * Validate if string is not empty
 * @param {String} value - Value to validate
 * @returns {Boolean}
 */
export const isNotEmpty = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Validate if value is positive integer
 * @param {*} value - Value to validate
 * @returns {Boolean}
 */
export const isPositiveInteger = (value) => {
  return Number.isInteger(Number(value)) && Number(value) > 0;
};

/**
 * Validate password strength
 * @param {String} password - Password to validate
 * @returns {Object} - {valid: Boolean, message: String}
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' };
  }
  return { valid: true, message: 'Password is valid' };
};

/**
 * Sanitize string input
 * @param {String} input - Input to sanitize
 * @returns {String}
 */
export const sanitizeString = (input) => {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/[<>]/g, '');
};

/**
 * Validate object has required fields
 * @param {Object} obj - Object to validate
 * @param {Array} requiredFields - Array of required field names
 * @returns {Object} - {valid: Boolean, missing: Array}
 */
export const hasRequiredFields = (obj, requiredFields) => {
  const missing = requiredFields.filter(field => !(field in obj) || obj[field] === undefined || obj[field] === null);
  return {
    valid: missing.length === 0,
    missing
  };
};
