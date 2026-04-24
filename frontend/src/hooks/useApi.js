/**
 * useApi Hook
 * Generic hook for API calls with loading and error states
 */

import { useState, useCallback } from 'react';
import { getErrorMessage } from '../utils/helpers.js';

/**
 * useApi hook for API calls
 * @returns {Object} API state and methods
 */
const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  /**
   * Execute API call
   * @param {Function} apiFunc - API function to call
   * @param {Object} options - Options
   * @param {Function} options.onSuccess - Success callback
   * @param {Function} options.onError - Error callback
   * @returns {Promise<*>} - API response data
   */
  const execute = useCallback(async (apiFunc, options = {}) => {
    const { onSuccess, onError } = options;

    setLoading(true);
    setError(null);

    try {
      const response = await apiFunc();

      if (response.success) {
        setData(response.data);

        if (onSuccess) {
          onSuccess(response.data);
        }

        return response.data;
      } else {
        const errorMsg = response.error || 'An error occurred';
        setError(errorMsg);

        if (onError) {
          onError(errorMsg);
        }

        throw new Error(errorMsg);
      }
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);

      if (onError) {
        onError(errorMsg);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Reset hook state
   */
  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    loading,
    error,
    data,
    execute,
    reset
  };
};

export default useApi;

