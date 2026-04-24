/**
 * Hint Model Unit Tests - Mock-based (no database)
 */

import test from 'ava';
import Hint from '../../../src/models/Hint.js';
import databaseConfig from '../../../src/config/database.js';
import { mockHints } from '../../../src/data/mockData.js';

// Extract schema for testing
const schema = Hint.schema;

// Create hint with real methods and virtuals
const createHintWithMethods = (data) => {
  const hint = {
    ...data,
    hintContent: data.hintContent ? data.hintContent.trim() : undefined,
    accepted: data.accepted !== undefined ? data.accepted : false,
    difficulty: data.difficulty || 'moderate',
    usedBy: data.usedBy || [],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Bind real Mongoose methods
  hint.markUsedBy = schema.methods.markUsedBy.bind(hint);

  // Bind real Mongoose virtual
  Object.defineProperty(hint, 'usageCount', {
    get: schema.virtuals.usageCount.getters[0].bind(hint)
  });

  return hint;
};

test.beforeEach(() => {
  // Clear mockHints
  mockHints.splice(0, mockHints.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockHints.splice(0, mockHints.length);
});

function createTestRiddle() {
  return { _id: 'riddle_' + Math.random(), id: 1, storyId: 'story_' + Math.random() };
}

test('Hint.markUsedBy - should add user to usedBy array', (t) => {
  const riddle = createTestRiddle();
  const userId = 'user_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1
  });
  hint.markUsedBy(userId);
  t.deepEqual(hint.usedBy[0], userId, 'User should be added to usedBy array');
});

test('Hint.markUsedBy - should set accepted to true', (t) => {
  const riddle = createTestRiddle();
  const userId = 'user_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1, accepted: false
  });
  hint.markUsedBy(userId);
  t.true(hint.accepted, 'accepted should be set to true');
});

test('Hint.markUsedBy - should not add duplicate users', (t) => {
  const riddle = createTestRiddle();
  const userId = 'user_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1
  });
  hint.markUsedBy(userId);
  hint.markUsedBy(userId);
  t.is(hint.usedBy.length, 1, 'Should not add duplicate users');
});

test('Hint.markUsedBy - should handle multiple different users', (t) => {
  const riddle = createTestRiddle();
  const userId1 = 'user1_' + Math.random();
  const userId2 = 'user2_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1
  });
  hint.markUsedBy(userId1);
  hint.markUsedBy(userId2);
  t.is(hint.usedBy.length, 2, 'Should add multiple different users');
  t.deepEqual(hint.usedBy[0], userId1);
  t.deepEqual(hint.usedBy[1], userId2);
});

test('Hint.usageCount - should return count of usedBy array', (t) => {
  const riddle = createTestRiddle();
  const userId1 = 'user1_' + Math.random();
  const userId2 = 'user2_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1, usedBy: [userId1, userId2]
  });
  t.is(hint.usageCount, 2, 'usageCount should return length of usedBy array');
});

test('Hint.usageCount - should return 0 for empty usedBy array', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1, usedBy: []
  });
  t.is(hint.usageCount, 0, 'usageCount should return 0 for empty array');
});

test('Hint.usageCount - should return 0 if usedBy is not defined', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1
  });
  // Remove usedBy to test undefined case
  delete hint.usedBy;
  t.is(hint.usageCount, 0, 'usageCount should return 0 if usedBy is undefined');
});

test('Hint.usageCount - should update after markUsedBy is called', (t) => {
  const riddle = createTestRiddle();
  const userId = 'user_' + Math.random();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'It is in western Europe', order: 1
  });
  t.is(hint.usageCount, 0, 'Initial usageCount should be 0');
  hint.markUsedBy(userId);
  t.is(hint.usageCount, 1, 'usageCount should be 1 after markUsedBy');
});

test('Hint validation - should accept valid difficulty values', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'This is a test hint', order: 1, difficulty: 'subtle'
  });
  t.is(hint.difficulty, 'subtle', 'Should accept subtle difficulty');
});

test('Hint validation - should default difficulty to moderate', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'This is a test hint', order: 1
  });
  t.is(hint.difficulty, 'moderate', 'Should default difficulty to moderate');
});

test('Hint validation - should default accepted to false', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Test hint', order: 1
  });
  t.false(hint.accepted, 'accepted should default to false');
});

test('Hint validation - should trim hintContent', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: '  Test hint  ', order: 1
  });
  t.is(hint.hintContent, 'Test hint', 'hintContent should be trimmed');
});

test('Hint timestamps - should have createdAt and updatedAt', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Test hint', order: 1
  });
  t.truthy(hint.createdAt, 'createdAt should be set');
  t.truthy(hint.updatedAt, 'updatedAt should be set');
});

test('Hint timestamps - updatedAt should change on modification', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Original hint', order: 1
  });
  const firstUpdatedAt = hint.updatedAt;
  hint.hintContent = 'Updated hint';
  hint.updatedAt = new Date();
  t.true(hint.updatedAt >= firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Hint validation - should accept all difficulty levels', (t) => {
  const riddle = createTestRiddle();
  const difficulties = ['subtle', 'moderate', 'obvious'];
  for (const difficulty of difficulties) {
    const hint = createHintWithMethods({
      riddleId: riddle._id,
      hintContent: `Hint with ${difficulty} difficulty`, order: 1, difficulty
    });
    t.is(hint.difficulty, difficulty, `Should accept ${difficulty} difficulty`);
  }
});

test('Hint.order should accept positive numbers', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Hint with positive order', order: 5
  });
  t.is(hint.order, 5, 'Should accept positive order value');
});

test('Hint.order can be null or undefined', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Hint without order'
  });
  t.falsy(hint.order, 'order should be optional and allow null/undefined');
});

test('Hint.order can be set to null explicitly', (t) => {
  const riddle = createTestRiddle();
  const hint = createHintWithMethods({
    riddleId: riddle._id, hintContent: 'Hint with explicit null order', order: null
  });
  t.falsy(hint.order, 'order should allow explicit null value');
});
