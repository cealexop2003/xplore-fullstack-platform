/**
 * Authentication middleware
 */

import jwt from 'jsonwebtoken';
import { unauthorizedResponse, forbiddenResponse } from '../utils/responses.js';
import { ROLES, ERROR_MESSAGES } from '../config/constants.js';

/**
 * Basic authentication middleware
 * Validates JWT token from Authorization header
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return unauthorizedResponse(res, 'No token provided');
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');
      req.user = decoded;
      next();
    } catch (error) {
      return unauthorizedResponse(res, 'Invalid or expired token');
    }
  } catch (error) {
    return unauthorizedResponse(res, ERROR_MESSAGES.UNAUTHORIZED);
  }
};

/**
 * Check if user has gamemaster role
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requireGamemaster = (req, res, next) => {
  if (!req.user) {
    return unauthorizedResponse(res, ERROR_MESSAGES.UNAUTHORIZED);
  }

  if (req.user.role !== ROLES.GAMEMASTER) {
    return forbiddenResponse(res, ERROR_MESSAGES.ONLY_GAMEMASTER);
  }

  next();
};

/**
 * Check if user has solver role
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requireSolver = (req, res, next) => {
  if (!req.user) {
    return unauthorizedResponse(res, ERROR_MESSAGES.UNAUTHORIZED);
  }

  if (req.user.role !== ROLES.SOLVER) {
    return forbiddenResponse(res, ERROR_MESSAGES.ONLY_SOLVER);
  }

  next();
};

/**
 * Optional authentication - doesn't fail if no token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const optionalAuth = async (req, _, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');
        req.user = decoded;
      } catch (error) {
        // Token invalid, but continue anyway
        req.user = null;
      }
    }
    next();
  } catch (error) {
    next();
  }
};

/**
 * Generate JWT token
 * @param {Object} payload - Token payload
 * @returns {String}
 */
export const generateToken = (payload) => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '3h' }
  );
};

export default {
  authenticate,
  requireGamemaster,
  requireSolver,
  optionalAuth,
  generateToken
};
