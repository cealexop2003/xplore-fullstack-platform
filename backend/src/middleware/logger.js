/**
 * Request logging middleware
 */

import morgan from 'morgan';

/**
 * Morgan logger middleware for development
 */
export const devLogger = morgan('dev');

/**
 * Morgan logger middleware for production
 */
export const prodLogger = morgan('combined');

/**
 * Custom request logger
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Log request
  console.log(`➡️  ${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    timestamp: new Date().toISOString()
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`⬅️  ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });

  next();
};

/**
 * Simple access logger
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const simpleLogger = (req, _, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
};

/**
 * Error logger
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const errorLogger = (err, req, next) => {
  console.error('❌ Error Log:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
    body: req.body,
    params: req.params,
    query: req.query
  });
  next(err);
};

/**
 * Get appropriate logger based on environment
 * @returns {Function}
 */
export const getLogger = () => {
  const env = process.env.NODE_ENV || 'development';
  
  if (env === 'production') {
    return prodLogger;
  }
  
  return devLogger;
};

export default {
  devLogger,
  prodLogger,
  requestLogger,
  simpleLogger,
  errorLogger,
  getLogger
};
