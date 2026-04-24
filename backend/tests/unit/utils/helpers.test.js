/**
 * Helper Utility Functions Unit Tests
 */

import test from 'ava';
import * as helpers from '../../../src/utils/helpers.js';

// ==================== generateId ====================

test('generateId - should generate a unique ID', (t) => {
  const id1 = helpers.generateId();
  const id2 = helpers.generateId();
  
  t.is(typeof id1, 'number');
  t.is(typeof id2, 'number');
  t.not(id1, id2);
});

test('generateId - should generate positive numbers', (t) => {
  const id = helpers.generateId();
  t.true(id > 0);
});

// ==================== checkAnswer ====================

test('checkAnswer - should return true for exact match', (t) => {
  t.true(helpers.checkAnswer('test', 'test'));
});

test('checkAnswer - should be case-insensitive', (t) => {
  t.true(helpers.checkAnswer('Test', 'test'));
  t.true(helpers.checkAnswer('TEST', 'test'));
  t.true(helpers.checkAnswer('test', 'TEST'));
});

test('checkAnswer - should trim whitespace', (t) => {
  t.true(helpers.checkAnswer('  test  ', 'test'));
  t.true(helpers.checkAnswer('test', '  test  '));
  t.true(helpers.checkAnswer('  test  ', '  test  '));
});

test('checkAnswer - should return false for different answers', (t) => {
  t.false(helpers.checkAnswer('wrong', 'test'));
  t.false(helpers.checkAnswer('test1', 'test2'));
});

test('checkAnswer - should return false for null/undefined submittedAnswer', (t) => {
  t.false(helpers.checkAnswer(null, 'test'));
  t.false(helpers.checkAnswer(undefined, 'test'));
  t.false(helpers.checkAnswer('', 'test'));
});

test('checkAnswer - should return false for null/undefined correctAnswer', (t) => {
  t.false(helpers.checkAnswer('test', null));
  t.false(helpers.checkAnswer('test', undefined));
  t.false(helpers.checkAnswer('test', ''));
});

// ==================== formatDate ====================

test('formatDate - should return ISO string', (t) => {
  const result = helpers.formatDate();
  t.is(typeof result, 'string');
  t.regex(result, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

test('formatDate - should format provided date', (t) => {
  const date = new Date('2025-01-15T10:30:00Z');
  const result = helpers.formatDate(date);
  t.is(result, '2025-01-15T10:30:00.000Z');
});

test('formatDate - should use current date when no argument', (t) => {
  const result = helpers.formatDate();
  const now = new Date();
  const diff = Math.abs(new Date(result) - now);
  t.true(diff < 1000); // Within 1 second
});

// ==================== sleep ====================

test('sleep - should pause execution', async (t) => {
  const start = Date.now();
  await helpers.sleep(100);
  const elapsed = Date.now() - start;
  
  t.true(elapsed >= 95); // Allow small margin
  t.true(elapsed < 200);
});

test('sleep - should return a promise', (t) => {
  const result = helpers.sleep(1);
  t.true(result instanceof Promise);
});

// ==================== deepClone ====================

test('deepClone - should create independent copy', (t) => {
  const original = { a: 1, b: { c: 2 } };
  const cloned = helpers.deepClone(original);
  
  cloned.a = 999;
  cloned.b.c = 888;
  
  t.is(original.a, 1);
  t.is(original.b.c, 2);
  t.is(cloned.a, 999);
  t.is(cloned.b.c, 888);
});

test('deepClone - should handle arrays', (t) => {
  const original = [1, 2, { x: 3 }];
  const cloned = helpers.deepClone(original);
  
  cloned[2].x = 999;
  t.is(original[2].x, 3);
  t.is(cloned[2].x, 999);
});

test('deepClone - should handle nested objects', (t) => {
  const original = {
    level1: {
      level2: {
        level3: 'deep'
      }
    }
  };
  const cloned = helpers.deepClone(original);
  
  cloned.level1.level2.level3 = 'modified';
  t.is(original.level1.level2.level3, 'deep');
});

// ==================== filterObject ====================

test('filterObject - should keep specified keys', (t) => {
  const obj = { a: 1, b: 2, c: 3, d: 4 };
  const result = helpers.filterObject(obj, ['a', 'c']);
  
  t.deepEqual(result, { a: 1, c: 3 });
});

test('filterObject - should ignore non-existent keys', (t) => {
  const obj = { a: 1, b: 2 };
  const result = helpers.filterObject(obj, ['a', 'x', 'y']);
  
  t.deepEqual(result, { a: 1 });
});

test('filterObject - should return empty object for no matching keys', (t) => {
  const obj = { a: 1, b: 2 };
  const result = helpers.filterObject(obj, ['x', 'y']);
  
  t.deepEqual(result, {});
});

test('filterObject - should handle empty keys array', (t) => {
  const obj = { a: 1, b: 2 };
  const result = helpers.filterObject(obj, []);
  
  t.deepEqual(result, {});
});

// ==================== isEmptyObject ====================

test('isEmptyObject - should return true for empty object', (t) => {
  t.true(helpers.isEmptyObject({}));
});

test('isEmptyObject - should return false for non-empty object', (t) => {
  t.false(helpers.isEmptyObject({ a: 1 }));
  t.false(helpers.isEmptyObject({ a: 1, b: 2 }));
});

test('isEmptyObject - should return false for object with null values', (t) => {
  t.false(helpers.isEmptyObject({ a: null }));
});

// ==================== randomElement ====================

test('randomElement - should return element from array', (t) => {
  const array = [1, 2, 3, 4, 5];
  const result = helpers.randomElement(array);
  
  t.true(array.includes(result));
});

test('randomElement - should work with single element', (t) => {
  const array = ['only'];
  const result = helpers.randomElement(array);
  
  t.is(result, 'only');
});

test('randomElement - should return different elements over multiple calls', (t) => {
  const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const results = new Set();
  
  for (let i = 0; i < 50; i++) {
    results.add(helpers.randomElement(array));
  }
  
  // Should get at least 5 different elements in 50 tries
  t.true(results.size >= 5);
});

// ==================== paginate ====================

test('paginate - should return first page correctly', (t) => {
  const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const result = helpers.paginate(array, 1, 3);
  
  t.deepEqual(result.items, [1, 2, 3]);
  t.is(result.page, 1);
  t.is(result.limit, 3);
  t.is(result.total, 10);
  t.is(result.totalPages, 4);
  t.true(result.hasNext);
  t.false(result.hasPrev);
});

test('paginate - should return middle page correctly', (t) => {
  const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const result = helpers.paginate(array, 2, 3);
  
  t.deepEqual(result.items, [4, 5, 6]);
  t.is(result.page, 2);
  t.true(result.hasNext);
  t.true(result.hasPrev);
});

test('paginate - should return last page correctly', (t) => {
  const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const result = helpers.paginate(array, 4, 3);
  
  t.deepEqual(result.items, [10]);
  t.is(result.page, 4);
  t.false(result.hasNext);
  t.true(result.hasPrev);
});

test('paginate - should use default values', (t) => {
  const array = Array.from({ length: 25 }, (_, i) => i + 1);
  const result = helpers.paginate(array);
  
  t.is(result.items.length, 10);
  t.is(result.page, 1);
  t.is(result.limit, 10);
});

test('paginate - should handle empty array', (t) => {
  const result = helpers.paginate([], 1, 10);
  
  t.deepEqual(result.items, []);
  t.is(result.total, 0);
  t.is(result.totalPages, 0);
  t.false(result.hasNext);
  t.false(result.hasPrev);
});

test('paginate - should handle page beyond available pages', (t) => {
  const array = [1, 2, 3];
  const result = helpers.paginate(array, 5, 10);
  
  t.deepEqual(result.items, []);
  t.false(result.hasNext);
  t.true(result.hasPrev);
});

// ==================== removeSensitiveFields ====================

test('removeSensitiveFields - should remove password field', (t) => {
  const obj = { id: 1, name: 'Test', password: 'secret123' };
  const result = helpers.removeSensitiveFields(obj);
  
  t.false('password' in result);
  t.is(result.id, 1);
  t.is(result.name, 'Test');
});

test('removeSensitiveFields - should remove __v field', (t) => {
  const obj = { id: 1, name: 'Test', __v: 0 };
  const result = helpers.removeSensitiveFields(obj);
  
  t.false('__v' in result);
  t.is(result.id, 1);
  t.is(result.name, 'Test');
});

test('removeSensitiveFields - should remove both password and __v', (t) => {
  const obj = { id: 1, name: 'Test', password: 'secret', __v: 2 };
  const result = helpers.removeSensitiveFields(obj);
  
  t.false('password' in result);
  t.false('__v' in result);
  t.is(result.id, 1);
});

test('removeSensitiveFields - should not modify original object', (t) => {
  const obj = { id: 1, password: 'secret' };
  const result = helpers.removeSensitiveFields(obj);
  
  t.true('password' in obj);
  t.false('password' in result);
});

test('removeSensitiveFields - should handle object without sensitive fields', (t) => {
  const obj = { id: 1, name: 'Test' };
  const result = helpers.removeSensitiveFields(obj);
  
  t.deepEqual(result, obj);
});
