/**
 * Unit tests for authentication middleware
 */

import test from 'ava';
import jwt from 'jsonwebtoken';
import { authenticate, requireGamemaster, requireSolver, optionalAuth, generateToken } from '../../../src/middleware/auth.js';
import {
  HTTP_STATUS,
  createMockResponse,
  createMockRequest,
  createSpyNext,
  TestData,
  withEnv,
  JWT_TEST
} from '../helpers/testHelpers.js';

const JWT_SECRET = JWT_TEST.SECRET;

// Setup and teardown
test.beforeEach(() => {
  process.env.JWT_SECRET = JWT_SECRET;
});

test.afterEach(() => {
  delete process.env.JWT_SECRET;
});

// ===== authenticate() tests =====

test('authenticate: no token → 401', async (t) => {
  const req = createMockRequest();
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasNotCalled());
  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.success, false);
  t.is(res.body.message, 'No token provided');
});

test('authenticate: invalid token → 401', async (t) => {
  const req = createMockRequest({
    headers: { authorization: 'Bearer invalid-token-here' }
  });
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasNotCalled());
  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.success, false);
  t.is(res.body.message, 'Invalid or expired token');
});

test('authenticate: valid token → next() called', async (t) => {
  const payload = JWT_TEST.createPayload();
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

  const req = createMockRequest({
    headers: { authorization: `Bearer ${token}` }
  });
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasCalledWithoutError());
  t.is(res.statusCode, undefined);
});

test('authenticate: correct user payload assigned to req.user', async (t) => {
  const payload = JWT_TEST.createPayload();
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

  const req = createMockRequest({
    headers: { authorization: `Bearer ${token}` }
  });
  const res = createMockResponse();
  const next = () => {};

  await authenticate(req, res, next);

  t.truthy(req.user);
  t.is(req.user.id, payload.id);
  t.is(req.user.email, payload.email);
  t.is(req.user.role, payload.role);
});

test('authenticate: missing Bearer prefix → 401', async (t) => {
  const payload = JWT_TEST.createPayload();
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

  const req = createMockRequest({
    headers: { authorization: token }
  });
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasNotCalled());
  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.message, 'No token provided');
});

test('authenticate: expired token → 401', async (t) => {
  const payload = JWT_TEST.createPayload();
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '-1h' });

  const req = createMockRequest({
    headers: { authorization: `Bearer ${token}` }
  });
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasNotCalled());
  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.message, 'Invalid or expired token');
});

// ===== requireGamemaster() tests =====

test('requireGamemaster: no user → 401', (t) => {
  const req = createMockRequest({ user: null });
  const res = createMockResponse();
  const next = () => {
    throw new Error('next() should not be called');
  };

  requireGamemaster(req, res, next);

  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.success, false);
});

test('requireGamemaster: solver role → 403', (t) => {
  const req = createMockRequest({ user: TestData.users.solver });
  const res = createMockResponse();
  const next = () => {
    throw new Error('next() should not be called');
  };

  requireGamemaster(req, res, next);

  t.is(res.statusCode, HTTP_STATUS.FORBIDDEN);
  t.is(res.body.success, false);
});

test('requireGamemaster: gamemaster role → next() called', (t) => {
  const req = createMockRequest({ user: TestData.users.gamemaster });
  const res = createMockResponse();
  const next = createSpyNext();

  requireGamemaster(req, res, next);

  t.true(next.wasCalledWithoutError());
  t.is(res.statusCode, undefined);
});

// ===== requireSolver() tests =====

test('requireSolver: no user → 401', (t) => {
  const req = createMockRequest({ user: null });
  const res = createMockResponse();
  const next = () => {
    throw new Error('next() should not be called');
  };

  requireSolver(req, res, next);

  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
  t.is(res.body.success, false);
});

test('requireSolver: gamemaster role → 403', (t) => {
  const req = createMockRequest({ user: TestData.users.gamemaster });
  const res = createMockResponse();
  const next = () => {
    throw new Error('next() should not be called');
  };

  requireSolver(req, res, next);

  t.is(res.statusCode, HTTP_STATUS.FORBIDDEN);
  t.is(res.body.success, false);
});

test('requireSolver: solver role → next() called', (t) => {
  const req = createMockRequest({ user: TestData.users.solver });
  const res = createMockResponse();
  const next = createSpyNext();

  requireSolver(req, res, next);

  t.true(next.wasCalledWithoutError());
  t.is(res.statusCode, undefined);
});

// ===== optionalAuth() tests =====

test('optionalAuth: no token → next() called, user is undefined', async (t) => {
  const req = createMockRequest();
  const res = createMockResponse();
  const next = createSpyNext();

  await optionalAuth(req, res, next);

  t.true(next.wasCalledWithoutError());
  t.is(req.user, undefined);
});

test('optionalAuth: valid token → next() called, user is set', async (t) => {
  await withEnv({ JWT_SECRET: JWT_TEST.SECRET }, async () => {
    const payload = JWT_TEST.createPayload();
    const token = jwt.sign(payload, JWT_TEST.SECRET, { expiresIn: '1h' });

    const req = createMockRequest({
      headers: { authorization: `Bearer ${token}` }
    });
    const res = createMockResponse();
    const next = createSpyNext();

    await optionalAuth(req, res, next);

    t.true(next.wasCalledWithoutError());
    t.truthy(req.user);
    t.is(req.user.id, payload.id);
  });
});

test('optionalAuth: invalid token → next() called, user is null', async (t) => {
  await withEnv({ JWT_SECRET: JWT_TEST.SECRET }, async () => {
    const req = createMockRequest({
      headers: { authorization: 'Bearer invalid-token' }
    });
    const res = createMockResponse();
    const next = createSpyNext();

    await optionalAuth(req, res, next);

    t.true(next.wasCalledWithoutError());
    t.is(req.user, null);
  });
});

// ===== generateToken() tests =====

test('generateToken: generates valid JWT token', (t) => {
  const payload = JWT_TEST.createPayload();
  const token = generateToken(payload);

  t.truthy(token);
  t.is(typeof token, 'string');

  // Verify the token
  const decoded = jwt.verify(token, JWT_TEST.SECRET);
  t.is(decoded.id, payload.id);
  t.is(decoded.email, payload.email);
  t.is(decoded.role, payload.role);
});

test('generateToken: token includes expiration', (t) => {
  const payload = JWT_TEST.createPayload({ email: 'test@example.com' });
  const token = generateToken(payload);

  const decoded = jwt.verify(token, JWT_TEST.SECRET);
  t.truthy(decoded.exp);
  t.truthy(decoded.iat);
});

// ===== Edge case tests for 100% coverage =====

test('authenticate: catch block - generic error handling', async (t) => {
  // Trigger generic error with null req
  const req = null;
  const res = createMockResponse();
  const next = createSpyNext();

  await authenticate(req, res, next);

  t.true(next.wasNotCalled());
  t.is(res.statusCode, HTTP_STATUS.UNAUTHORIZED);
});

test('optionalAuth: catch block on unexpected error', async (t) => {
  // Trigger error in outer try-catch with getter that throws error
  const req = {};
  
  // Define getter for headers that throws error
  Object.defineProperty(req, 'headers', {
    get() {
      throw new Error('Unexpected error accessing headers');
    }
  });
  
  const res = createMockResponse();
  const next = createSpyNext();

  await optionalAuth(req, res, next);

  // In outer catch, optionalAuth calls next() regardless
  t.true(next.wasCalledWithoutError());
});
