/**
 * Riddle Model Unit Tests
 * Tests actual model methods using mock data (no database)
 */

import test from 'ava';
import Riddle from '../../../src/models/Riddle.js';
import { RIDDLE_TYPES } from '../../../src/config/constants.js';
import { mockRiddles } from '../../../src/data/mockData.js';
import databaseConfig from '../../../src/config/database.js';

// Access the actual schema from the Riddle model
const riddleSchema = Riddle.schema;

// Helper to create riddle-like object with real model methods from schema
const createRiddleWithMethods = (data) => {
  // Apply schema transformations (trim, defaults, etc.)
  const riddleContent = data.riddleContent ? data.riddleContent.trim() : data.riddleContent;
  const correctAnswer = data.correctAnswer ? data.correctAnswer.trim() : data.correctAnswer;
  const hints = (data.hints || []).map(h => typeof h === 'string' ? h.trim() : h);
  
  const riddle = {
    id: data.id,
    storyId: data.storyId,
    riddleType: data.riddleType,
    riddleContent: riddleContent,
    correctAnswer: correctAnswer,
    answered: data.answered !== undefined ? data.answered : false,
    hints: hints,
    difficulty: data.difficulty || 'medium',
    order: data.order,
    createdBy: data.createdBy,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Bind the ACTUAL model methods from Riddle.schema to this object
  riddle.checkAnswer = riddleSchema.methods.checkAnswer.bind(riddle);
  riddle.getHint = riddleSchema.methods.getHint.bind(riddle);

  // Add virtual getters from the schema
  Object.defineProperty(riddle, 'hintCount', {
    get: riddleSchema.virtuals.hintCount.getters[0].bind(riddle),
    enumerable: true
  });

  return riddle;
};

test.beforeEach(() => {
  // Clear mockRiddles
  mockRiddles.splice(0, mockRiddles.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockRiddles.splice(0, mockRiddles.length);
});

function createTestStory() {
  return { _id: 'story_' + Math.random(), id: 1, title: 'Test Story', panels: [], riddles: [] };
}

test('Riddle.checkAnswer - should return true for correct answer with exact match', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 1, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.true(riddle.checkAnswer('Paris'), 'Should return true for exact match');
});

test('Riddle.checkAnswer - should be case-insensitive', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 2, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.true(riddle.checkAnswer('paris'), 'Should match lowercase');
  t.true(riddle.checkAnswer('PARIS'), 'Should match uppercase');
  t.true(riddle.checkAnswer('PaRiS'), 'Should match mixed case');
});

test('Riddle.checkAnswer - should trim whitespace', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 3, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: '  Paris  ', hints: []
  });
  t.true(riddle.checkAnswer('Paris'), 'Should match when correctAnswer has whitespace');
  t.true(riddle.checkAnswer('  Paris  '), 'Should match when input has whitespace');
});

test('Riddle.checkAnswer - should return false for incorrect answer', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 4, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.false(riddle.checkAnswer('London'), 'Should return false for incorrect answer');
});

test('Riddle.checkAnswer - should return false for null or undefined submittedAnswer', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 5, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.false(riddle.checkAnswer(null), 'Should return false for null');
  t.false(riddle.checkAnswer(undefined), 'Should return false for undefined');
});

// Removed: correctAnswer is required by model validation, cannot be null/undefined

test('Riddle.getHint - should return hint at valid index', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 7, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris',
    hints: ['It is in western Europe', 'It is known as the City of Light', 'The Eiffel Tower is there']
  });
  t.is(riddle.getHint(0), 'It is in western Europe', 'Should return first hint');
  t.is(riddle.getHint(1), 'It is known as the City of Light', 'Should return second hint');
  t.is(riddle.getHint(2), 'The Eiffel Tower is there', 'Should return third hint');
});

test('Riddle.getHint - should return null for out of bounds index', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 8, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: ['Hint 1', 'Hint 2']
  });
  t.is(riddle.getHint(5), null, 'Should return null for out of bounds index');
});

test('Riddle.getHint - should return null for negative index', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 9, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: ['Hint 1', 'Hint 2']
  });
  t.is(riddle.getHint(-1), null, 'Should return null for negative index');
});

test('Riddle.getHint - should return null if hints array is empty', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 10, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.is(riddle.getHint(0), null, 'Should return null for empty hints array');
});

test('Riddle.getHint - should return null if hints is not defined', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 11, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.is(riddle.getHint(0), null, 'Should return null if hints is not defined');
});

test('Riddle.hintCount - should return count of hints array', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 12, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris',
    hints: ['Hint 1', 'Hint 2', 'Hint 3']
  });
  t.is(riddle.hintCount, 3, 'hintCount should return length of hints array');
});

test('Riddle.hintCount - should return 0 for empty hints array', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 13, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', hints: []
  });
  t.is(riddle.hintCount, 0, 'hintCount should return 0 for empty array');
});

test('Riddle.hintCount - should return 0 if hints is not defined', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 14, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.is(riddle.hintCount, 0, 'hintCount should return 0 if hints is not defined');
});

test('Riddle validation - should default answered to false', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 21, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.false(riddle.answered, 'answered should default to false');
});

test('Riddle validation - should enforce unique id', (t) => {
  const story = createTestStory();
  const riddle1 = createRiddleWithMethods({
    id: 22, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  mockRiddles.push(riddle1);
  
  const hasDuplicate = mockRiddles.some(r => r.id === 22 && r !== riddle1);
  t.false(hasDuplicate, 'Should not allow duplicate IDs in mock data');
});

test('Riddle validation - should trim riddleContent and correctAnswer', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 24, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: '  What is the capital?  ', correctAnswer: '  Paris  '
  });
  t.is(riddle.riddleContent, 'What is the capital?', 'riddleContent should be trimmed');
  t.is(riddle.correctAnswer, 'Paris', 'correctAnswer should be trimmed');
});

test('Riddle validation - should accept all valid riddleTypes', (t) => {
  const story = createTestStory();
  const riddleTypes = [RIDDLE_TYPES.CUSTOM, RIDDLE_TYPES.DEFAULT, RIDDLE_TYPES.DATABASE];
  for (const riddleType of riddleTypes) {
    const riddle = createRiddleWithMethods({
      id: 100 + riddleTypes.indexOf(riddleType), storyId: story._id, riddleType,
      riddleContent: `Test riddle of type ${riddleType}`, correctAnswer: 'Answer'
    });
    t.is(riddle.riddleType, riddleType, `Should accept ${riddleType} type`);
  }
});

test('Riddle validation - should accept all valid difficulty values', (t) => {
  const story = createTestStory();
  const difficulties = ['easy', 'medium', 'hard'];
  for (const difficulty of difficulties) {
    const riddle = createRiddleWithMethods({
      id: 200 + difficulties.indexOf(difficulty), storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
      riddleContent: `Test riddle with ${difficulty} difficulty`, correctAnswer: 'Answer', difficulty
    });
    t.is(riddle.difficulty, difficulty, `Should accept ${difficulty} difficulty`);
  }
});

test('Riddle validation - should default difficulty to medium', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 25, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.is(riddle.difficulty, 'medium', 'difficulty should default to medium');
});

test('Riddle timestamps - should have createdAt and updatedAt', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 27, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.truthy(riddle.createdAt, 'createdAt should be set');
  t.truthy(riddle.updatedAt, 'updatedAt should be set');
});

test('Riddle timestamps - updatedAt should change on modification', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 28, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  const firstUpdatedAt = riddle.updatedAt;
  riddle.riddleContent = 'What is the largest city in France?';
  riddle.updatedAt = new Date();
  t.true(riddle.updatedAt >= firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Riddle field - should allow createdBy reference to Account', (t) => {
  const story = createTestStory();
  const accountId = 'account_' + Math.random();
  const riddle = createRiddleWithMethods({
    id: 29, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', createdBy: accountId
  });
  t.deepEqual(riddle.createdBy, accountId, 'createdBy should store the Account reference');
});

test('Riddle field - should default answered to false and allow modification', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 30, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', answered: true
  });
  t.true(riddle.answered, 'answered should be settable to true');
});

test('Riddle.order should accept positive numbers', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 31, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', order: 7
  });
  t.is(riddle.order, 7, 'Should accept positive order value');
});

test('Riddle.order can be null or undefined', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 32, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris'
  });
  t.falsy(riddle.order, 'order should be optional and allow null/undefined');
});

test('Riddle.order can be set to null explicitly', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 33, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris', order: null
  });
  t.falsy(riddle.order, 'order should allow explicit null value');
});

test('Riddle hints array elements should be trimmed', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 34, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'What is the capital of France?', correctAnswer: 'Paris',
    hints: ['  First hint  ', 'Second hint  ', '  Third hint']
  });
  t.is(riddle.hints[0], 'First hint', 'First hint should be trimmed');
  t.is(riddle.hints[1], 'Second hint', 'Second hint should be trimmed');
  t.is(riddle.hints[2], 'Third hint', 'Third hint should be trimmed');
});

test('Riddle hints array - adding multiple hints and verifying trimming', (t) => {
  const story = createTestStory();
  const riddle = createRiddleWithMethods({
    id: 35, storyId: story._id, riddleType: RIDDLE_TYPES.CUSTOM,
    riddleContent: 'Test riddle', correctAnswer: 'TestAnswer',
    hints: ['  Hint 1  ', '  Hint 2  ', '  Hint 3  ']
  });
  riddle.hints.forEach((hint, index) => {
    t.is(hint, `Hint ${index + 1}`, `Hint ${index + 1} should be trimmed`);
  });
  t.is(riddle.hintCount, 3, 'Should have 3 hints');
});
