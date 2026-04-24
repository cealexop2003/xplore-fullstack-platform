/**
 * API Client
 * Axios instance with interceptors for authentication
 */

import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT, ERROR_MESSAGES } from '../utils/constants.js';
import { getToken, clearAuth } from '../utils/storage.js';

/**
 * Create axios instance
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Request interceptor - Add auth token
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle errors
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        message: ERROR_MESSAGES.NETWORK_ERROR,
        code: 'NETWORK_ERROR'
      });
    }

    // Handle 401 Unauthorized - Clear auth and redirect to login
    if (error.response.status === 401) {
      clearAuth();
      window.location.href = '/login';
      return Promise.reject({
        message: ERROR_MESSAGES.SESSION_EXPIRED,
        code: 'UNAUTHORIZED'
      });
    }

    // Handle other errors
    const errorMessage =
      error.response.data?.error ||
      error.response.data?.message ||
      ERROR_MESSAGES.SERVER_ERROR;

    return Promise.reject({
      message: errorMessage,
      code: error.response.status,
      data: error.response.data
    });
  }
);

/**
 * API response handler
 * @param {Promise} promise - Axios promise
 * @returns {Promise<{success: boolean, data: *, error: string|null}>}
 */
export const handleApiResponse = async (promise) => {
  try {
    const response = await promise;
    return {
      success: response.data?.success !== false,
      data: response.data?.data || response.data,
      error: null
    };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: error.message || ERROR_MESSAGES.SERVER_ERROR
    };
  }
};

export default apiClient;

