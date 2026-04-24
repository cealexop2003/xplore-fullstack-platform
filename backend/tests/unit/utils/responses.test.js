/**
 * Response Utilities Unit Tests
 */

import test from 'ava';
import * as responses from '../../../src/utils/responses.js';

// Mock response object
const createMockRes = () => {
  const res = {
    statusCode: null,
    jsonData: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonData = data;
      return this;
    }
  };
  return res;
};

// ==================== successResponse ====================

test('successResponse - should send success response with defaults', (t) => {
  const res = createMockRes();
  responses.successResponse(res);
  
  t.is(res.statusCode, 200);
  t.deepEqual(res.jsonData, {
    success: true,
    message: 'Success',
    data: null,
    error: null
  });
});

test('successResponse - should send success response with data', (t) => {
  const res = createMockRes();
  const data = { id: 1, name: 'Test' };
  responses.successResponse(res, data, 'User created');
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.message, 'User created');
  t.deepEqual(res.jsonData.data, data);
});

test('successResponse - should use custom status code', (t) => {
  const res = createMockRes();
  responses.successResponse(res, { id: 1 }, 'Created', 201);
  
  t.is(res.statusCode, 201);
  t.is(res.jsonData.message, 'Created');
});

// ==================== errorResponse ====================

test('errorResponse - should send error response with defaults', (t) => {
  const res = createMockRes();
  responses.errorResponse(res);
  
  t.is(res.statusCode, 500);
  t.deepEqual(res.jsonData, {
    success: false,
    message: 'An error occurred',
    data: null,
    error: 'An error occurred'
  });
});

test('errorResponse - should send error with custom message and status', (t) => {
  const res = createMockRes();
  responses.errorResponse(res, 'Custom error', 400);
  
  t.is(res.statusCode, 400);
  t.is(res.jsonData.message, 'Custom error');
  t.is(res.jsonData.error, 'Custom error');
});

test('errorResponse - should include error details', (t) => {
  const res = createMockRes();
  const errorDetails = { field: 'email', issue: 'invalid' };
  responses.errorResponse(res, 'Validation failed', 400, errorDetails);
  
  t.deepEqual(res.jsonData.error, errorDetails);
});

// ==================== validationErrorResponse ====================

test('validationErrorResponse - should send validation errors', (t) => {
  const res = createMockRes();
  const errors = [
    { field: 'email', message: 'Invalid email' },
    { field: 'password', message: 'Too short' }
  ];
  responses.validationErrorResponse(res, errors);
  
  t.is(res.statusCode, 400);
  t.is(res.jsonData.success, false);
  t.is(res.jsonData.message, 'Validation failed');
  t.deepEqual(res.jsonData.error, errors);
});

// ==================== notFoundResponse ====================

test('notFoundResponse - should send not found with default resource', (t) => {
  const res = createMockRes();
  responses.notFoundResponse(res);
  
  t.is(res.statusCode, 404);
  t.is(res.jsonData.message, 'Resource not found');
  t.is(res.jsonData.error, 'Resource not found');
});

test('notFoundResponse - should send not found with custom resource', (t) => {
  const res = createMockRes();
  responses.notFoundResponse(res, 'User');
  
  t.is(res.statusCode, 404);
  t.is(res.jsonData.message, 'User not found');
  t.is(res.jsonData.error, 'User not found');
});

// ==================== unauthorizedResponse ====================

test('unauthorizedResponse - should send 401 with default message', (t) => {
  const res = createMockRes();
  responses.unauthorizedResponse(res);
  
  t.is(res.statusCode, 401);
  t.is(res.jsonData.message, 'Unauthorized access');
  t.is(res.jsonData.success, false);
});

test('unauthorizedResponse - should send 401 with custom message', (t) => {
  const res = createMockRes();
  responses.unauthorizedResponse(res, 'Token expired');
  
  t.is(res.statusCode, 401);
  t.is(res.jsonData.message, 'Token expired');
  t.is(res.jsonData.error, 'Token expired');
});

// ==================== forbiddenResponse ====================

test('forbiddenResponse - should send 403 with default message', (t) => {
  const res = createMockRes();
  responses.forbiddenResponse(res);
  
  t.is(res.statusCode, 403);
  t.is(res.jsonData.message, 'Access forbidden');
  t.is(res.jsonData.success, false);
});

test('forbiddenResponse - should send 403 with custom message', (t) => {
  const res = createMockRes();
  responses.forbiddenResponse(res, 'Insufficient permissions');
  
  t.is(res.statusCode, 403);
  t.is(res.jsonData.message, 'Insufficient permissions');
  t.is(res.jsonData.error, 'Insufficient permissions');
});
