/**
 * useNotification Hook
 * Toast/notification state management
 */

import { useState, useCallback } from 'react';
import { DELAYS } from '../utils/constants.js';

/**
 * useNotification hook
 * @returns {Object} Notification state and methods
 */
const useNotification = () => {
  const [notification, setNotification] = useState(null);

  /**
   * Show success notification
   * @param {string} message - Notification message
   * @param {number} duration - Display duration in ms
   */
  const showSuccess = useCallback((message, duration = DELAYS.NOTIFICATION) => {
    setNotification({
      type: 'success',
      message,
      timestamp: Date.now()
    });

    if (duration) {
      setTimeout(() => {
        setNotification(null);
      }, duration);
    }
  }, []);

  /**
   * Show error notification
   * @param {string} message - Notification message
   * @param {number} duration - Display duration in ms
   */
  const showError = useCallback((message, duration = DELAYS.NOTIFICATION) => {
    setNotification({
      type: 'error',
      message,
      timestamp: Date.now()
    });

    if (duration) {
      setTimeout(() => {
        setNotification(null);
      }, duration);
    }
  }, []);

  /**
   * Show info notification
   * @param {string} message - Notification message
   * @param {number} duration - Display duration in ms
   */
  const showInfo = useCallback((message, duration = DELAYS.NOTIFICATION) => {
    setNotification({
      type: 'info',
      message,
      timestamp: Date.now()
    });

    if (duration) {
      setTimeout(() => {
        setNotification(null);
      }, duration);
    }
  }, []);

  /**
   * Clear notification
   */
  const clear = useCallback(() => {
    setNotification(null);
  }, []);

  return {
    notification,
    showSuccess,
    showError,
    showInfo,
    clear
  };
};

export default useNotification;

