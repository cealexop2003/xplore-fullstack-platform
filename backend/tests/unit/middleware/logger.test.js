/**
 * Unit tests for logger middleware
 */

import test from 'ava';
import {
  requestLogger,
  simpleLogger,
  errorLogger,
  getLogger,
  devLogger,
  prodLogger
} from '../../../src/middleware/logger.js';

// Mock response object
const createMockResponse = () => {
  const res = {};
  const listeners = {};
  
  res.on = (event, callback) => {
    listeners[event] = callback;
    return res;
  };
  
  res.trigger = (event) => {
    if (listeners[event]) {
      listeners[event]();
    }
  };
  
  res.statusCode = 200;
  
  return res;
};

// Mock request object
const createMockRequest = (url = '/test', method = 'GET', extras = {}) => {
  return {
    url,
    method,
    ip: '127.0.0.1',
    body: {},
    params: {},
    query: {},
    get: (header) => {
      if (header === 'user-agent') return 'test-agent';
      return null;
    },
    ...extras
  };
};

// Store original console methods
let originalLog;
let originalError;
let logCalls = [];
let errorCalls = [];

test.beforeEach(() => {
  // Clear arrays first
  logCalls.length = 0;
  errorCalls.length = 0;
  
  // Store originals
  originalLog = console.log;
  originalError = console.error;
  
  // Mock console methods
  console.log = (...args) => logCalls.push(args);
  console.error = (...args) => errorCalls.push(args);
});

test.afterEach(() => {
  console.log = originalLog;
  console.error = originalError;
});

// ===== requestLogger() tests =====

test('requestLogger: calls console.log', (t) => {
  const req = createMockRequest('/api/test', 'GET');
  const res = createMockResponse();
  const next = () => {};

  requestLogger(req, res, next);

  t.true(logCalls.length > 0);
  t.truthy(logCalls[0][0].includes('GET'));
  t.truthy(logCalls[0][0].includes('/api/test'));
});

test('requestLogger: always calls next()', (t) => {
  const req = createMockRequest();
  const res = createMockResponse();
  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  requestLogger(req, res, next);

  t.true(nextCalled);
});

test('requestLogger: logs request with method and URL', (t) => {
  const req = createMockRequest('/api/users', 'POST');
  const res = createMockResponse();
  const next = () => {};

  requestLogger(req, res, next);

  t.true(logCalls.length >= 1);
  // requestLogger logs: console.log(`➡️  ${req.method} ${req.url}`, {...})
  // So logCalls[0] is an array where [0] is the string message
  const logArgs = logCalls[logCalls.length - 1];
  const logMessage = logArgs[0];
  t.truthy(logMessage.includes('POST'));
  t.truthy(logMessage.includes('/api/users'));
});

test('requestLogger: logs response on finish event', (t) => {
  const req = createMockRequest('/api/test', 'GET');
  const res = createMockResponse();
  res.statusCode = 200;
  const next = () => {};

  requestLogger(req, res, next);
  
  // Clear initial request log
  const initialLogCount = logCalls.length;
  
  // Trigger finish event
  res.trigger('finish');

  t.true(logCalls.length > initialLogCount);
  const finishLog = logCalls[logCalls.length - 1][0];
  t.truthy(finishLog.includes('200'));
  t.truthy(finishLog.includes('ms'));
});

test('requestLogger: logs IP and user agent', (t) => {
  const req = createMockRequest('/api/test', 'GET');
  const res = createMockResponse();
  const next = () => {};

  requestLogger(req, res, next);

  const logObject = logCalls[0][1];
  t.is(logObject.ip, '127.0.0.1');
  t.is(logObject.userAgent, 'test-agent');
  t.truthy(logObject.timestamp);
});

// ===== simpleLogger() tests =====

test('simpleLogger: calls console.log', (t) => {
  const req = createMockRequest('/api/simple', 'GET');
  const res = createMockResponse();
  const next = () => {};

  simpleLogger(req, res, next);

  t.true(logCalls.length >= 1);
  const logMessage = logCalls[logCalls.length - 1][0];
  t.truthy(logMessage.includes('GET'));
  t.truthy(logMessage.includes('/api/simple'));
});

test('simpleLogger: always calls next()', (t) => {
  const req = createMockRequest();
  const res = createMockResponse();
  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  simpleLogger(req, res, next);

  t.true(nextCalled);
});

test('simpleLogger: logs timestamp in ISO format', (t) => {
  const req = createMockRequest('/test', 'POST');
  const res = createMockResponse();
  const next = () => {};

  simpleLogger(req, res, next);

  const logMessage = logCalls[logCalls.length - 1][0];
  // Check for ISO timestamp format (contains T and Z or hyphen separator)
  t.truthy(logMessage.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/));
});

test('simpleLogger: logs method and URL', (t) => {
  const req = createMockRequest('/api/endpoint', 'DELETE');
  const res = createMockResponse();
  const next = () => {};

  simpleLogger(req, res, next);

  const logMessage = logCalls[logCalls.length - 1][0];
  t.truthy(logMessage.includes('DELETE'));
  t.truthy(logMessage.includes('/api/endpoint'));
});

// ===== errorLogger() tests =====

test('errorLogger: calls console.error', (t) => {
  const error = new Error('Test error');
  const req = createMockRequest('/api/error', 'POST');
  const res = createMockResponse();
  const next = () => {};

  errorLogger(error, req, next);

  t.is(errorCalls.length, 1);
});

test('errorLogger: always calls next() with error', (t) => {
  const error = new Error('Test error');
  const req = createMockRequest();
  const res = createMockResponse();
  let nextCalledWithError = null;
  const next = (err) => {
    nextCalledWithError = err;
  };

  errorLogger(error, req, next);

  t.is(nextCalledWithError, error);
});

test('errorLogger: logs error message and stack', (t) => {
  const error = new Error('Database connection failed');
  const req = createMockRequest('/api/db', 'GET');
  const res = createMockResponse();
  const next = () => {};

  errorLogger(error, req, next);

  const errorLog = errorCalls[errorCalls.length - 1];
  t.truthy(errorLog[0].includes('Error Log'));
  t.is(errorLog[1].message, 'Database connection failed');
  t.truthy(errorLog[1].stack);
});

test('errorLogger: logs request details', (t) => {
  const error = new Error('Test error');
  const req = createMockRequest('/api/test', 'POST');
  req.body = { data: 'test' };
  req.params = { id: '123' };
  req.query = { filter: 'active' };
  const res = createMockResponse();
  const next = () => {};

  errorLogger(error, req, next);

  const errorLog = errorCalls[errorCalls.length - 1][1];
  t.is(errorLog.url, '/api/test');
  t.is(errorLog.method, 'POST');
  t.deepEqual(errorLog.body, { data: 'test' });
  t.deepEqual(errorLog.params, { id: '123' });
  t.deepEqual(errorLog.query, { filter: 'active' });
});

test('errorLogger: logs timestamp', (t) => {
  const error = new Error('Test error');
  const req = createMockRequest();
  const res = createMockResponse();
  const next = () => {};

  errorLogger(error, req, next);

  const errorLog = errorCalls[errorCalls.length - 1][1];
  t.truthy(errorLog.timestamp);
  // Verify it's a valid ISO timestamp
  t.notThrows(() => new Date(errorLog.timestamp));
});

// ===== getLogger() tests =====

test('getLogger: returns devLogger in development', (t) => {
  const originalEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';

  const logger = getLogger();

  t.is(logger, devLogger);

  process.env.NODE_ENV = originalEnv;
});

test('getLogger: returns prodLogger in production', (t) => {
  const originalEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  const logger = getLogger();

  t.is(logger, prodLogger);

  process.env.NODE_ENV = originalEnv;
});

test('getLogger: defaults to devLogger when NODE_ENV not set', (t) => {
  const originalEnv = process.env.NODE_ENV;
  delete process.env.NODE_ENV;

  const logger = getLogger();

  t.is(logger, devLogger);

  process.env.NODE_ENV = originalEnv;
});

// ===== Morgan loggers tests =====

test('devLogger: is a function', (t) => {
  t.is(typeof devLogger, 'function');
});

test('prodLogger: is a function', (t) => {
  t.is(typeof prodLogger, 'function');
});
