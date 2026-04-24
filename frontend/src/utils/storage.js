/**
 * Storage Utilities
 * Local storage management
 */

import { STORAGE_KEYS } from './constants.js';

/**
 * Storage manager with JSON serialization
 */
class Storage {
  /**
   * Set item in local storage
   * @param {string} key - Storage key
   * @param {*} value - Value to store (will be JSON stringified)
   */
  static set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  /**
   * Get item from local storage
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if not found
   * @returns {*} - Parsed value or default
   */
  static get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  }

  /**
   * Remove item from local storage
   * @param {string} key - Storage key
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  /**
   * Clear all items from local storage
   */
  static clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  /**
   * Check if key exists in local storage
   * @param {string} key - Storage key
   * @returns {boolean} - True if exists
   */
  static has(key) {
    return localStorage.getItem(key) !== null;
  }
}

/**
 * Save authentication token
 * @param {string} token - JWT token
 */
export const saveToken = (token) => {
  Storage.set(STORAGE_KEYS.TOKEN, token);
};

/**
 * Get authentication token
 * @returns {string|null} - JWT token or null
 */
export const getToken = () => {
  return Storage.get(STORAGE_KEYS.TOKEN);
};

/**
 * Remove authentication token
 */
export const removeToken = () => {
  Storage.remove(STORAGE_KEYS.TOKEN);
};

/**
 * Check if user is authenticated
 * @returns {boolean} - True if token exists
 */
export const isAuthenticated = () => {
  return Storage.has(STORAGE_KEYS.TOKEN);
};

/**
 * Save user data
 * @param {Object} user - User object
 */
export const saveUser = (user) => {
  Storage.set(STORAGE_KEYS.USER, user);
};

/**
 * Get user data
 * @returns {Object|null} - User object or null
 */
export const getUser = () => {
  return Storage.get(STORAGE_KEYS.USER);
};

/**
 * Remove user data
 */
export const removeUser = () => {
  Storage.remove(STORAGE_KEYS.USER);
};

/**
 * Save current story progress
 * @param {Object} story - Story progress data
 */
export const saveCurrentStory = (story) => {
  Storage.set(STORAGE_KEYS.CURRENT_STORY, story);
};

/**
 * Get current story progress
 * @returns {Object|null} - Story progress or null
 */
export const getCurrentStory = () => {
  return Storage.get(STORAGE_KEYS.CURRENT_STORY);
};

/**
 * Remove current story progress
 */
export const removeCurrentStory = () => {
  Storage.remove(STORAGE_KEYS.CURRENT_STORY);
};

/**
 * Save current panel data
 * @param {Object} panel - Panel data
 */
export const saveCurrentPanel = (panel) => {
  Storage.set(STORAGE_KEYS.CURRENT_PANEL, panel);
};

/**
 * Get current panel data
 * @returns {Object|null} - Panel data or null
 */
export const getCurrentPanel = () => {
  return Storage.get(STORAGE_KEYS.CURRENT_PANEL);
};

/**
 * Remove current panel data
 */
export const removeCurrentPanel = () => {
  Storage.remove(STORAGE_KEYS.CURRENT_PANEL);
};

/**
 * Clear all authentication data
 */
export const clearAuth = () => {
  removeToken();
  removeUser();
  removeCurrentStory();
  removeCurrentPanel();
};

/**
 * Clear all app data
 */
export const clearAllData = () => {
  Storage.clear();
};

export default Storage;

