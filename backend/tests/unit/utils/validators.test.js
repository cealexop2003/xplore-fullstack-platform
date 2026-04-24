/**
 * Validators Utility Functions Unit Tests
 */

import test from 'ava';
import * as validators from '../../../src/utils/validators.js';

// ==================== isValidEmail ====================

test('isValidEmail - should accept valid emails', (t) => {
  t.true(validators.isValidEmail('user@example.com'));
  t.true(validators.isValidEmail('test.user@domain.co.uk'));
  t.true(validators.isValidEmail('user+tag@example.com'));
});

test('isValidEmail - should reject invalid emails', (t) => {
  t.false(validators.isValidEmail('invalid'));
  t.false(validators.isValidEmail('@example.com'));
  t.false(validators.isValidEmail('user@'));
  t.false(validators.isValidEmail('user@domain'));
  t.false(validators.isValidEmail('user domain@example.com'));
});

// ==================== isValidRole ====================

test('isValidRole - should accept valid roles', (t) => {
  t.true(validators.isValidRole('gamemaster'));
  t.true(validators.isValidRole('solver'));
});

test('isValidRole - should reject invalid roles', (t) => {
  t.false(validators.isValidRole('admin'));
  t.false(validators.isValidRole('user'));
  t.false(validators.isValidRole('GAMEMASTER'));
  t.false(validators.isValidRole(''));
});

// ==================== isValidRiddleType ====================

test('isValidRiddleType - should accept valid riddle types', (t) => {
  t.true(validators.isValidRiddleType('custom'));
  t.true(validators.isValidRiddleType('default'));
  t.true(validators.isValidRiddleType('database'));
});

test('isValidRiddleType - should reject invalid riddle types', (t) => {
  t.false(validators.isValidRiddleType('random'));
  t.false(validators.isValidRiddleType('CUSTOM'));
  t.false(validators.isValidRiddleType(''));
});

// ==================== isValidInvitationStatus ====================

test('isValidInvitationStatus - should accept valid statuses', (t) => {
  t.true(validators.isValidInvitationStatus('PENDING'));
  t.true(validators.isValidInvitationStatus('ACCEPTED'));
  t.true(validators.isValidInvitationStatus('REJECTED'));
  t.true(validators.isValidInvitationStatus('DECLINED'));
});

test('isValidInvitationStatus - should reject invalid statuses', (t) => {
  t.false(validators.isValidInvitationStatus('pending'));
  t.false(validators.isValidInvitationStatus('APPROVED'));
  t.false(validators.isValidInvitationStatus(''));
});

// ==================== isNotEmpty ====================

test('isNotEmpty - should return true for non-empty strings', (t) => {
  t.true(validators.isNotEmpty('text'));
  t.true(validators.isNotEmpty('  text  '));
});

test('isNotEmpty - should return false for empty strings', (t) => {
  t.falsy(validators.isNotEmpty(''));
  t.falsy(validators.isNotEmpty('   '));
  t.falsy(validators.isNotEmpty(null));
  t.falsy(validators.isNotEmpty(undefined));
});

// ==================== isPositiveInteger ====================

test('isPositiveInteger - should accept positive integers', (t) => {
  t.true(validators.isPositiveInteger(1));
  t.true(validators.isPositiveInteger(100));
  t.true(validators.isPositiveInteger('5'));
});

test('isPositiveInteger - should reject non-positive integers', (t) => {
  t.false(validators.isPositiveInteger(0));
  t.false(validators.isPositiveInteger(-1));
  t.false(validators.isPositiveInteger(3.14));
  t.false(validators.isPositiveInteger('abc'));
  t.false(validators.isPositiveInteger(null));
});

// ==================== validatePassword ====================

test('validatePassword - should accept valid passwords', (t) => {
  const result = validators.validatePassword('password123');
  t.true(result.valid);
  t.is(result.message, 'Password is valid');
});

test('validatePassword - should reject short passwords', (t) => {
  const result = validators.validatePassword('12345');
  t.false(result.valid);
  t.is(result.message, 'Password must be at least 6 characters long');
});

test('validatePassword - should reject null/undefined passwords', (t) => {
  let result = validators.validatePassword(null);
  t.false(result.valid);
  
  result = validators.validatePassword(undefined);
  t.false(result.valid);
});

test('validatePassword - should accept exactly 6 characters', (t) => {
  const result = validators.validatePassword('123456');
  t.true(result.valid);
});

// ==================== sanitizeString ====================

test('sanitizeString - should trim whitespace', (t) => {
  t.is(validators.sanitizeString('  text  '), 'text');
});

test('sanitizeString - should remove < and >', (t) => {
  t.is(validators.sanitizeString('<script>alert(1)</script>'), 'scriptalert(1)/script');
  t.is(validators.sanitizeString('text<tag>more'), 'texttagmore');
});

test('sanitizeString - should handle non-string input', (t) => {
  t.is(validators.sanitizeString(123), '');
  t.is(validators.sanitizeString(null), '');
  t.is(validators.sanitizeString(undefined), '');
});

test('sanitizeString - should handle already clean strings', (t) => {
  t.is(validators.sanitizeString('clean text'), 'clean text');
});

// ==================== hasRequiredFields ====================

test('hasRequiredFields - should return valid when all fields present', (t) => {
  const obj = { name: 'Test', email: 'test@example.com', age: 25 };
  const result = validators.hasRequiredFields(obj, ['name', 'email']);
  
  t.true(result.valid);
  t.deepEqual(result.missing, []);
});

test('hasRequiredFields - should detect missing fields', (t) => {
  const obj = { name: 'Test' };
  const result = validators.hasRequiredFields(obj, ['name', 'email', 'age']);
  
  t.false(result.valid);
  t.deepEqual(result.missing, ['email', 'age']);
});

test('hasRequiredFields - should detect null fields', (t) => {
  const obj = { name: 'Test', email: null };
  const result = validators.hasRequiredFields(obj, ['name', 'email']);
  
  t.false(result.valid);
  t.deepEqual(result.missing, ['email']);
});

test('hasRequiredFields - should detect undefined fields', (t) => {
  const obj = { name: 'Test', email: undefined };
  const result = validators.hasRequiredFields(obj, ['name', 'email']);
  
  t.false(result.valid);
  t.deepEqual(result.missing, ['email']);
});

test('hasRequiredFields - should handle empty required fields array', (t) => {
  const obj = { name: 'Test' };
  const result = validators.hasRequiredFields(obj, []);
  
  t.true(result.valid);
  t.deepEqual(result.missing, []);
});

test('hasRequiredFields - should allow zero and false values', (t) => {
  const obj = { count: 0, active: false };
  const result = validators.hasRequiredFields(obj, ['count', 'active']);
  
  t.true(result.valid);
  t.deepEqual(result.missing, []);
});
