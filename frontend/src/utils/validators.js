/**
 * Validation Utilities
 * Input validation functions
 */

import { VALIDATION_RULES } from './constants.js';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  return (
    trimmed.length >= VALIDATION_RULES.EMAIL.MIN_LENGTH &&
    trimmed.length <= VALIDATION_RULES.EMAIL.MAX_LENGTH &&
    VALIDATION_RULES.EMAIL.PATTERN.test(trimmed)
  );
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {{valid: boolean, message: string}} - Validation result
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }

  if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
    return {
      valid: false,
      message: `Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters`
    };
  }

  if (password.length > VALIDATION_RULES.PASSWORD.MAX_LENGTH) {
    return {
      valid: false,
      message: `Password must be less than ${VALIDATION_RULES.PASSWORD.MAX_LENGTH} characters`
    };
  }

  return { valid: true, message: '' };
};

/**
 * Validate name format
 * @param {string} name - Name to validate
 * @returns {{valid: boolean, message: string}} - Validation result
 */
export const validateName = (name) => {
  if (!name || typeof name !== 'string') {
    return { valid: false, message: 'Name is required' };
  }

  const trimmed = name.trim();

  if (trimmed.length < VALIDATION_RULES.NAME.MIN_LENGTH) {
    return {
      valid: false,
      message: `Name must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters`
    };
  }

  if (trimmed.length > VALIDATION_RULES.NAME.MAX_LENGTH) {
    return {
      valid: false,
      message: `Name must be less than ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`
    };
  }

  return { valid: true, message: '' };
};

/**
 * Validate answer input
 * @param {string} answer - Answer to validate
 * @returns {{valid: boolean, message: string}} - Validation result
 */
export const validateAnswer = (answer) => {
  if (!answer || typeof answer !== 'string') {
    return { valid: false, message: 'Answer is required' };
  }

  const trimmed = answer.trim();

  if (trimmed.length < VALIDATION_RULES.ANSWER.MIN_LENGTH) {
    return { valid: false, message: 'Please enter an answer' };
  }

  if (trimmed.length > VALIDATION_RULES.ANSWER.MAX_LENGTH) {
    return {
      valid: false,
      message: `Answer must be less than ${VALIDATION_RULES.ANSWER.MAX_LENGTH} characters`
    };
  }

  return { valid: true, message: '' };
};

/**
 * Validate riddle content
 * @param {string} content - Riddle content to validate
 * @returns {{valid: boolean, message: string}} - Validation result
 */
export const validateRiddleContent = (content) => {
  if (!content || typeof content !== 'string') {
    return { valid: false, message: 'Riddle content is required' };
  }

  const trimmed = content.trim();

  if (trimmed.length < VALIDATION_RULES.RIDDLE_CONTENT.MIN_LENGTH) {
    return {
      valid: false,
      message: `Riddle must be at least ${VALIDATION_RULES.RIDDLE_CONTENT.MIN_LENGTH} characters`
    };
  }

  if (trimmed.length > VALIDATION_RULES.RIDDLE_CONTENT.MAX_LENGTH) {
    return {
      valid: false,
      message: `Riddle must be less than ${VALIDATION_RULES.RIDDLE_CONTENT.MAX_LENGTH} characters`
    };
  }

  return { valid: true, message: '' };
};

/**
 * Check if required fields are present
 * @param {Object} obj - Object to check
 * @param {Array<string>} fields - Required field names
 * @returns {{valid: boolean, missingFields: Array<string>}} - Validation result
 */
export const hasRequiredFields = (obj, fields) => {
  if (!obj || typeof obj !== 'object') {
    return { valid: false, missingFields: fields };
  }

  const missingFields = fields.filter(
    (field) => obj[field] === undefined || obj[field] === null || obj[field] === ''
  );

  return {
    valid: missingFields.length === 0,
    missingFields
  };
};

/**
 * Validate form data
 * @param {Object} formData - Form data to validate
 * @param {Object} validationSchema - Validation rules
 * @returns {{valid: boolean, errors: Object}} - Validation result
 */
export const validateForm = (formData, validationSchema) => {
  const errors = {};

  Object.keys(validationSchema).forEach((field) => {
    const rules = validationSchema[field];
    const value = formData[field];

    if (rules.required && (!value || (typeof value === 'string' && !value.trim()))) {
      errors[field] = rules.message || `${field} is required`;
      return;
    }

    if (rules.validator && value) {
      const result = rules.validator(value);
      if (!result.valid) {
        errors[field] = result.message;
      }
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Sanitize user input to prevent XSS
 * @param {string} input - Input to sanitize
 * @returns {string} - Sanitized input
 */
export const sanitizeInput = (input) => {
  if (!input || typeof input !== 'string') return '';

  return input
    .trim()
    .replace(/[<>]/g, '') // Remove < and > characters
    .substring(0, 1000); // Limit length
};

/**
 * Validate role
 * @param {string} role - Role to validate
 * @returns {boolean} - True if valid
 */
export const isValidRole = (role) => {
  return role === 'gamemaster' || role === 'solver';
};

/**
 * Validate riddle type
 * @param {string} type - Riddle type to validate
 * @returns {boolean} - True if valid
 */
export const isValidRiddleType = (type) => {
  return ['default', 'custom', 'database'].includes(type);
};

/**
 * Validate invitation status
 * @param {string} status - Status to validate
 * @returns {boolean} - True if valid
 */
export const isValidInvitationStatus = (status) => {
  return ['PENDING', 'ACCEPTED', 'REJECTED', 'DECLINED'].includes(status);
};

