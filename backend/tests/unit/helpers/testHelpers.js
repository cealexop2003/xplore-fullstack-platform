/**
 * Shared test helpers for middleware unit tests
 */

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500
};

export const createMockResponse = () => {
  const res = {};
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  return res;
};

export const createMockRequest = (options = {}) => {
  const {
    headers = {},
    body = {},
    params = {},
    query = {},
    url = '/test',
    method = 'GET',
    ip = '127.0.0.1',
    user
  } = options;

  const req = {
    headers,
    body,
    params,
    query,
    url,
    method,
    ip,
    get: (header) => {
      const lowerHeader = header.toLowerCase();
      if (lowerHeader === 'user-agent') return 'test-agent';
      return headers[lowerHeader] || null;
    }
  };

  if (user !== undefined) {
    req.user = user;
  }

  return req;
};

export const createSpyNext = () => {
  let called = false;
  let error = null;

  const next = (err) => {
    called = true;
    if (err !== undefined) {
      error = err;
    }
  };

  next.wasCalled = () => called;
  next.wasNotCalled = () => !called;
  next.wasCalledWithError = () => called && error !== null;
  next.wasCalledWithoutError = () => called && error === null;
  next.getError = () => error;
  next.reset = () => {
    called = false;
    error = null;
  };

  return next;
};

export const withEnv = (env, callback) => {
  const original = { ...process.env };
  Object.assign(process.env, env);
  try {
    return callback();
  } finally {
    process.env = original;
  }
};

export const TestData = {
  users: {
    gamemaster: { id: 1, email: 'gm@test.com', role: 'gamemaster' },
    solver: { id: 2, email: 'solver@test.com', role: 'solver' }
  }
};

export const JWT_TEST = {
  SECRET: 'test-secret-key',
  createPayload: (overrides = {}) => ({
    id: 1,
    email: 'test@example.com',
    role: 'solver',
    ...overrides
  })
};
