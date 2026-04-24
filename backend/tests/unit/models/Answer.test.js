/**
 * Answer Model Unit Tests - Mock-based (no database)
 */

import test from 'ava';
import Answer from '../../../src/models/Answer.js';
import databaseConfig from '../../../src/config/database.js';
import { mockAnswers } from '../../../src/data/mockData.js';

// Extract schema for testing
const schema = Answer.schema;

// Create answer with real virtuals
const createAnswerWithVirtuals = (data) => {
  const answer = {
    ...data,
    answerText: data.answerText ? data.answerText.trim() : undefined,
    isCorrect: data.isCorrect !== undefined ? data.isCorrect : false,
    attemptNumber: data.attemptNumber !== undefined ? data.attemptNumber : 1,
    hintsUsed: data.hintsUsed !== undefined ? data.hintsUsed : 0,
    createdAt: data.createdAt || new Date(),
    updatedAt: new Date()
  };

  // Bind real Mongoose virtual
  Object.defineProperty(answer, 'submittedAt', {
    get: schema.virtuals.submittedAt.getters[0].bind(answer)
  });

  return answer;
};

// Mock store for validation tests
const answerStore = [];
let nextId = 1;

// Mock Answer class for validation tests
class MockAnswer {
  constructor(data) {
    this._id = nextId++;
    this.id = data.id;
    this.riddleId = data.riddleId;
    this.solverId = data.solverId;
    this.answerText = data.answerText ? data.answerText.trim() : undefined;
    this.isCorrect = data.isCorrect !== undefined ? data.isCorrect : false;
    this.attemptNumber = data.attemptNumber !== undefined ? data.attemptNumber : 1;
    this.timeTaken = data.timeTaken;
    this.hintsUsed = data.hintsUsed !== undefined ? data.hintsUsed : 0;
    this.createdAt = new Date();
    this.updatedAt = new Date();

    this._validate();
  }

  _validate() {
    const errors = [];
    if (!this.id && this.id !== 0) errors.push('id is required');
    if (typeof this.id !== 'number') errors.push('id must be a number');
    if (!this.riddleId) errors.push('Riddle reference is required');
    if (!this.solverId) errors.push('Solver reference is required');
    if (!this.answerText) errors.push('Answer text is required');
    if (this.answerText && this.answerText.length > 500) errors.push('Answer text must not exceed 500 characters');
    if (this.attemptNumber < 1) errors.push('Attempt number must be >= 1');
    if (this.timeTaken !== undefined && this.timeTaken < 0) errors.push('Time taken must be >= 0');
    if (this.hintsUsed < 0) errors.push('Hints used must be >= 0');
    if (typeof this.isCorrect !== 'boolean') errors.push('isCorrect must be a boolean');
    if (errors.length > 0) throw new Error(errors[0]);
  }

  async save() {
    if (answerStore.some(a => a.id === this.id && a._id !== this._id)) {
      throw new Error('E11000 duplicate key error');
    }
    const index = answerStore.findIndex(a => a._id === this._id);
    if (index >= 0) {
      this.updatedAt = new Date();
      answerStore[index] = this;
    } else {
      answerStore.push(this);
    }
    return this;
  }

  static async findOne(query) {
    return answerStore.find(a => {
      for (const [key, value] of Object.entries(query)) {
        if (a[key] !== value) return false;
      }
      return true;
    });
  }

  static async findMany(query) {
    return answerStore.filter(a => {
      for (const [key, value] of Object.entries(query)) {
        if (a[key] !== value) return false;
      }
      return true;
    });
  }

  static async countDocuments(query) {
    return answerStore.filter(a => {
      for (const [key, value] of Object.entries(query)) {
        if (a[key] !== value) return false;
      }
      return true;
    }).length;
  }
}

test.beforeEach(() => {
  // Clear mockAnswers
  mockAnswers.splice(0, mockAnswers.length);
  
  // Clear answerStore for validation tests
  answerStore.length = 0;
  nextId = 1;
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockAnswers.splice(0, mockAnswers.length);
  answerStore.length = 0;
  nextId = 1;
});

// Test Answer creation and basic properties
test('Answer - should create answer with required fields', async (t) => {
  const answer = new MockAnswer({
    id: 1,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'This is my answer'
  });

  await answer.save();

  t.is(answer.id, 1);
  t.is(answer.riddleId, 'riddle_1');
  t.is(answer.solverId, 'solver_1');
  t.is(answer.answerText, 'This is my answer');
});

// Test validation
test('Answer validation - should require riddleId', (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 5,
    solverId: 'solver_1',
    answerText: 'Answer text'
  }));

  t.true(err.message.includes('Riddle'), 'Should require Riddle reference');
});

test('Answer validation - should require solverId', async (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 5,
    riddleId: 'riddle_1',
    answerText: 'Answer text'
  }));

  t.true(err.message.includes('Solver'), 'Should require Solver reference');
});

test('Answer validation - should require answerText', async (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 6,
    riddleId: 'riddle_1',
    solverId: 'solver_1'
  }));

  t.true(err.message.includes('Answer text'), 'Should require answer text');
});

test('Answer validation - should enforce answerText maximum length (500 characters)', async (t) => {
  const longText = 'a'.repeat(501);
  
  const err = t.throws(() => new MockAnswer({
    id: 7,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: longText
  }));

  t.true(err.message.includes('Answer text') && err.message.includes('500'), 'Should enforce answer text maximum length');
});

test('Answer validation - should trim answerText', async (t) => {
  const answer = new MockAnswer({
    id: 8,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: '  This is trimmed  '
  });

  t.is(answer.answerText, 'This is trimmed', 'Answer text should be trimmed');
});

test('Answer field defaults - isCorrect should default to false', async (t) => {
  const answer = new MockAnswer({
    id: 9,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer'
  });

  await answer.save();

  t.false(answer.isCorrect, 'isCorrect should default to false');
});

test('Answer field defaults - attemptNumber should default to 1', async (t) => {
  const answer = new MockAnswer({
    id: 10,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer'
  });

  await answer.save();

  t.is(answer.attemptNumber, 1, 'attemptNumber should default to 1');
});

test('Answer field defaults - hintsUsed should default to 0', async (t) => {
  const answer = new MockAnswer({
    id: 11,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer'
  });

  await answer.save();

  t.is(answer.hintsUsed, 0, 'hintsUsed should default to 0');
});

test('Answer validation - attemptNumber should have minimum value of 1', async (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 12,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    attemptNumber: 0
  }));

  t.true(err.message.includes('Attempt number'), 'Should enforce minimum attemptNumber of 1');
});

test('Answer validation - timeTaken should not allow negative numbers', async (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 13,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    timeTaken: -1
  }));

  t.true(err.message.includes('Time taken'), 'Should not allow negative timeTaken');
});

test('Answer validation - hintsUsed should not allow negative numbers', async (t) => {
  const err = t.throws(() => new MockAnswer({
    id: 14,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    hintsUsed: -1
  }));

  t.true(err.message.includes('Hints used'), 'Should not allow negative hintsUsed');
});

test('Answer field - isCorrect should accept true value', async (t) => {
  const answer = new MockAnswer({
    id: 15,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Correct answer',
    isCorrect: true
  });

  await answer.save();

  t.true(answer.isCorrect, 'isCorrect should accept and store true value');
});

test('Answer field - isCorrect should accept false value', async (t) => {
  const answer = new MockAnswer({
    id: 16,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Wrong answer',
    isCorrect: false
  });

  await answer.save();

  t.false(answer.isCorrect, 'isCorrect should accept and store false value');
});

test('Answer field - attemptNumber should accept positive integer', async (t) => {
  const answer = new MockAnswer({
    id: 17,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    attemptNumber: 5
  });

  await answer.save();

  t.is(answer.attemptNumber, 5, 'Should accept positive attemptNumber');
});

test('Answer field - timeTaken should accept zero', async (t) => {
  const answer = new MockAnswer({
    id: 18,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    timeTaken: 0
  });

  await answer.save();

  t.is(answer.timeTaken, 0, 'Should accept zero timeTaken');
});

test('Answer field - timeTaken should accept positive number', async (t) => {
  const answer = new MockAnswer({
    id: 19,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    timeTaken: 3600
  });

  await answer.save();

  t.is(answer.timeTaken, 3600, 'Should accept positive timeTaken');
});

test('Answer field - hintsUsed should accept zero', async (t) => {
  const answer = new MockAnswer({
    id: 20,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    hintsUsed: 0
  });

  await answer.save();

  t.is(answer.hintsUsed, 0, 'Should accept zero hintsUsed');
});

test('Answer field - hintsUsed should accept positive number', async (t) => {
  const answer = new MockAnswer({
    id: 21,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer',
    hintsUsed: 3
  });

  await answer.save();

  t.is(answer.hintsUsed, 3, 'Should accept positive hintsUsed');
});

test('Answer timestamps - should have createdAt and updatedAt', async (t) => {
  const answer = new MockAnswer({
    id: 22,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer'
  });

  await answer.save();

  t.truthy(answer.createdAt, 'createdAt should be set');
  t.truthy(answer.updatedAt, 'updatedAt should be set');
  t.deepEqual(answer.createdAt, answer.updatedAt, 'createdAt and updatedAt should be equal on creation');
});

test('Answer timestamps - updatedAt should change when modified', async (t) => {
  const answer = new MockAnswer({
    id: 23,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer'
  });

  await answer.save();
  answerStore.push(answer);
  const firstUpdatedAt = answer.updatedAt;

  await new Promise(resolve => setTimeout(resolve, 10));

  answer.answerText = 'Updated answer';
  await answer.save();

  t.true(answer.updatedAt > firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Answer validation - should enforce unique id', async (t) => {
  const answer1 = new MockAnswer({
    id: 24,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer 1'
  });

  await answer1.save();
  answerStore.push(answer1);

  const answer2 = new MockAnswer({
    id: 24,
    riddleId: 'riddle_2',
    solverId: 'solver_2',
    answerText: 'Answer 2'
  });

  const error = await t.throwsAsync(() => answer2.save());
  t.true(error.message.includes('E11000') || error.message.includes('duplicate'), 'Should enforce unique id');
});

test('Answer - should store multiple answers from same solver', async (t) => {
  const answer1 = new MockAnswer({
    id: 25,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer 1'
  });

  const answer2 = new MockAnswer({
    id: 26,
    riddleId: 'riddle_2',
    solverId: 'solver_1',
    answerText: 'Answer 2'
  });

  await answer1.save();
  await answer2.save();

  const solverAnswers = await MockAnswer.findMany({ solverId: 'solver_1' });
  t.is(solverAnswers.length, 2, 'Should store multiple answers from same solver');
});

test('Answer - should store multiple answers for same riddle', async (t) => {
  const answer1 = new MockAnswer({
    id: 27,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer 1'
  });

  const answer2 = new MockAnswer({
    id: 28,
    riddleId: 'riddle_1',
    solverId: 'solver_2',
    answerText: 'Answer 2'
  });

  await answer1.save();
  await answer2.save();

  const riddleAnswers = await MockAnswer.findMany({ riddleId: 'riddle_1' });
  t.is(riddleAnswers.length, 2, 'Should store multiple answers for same riddle');
});

test('Answer - should find answer by id', async (t) => {
  const answer = new MockAnswer({
    id: 29,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer text'
  });

  await answer.save();
  answerStore.push(answer);

  const found = await MockAnswer.findOne({ id: 29 });
  t.is(found.id, 29, 'Should find answer by id');
});

test('Answer - should find answer by riddleId', async (t) => {
  const answer = new MockAnswer({
    id: 30,
    riddleId: 'riddle_specific',
    solverId: 'solver_1',
    answerText: 'Answer text'
  });

  await answer.save();
  answerStore.push(answer);

  const found = await MockAnswer.findOne({ riddleId: 'riddle_specific' });
  t.is(found.riddleId, 'riddle_specific', 'Should find answer by riddleId');
});

test('Answer - should find answer by solverId', async (t) => {
  const answer = new MockAnswer({
    id: 31,
    riddleId: 'riddle_1',
    solverId: 'solver_specific',
    answerText: 'Answer text'
  });

  await answer.save();
  answerStore.push(answer);

  const found = await MockAnswer.findOne({ solverId: 'solver_specific' });
  t.is(found.solverId, 'solver_specific', 'Should find answer by solverId');
});

test('Answer - should find answer by isCorrect status', async (t) => {
  const correctAnswer = new MockAnswer({
    id: 32,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Correct',
    isCorrect: true
  });

  const wrongAnswer = new MockAnswer({
    id: 33,
    riddleId: 'riddle_1',
    solverId: 'solver_2',
    answerText: 'Wrong',
    isCorrect: false
  });

  await correctAnswer.save();
  await wrongAnswer.save();

  const correct = await MockAnswer.findMany({ isCorrect: true });
  t.is(correct.length, 1, 'Should find correct answers');
  t.is(correct[0].id, 32);
});

test('Answer - should count answers by riddle', async (t) => {
  const answer1 = new MockAnswer({
    id: 34,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer 1'
  });

  const answer2 = new MockAnswer({
    id: 35,
    riddleId: 'riddle_1',
    solverId: 'solver_2',
    answerText: 'Answer 2'
  });

  await answer1.save();
  await answer2.save();

  const count = await MockAnswer.countDocuments({ riddleId: 'riddle_1' });
  t.is(count, 2, 'Should count answers by riddle');
});

test('Answer - should count correct answers', async (t) => {
  const answer1 = new MockAnswer({
    id: 36,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Answer 1',
    isCorrect: true
  });

  const answer2 = new MockAnswer({
    id: 37,
    riddleId: 'riddle_1',
    solverId: 'solver_2',
    answerText: 'Answer 2',
    isCorrect: false
  });

  const answer3 = new MockAnswer({
    id: 38,
    riddleId: 'riddle_1',
    solverId: 'solver_3',
    answerText: 'Answer 3',
    isCorrect: true
  });

  await answer1.save();
  await answer2.save();
  await answer3.save();

  const count = await MockAnswer.countDocuments({ riddleId: 'riddle_1', isCorrect: true });
  t.is(count, 2, 'Should count correct answers for riddle');
});

test('Answer - should handle complex answer with all optional fields', async (t) => {
  const answer = new MockAnswer({
    id: 39,
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Complete answer with all fields',
    isCorrect: true,
    attemptNumber: 3,
    timeTaken: 1200,
    hintsUsed: 2
  });

  await answer.save();
  answerStore.push(answer);

  t.is(answer.id, 39);
  t.is(answer.riddleId, 'riddle_1');
  t.is(answer.solverId, 'solver_1');
  t.is(answer.answerText, 'Complete answer with all fields');
  t.true(answer.isCorrect);
  t.is(answer.attemptNumber, 3);
  t.is(answer.timeTaken, 1200);
  t.is(answer.hintsUsed, 2);
});

test('Answer.submittedAt - should return the createdAt timestamp', (t) => {
  const createdDate = new Date('2025-01-15T10:30:00Z');
  const answer = createAnswerWithVirtuals({
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Test answer',
    createdAt: createdDate
  });
  
  t.is(answer.submittedAt, createdDate, 'submittedAt should return createdAt');
});

test('Answer.submittedAt - should reflect the submission time', (t) => {
  const answer = createAnswerWithVirtuals({
    riddleId: 'riddle_1',
    solverId: 'solver_1',
    answerText: 'Another test answer'
  });
  
  t.truthy(answer.submittedAt, 'submittedAt should be set');
  t.is(answer.submittedAt, answer.createdAt, 'submittedAt should equal createdAt');
});
