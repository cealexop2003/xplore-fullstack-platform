/**
 * Helper Utilities
 * Essential helper functions used throughout the application
 */

/**
 * Get error message from error object
 * @param {Error|Object} error - Error object
 * @param {string} defaultMessage - Default message
 * @returns {string} - Error message
 */
export const getErrorMessage = (error, defaultMessage = 'An error occurred') => {
  if (!error) return defaultMessage;

  if (typeof error === 'string') return error;

  if (error.response?.data?.error) return error.response.data.error;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.message) return error.message;

  return defaultMessage;
};
