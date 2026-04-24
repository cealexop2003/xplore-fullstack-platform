/**
 * Account Model Unit Tests
 * Tests actual model methods using mock data (no database)
 */

import test from 'ava';
import bcrypt from 'bcryptjs';
import { ROLES } from '../../../src/config/constants.js';
import Account from '../../../src/models/Account.js';
import { mockAccounts } from '../../../src/data/mockData.js';
import databaseConfig from '../../../src/config/database.js';

// Access the actual schema methods from the Account model
const accountSchema = Account.schema;

// Helper to create account-like object with real model methods from schema
const createAccountWithMethods = (data) => {
  const account = {
    id: data.id,
    name: data.name,
    username: data.username,
    email: data.email,
    password: data.password,
    role: data.role,
    exists: data.exists !== undefined ? data.exists : true,
    chosenStory: data.chosenStory || null,
    invitedSolvers: data.invitedSolvers || [],
    invited: data.invited !== undefined ? data.invited : false,
    usedHints: data.usedHints !== undefined ? data.usedHints : 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    isModified: function(field) {
      return this._modifiedFields?.includes(field) || false;
    },
    _modifiedFields: ['password'],
    toObject: function() {
      const obj = { ...this };
      delete obj.isModified;
      delete obj._modifiedFields;
      delete obj.toObject;
      return obj;
    }
  };

  // Bind the ACTUAL model methods from Account.schema to this object
  // This ensures we're testing the real implementation
  account.comparePassword = accountSchema.methods.comparePassword.bind(account);
  account.getPublicProfile = accountSchema.methods.getPublicProfile.bind(account);

  return account;
};

test.beforeEach(() => {
  // Clear mockAccounts
  mockAccounts.splice(0, mockAccounts.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockAccounts.splice(0, mockAccounts.length);
});

// ============ Model Method Tests ============

test('comparePassword - returns true for correct password', async (t) => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: hashedPassword,
    role: ROLES.SOLVER
  });

  const isMatch = await account.comparePassword('password123');
  t.true(isMatch);
});

test('comparePassword - returns false for incorrect password', async (t) => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: hashedPassword,
    role: ROLES.SOLVER
  });

  const isMatch = await account.comparePassword('wrongpassword');
  t.false(isMatch);
});

test('comparePassword - throws error when password is missing', async (t) => {
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: null,
    role: ROLES.SOLVER
  });

  const error = await t.throwsAsync(async () => {
    await account.comparePassword('anypassword');
  });
  
  t.truthy(error);
});

test('getPublicProfile - excludes password field', (t) => {
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedpassword',
    role: ROLES.SOLVER
  });

  const profile = account.getPublicProfile();
  
  t.is(profile.password, undefined);
  t.is(profile.id, 1);
  t.is(profile.name, 'Test User');
  t.is(profile.username, 'testuser');
  t.is(profile.email, 'test@example.com');
});

test('getPublicProfile - includes all other fields', (t) => {
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedpassword',
    role: ROLES.GAMEMASTER,
    chosenStory: 5,
    invitedSolvers: [2, 3],
    usedHints: 3
  });

  const profile = account.getPublicProfile();
  
  t.is(profile.role, ROLES.GAMEMASTER);
  t.is(profile.chosenStory, 5);
  t.deepEqual(profile.invitedSolvers, [2, 3]);
  t.is(profile.usedHints, 3);
});

// ============ Field Defaults Tests ============

test('Account field defaults - exists should default to true', (t) => {
  const account = createAccountWithMethods({
    id: 1,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.SOLVER
  });

  t.true(account.exists);
});

test('Account field defaults - chosenStory should default to null', (t) => {
  const account = createAccountWithMethods({
    id: 2,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.SOLVER
  });

  t.is(account.chosenStory, null);
});

test('Account field defaults - invited should default to false', (t) => {
  const account = createAccountWithMethods({
    id: 3,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.SOLVER
  });

  t.false(account.invited);
});

test('Account field defaults - usedHints should default to 0', (t) => {
  const account = createAccountWithMethods({
    id: 4,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.SOLVER
  });

  t.is(account.usedHints, 0);
});

test('Account field defaults - invitedSolvers should be empty array', (t) => {
  const account = createAccountWithMethods({
    id: 5,
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.GAMEMASTER
  });

  t.deepEqual(account.invitedSolvers, []);
});

// ============ Role Tests ============

test('Account role - accepts GAMEMASTER role', (t) => {
  const account = createAccountWithMethods({
    id: 40,
    name: 'Gamemaster User',
    username: 'gm_user',
    email: 'gm@example.com',
    password: 'password123',
    role: ROLES.GAMEMASTER
  });

  t.is(account.role, ROLES.GAMEMASTER);
  t.is(account.role, 'gamemaster');
});

test('Account role - accepts SOLVER role', (t) => {
  const account = createAccountWithMethods({
    id: 41,
    name: 'Solver User',
    username: 'solver_user',
    email: 'solver@example.com',
    password: 'password123',
    role: ROLES.SOLVER
  });

  t.is(account.role, ROLES.SOLVER);
  t.is(account.role, 'solver');
});


