/**
 * Unit tests for error handler middleware
 */

import test from 'ava';
import {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  ApiError,
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError
} from '../../../src/middleware/errorHandler.js';
import {
  HTTP_STATUS,
  createMockResponse,
  createMockRequest,
  withEnv
} from '../helpers/testHelpers.js';

// Suppress console.error during tests
test.beforeEach(() => {
  console.error = () => {};
});

// ===== errorHandler() tests =====

test('errorHandler: returns { message, status }', (t) => {
  const error = new ApiError('Test error', HTTP_STATUS.BAD_REQUEST);
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.BAD_REQUEST);
  t.is(res.body.success, false);
  t.is(res.body.message, 'Test error');
  t.is(res.body.data, null);
  t.truthy(res.body.error);
});

test('errorHandler: handles unexpected errors', (t) => {
  const error = new Error('Unexpected error');
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.INTERNAL_ERROR);
  t.is(res.body.success, false);
  t.is(res.body.message, 'Unexpected error');
  t.is(res.body.data, null);
});

test('errorHandler: handles ApiError with custom status code', (t) => {
  const error = new ApiError('Custom API error', HTTP_STATUS.FORBIDDEN);
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.FORBIDDEN);
  t.is(res.body.message, 'Custom API error');
});

test('errorHandler: handles ValidationError name', (t) => {
  const error = new Error('Validation failed');
  error.name = 'ValidationError';
  error.errors = {
    field1: { message: 'Field 1 is required' },
    field2: { message: 'Field 2 is invalid' }
  };
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.BAD_REQUEST);
  t.is(res.body.message, 'Validation failed');
  t.truthy(res.body.error.includes('Field 1 is required'));
  t.truthy(res.body.error.includes('Field 2 is invalid'));
});

test('errorHandler: handles CastError', (t) => {
  const error = new Error('Cast failed');
  error.name = 'CastError';
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.BAD_REQUEST);
  t.is(res.body.message, 'Invalid ID format');
});

test('errorHandler: handles duplicate key error (code 11000)', (t) => {
  const error = new Error('Duplicate key');
  error.code = 11000;
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.CONFLICT);
  t.is(res.body.message, 'Duplicate field value');
});

test('errorHandler: handles JsonWebTokenError', (t) => {
  const error = new Error('Invalid token');
  error.name = 'JsonWebTokenError';
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.message, 'Invalid token');
});

test('errorHandler: handles TokenExpiredError', (t) => {
  const error = new Error('Token expired');
  error.name = 'TokenExpiredError';
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorHandler(error, req, res, next);

  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.message, 'Token expired');
});

test('errorHandler: includes stack trace in development mode', (t) => {
  withEnv({ NODE_ENV: 'development' }, () => {
    const error = new ApiError('Test error', HTTP_STATUS.INTERNAL_ERROR);
    const req = createMockRequest();
    const res = createMockResponse();
    const next = () => {};

    errorHandler(error, req, res, next);

    t.truthy(res.body.error.stack);
    t.is(typeof res.body.error.stack, 'string');
  });
});

test('errorHandler: hides stack trace in production mode', (t) => {
  withEnv({ NODE_ENV: 'production' }, () => {
    const error = new ApiError('Test error', HTTP_STATUS.INTERNAL_ERROR);
    const req = createMockRequest();
    const res = createMockResponse();
    const next = () => {};

    errorHandler(error, req, res, next);

    t.is(typeof res.body.error, 'string');
    t.false(res.body.error.includes('stack'));
  });
});

// ===== Custom Error Classes tests =====

test('ApiError: creates error with custom status code', (t) => {
  const error = new ApiError('Test message', HTTP_STATUS.NOT_FOUND);

  t.is(error.message, 'Test message');
  t.is(error.statusCode, HTTP_STATUS.NOT_FOUND);
  t.true(error.isOperational);
  t.truthy(error.timestamp);
});

test('ApiError: defaults to 500 status code', (t) => {
  const error = new ApiError('Test message');

  t.is(error.statusCode, HTTP_STATUS.INTERNAL_ERROR);
});

test('NotFoundError: creates 404 error', (t) => {
  const error = new NotFoundError('User');

  t.is(error.message, 'User not found');
  t.is(error.statusCode, HTTP_STATUS.NOT_FOUND);
});

test('NotFoundError: defaults to "Resource" if no resource provided', (t) => {
  const error = new NotFoundError();

  t.is(error.message, 'Resource not found');
});

test('ValidationError: creates 400 error', (t) => {
  const error = new ValidationError('Invalid input');

  t.is(error.message, 'Invalid input');
  t.is(error.statusCode, HTTP_STATUS.BAD_REQUEST);
});

test('ValidationError: has default message', (t) => {
  const error = new ValidationError();

  t.is(error.message, 'Validation failed');
});

test('UnauthorizedError: creates 401 error', (t) => {
  const error = new UnauthorizedError('Login required');

  t.is(error.message, 'Login required');
  t.is(error.statusCode, HTTP_STATUS.UNAUTHORIZED);
});

test('UnauthorizedError: has default message', (t) => {
  const error = new UnauthorizedError();

  t.is(error.message, 'Unauthorized access');
});

test('ForbiddenError: creates 403 error', (t) => {
  const error = new ForbiddenError('No permission');

  t.is(error.message, 'No permission');
  t.is(error.statusCode, HTTP_STATUS.FORBIDDEN);
});

test('ForbiddenError: has default message', (t) => {
  const error = new ForbiddenError();

  t.is(error.message, 'Access forbidden');
});

// ===== asyncHandler() tests =====

test('asyncHandler: wraps async function and calls next on error', async (t) => {
  const asyncFn = async (req, res, next) => {
    throw new Error('Async error');
  };

  const wrapped = asyncHandler(asyncFn);
  const req = createMockRequest();
  const res = createMockResponse();
  let capturedError = null;
  const next = (error) => {
    capturedError = error;
  };

  await wrapped(req, res, next);

  t.truthy(capturedError);
  t.is(capturedError.message, 'Async error');
});

test('asyncHandler: allows successful async functions to complete', async (t) => {
  let executed = false;
  const asyncFn = async (req, res, next) => {
    executed = true;
    res.status(200).json({ success: true });
  };

  const wrapped = asyncHandler(asyncFn);
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  await wrapped(req, res, next);

  t.true(executed);
  t.is(res.statusCode, HTTP_STATUS.OK);
});

// ===== notFoundHandler() tests =====

test('notFoundHandler: returns 404 for any route', (t) => {
  const req = createMockRequest({ url: '/api/nonexistent', method: 'GET' });
  const res = createMockResponse();

  notFoundHandler(req, res);

  t.is(res.statusCode, HTTP_STATUS.NOT_FOUND);
  t.is(res.body.success, false);
  t.is(res.body.message, 'Route not found');
  t.is(res.body.data, null);
  t.is(res.body.error, 'Cannot GET /api/nonexistent');
});

test('notFoundHandler: includes correct method and URL', (t) => {
  const req = createMockRequest({ url: '/api/test', method: 'POST' });
  const res = createMockResponse();

  notFoundHandler(req, res);

  t.is(res.body.error, 'Cannot POST /api/test');
});
