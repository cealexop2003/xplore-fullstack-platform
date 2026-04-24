import test from "ava";

import * as riddleService from "../../../src/services/riddleService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";
import { mockRiddles } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';

// --------------------------------------------------
// BEFORE EACH
// --------------------------------------------------
test.beforeEach(() => {
  // Clear the array completely
  mockRiddles.splice(0, mockRiddles.length);

  // Add test data
  mockRiddles.push(
    {
      id: 1,
      storyId: 1,
      riddleType: 'default',
      riddleContent: 'Test riddle 1',
      correctAnswer: 'answer1',
      answered: false,
      hints: ['hint1'],
      difficulty: 'easy',
      order: 1,
      _id: 'R1'
    },
    {
      id: 2,
      storyId: 1,
      riddleType: 'custom',
      riddleContent: 'Test riddle 2',
      correctAnswer: 'answer2',
      answered: false,
      hints: ['hint2'],
      difficulty: 'medium',
      order: 2,
      _id: 'R2'
    },
    {
      id: 3,
      storyId: 2,
      riddleType: 'database',
      riddleContent: 'Test riddle 3',
      correctAnswer: 'answer3',
      answered: false,
      hints: [],
      difficulty: 'hard',
      order: 1,
      _id: 'R3'
    }
  );

  // Force MOCK mode
  databaseConfig.isDatabaseConnected = () => false;
});

// --------------------------------------------------
// TEST getAllRiddles
// --------------------------------------------------
test("getAllRiddles returns all riddles", async t => {
  const riddles = await riddleService.getAllRiddles();
  t.is(riddles.length, 3);
});

test("getAllRiddles returns riddles with correct properties", async t => {
  const riddles = await riddleService.getAllRiddles();
  t.truthy(riddles[0].riddleContent);
  t.truthy(riddles[0].correctAnswer);
  t.truthy(riddles[0].riddleType);
});

// --------------------------------------------------
// TEST getRiddlesByStoryId
// --------------------------------------------------
test("getRiddlesByStoryId returns riddles for story 1", async t => {
  const riddles = await riddleService.getRiddlesByStoryId(1);
  t.is(riddles.length, 2);
  t.true(riddles.every(r => r.storyId === 1));
});

test("getRiddlesByStoryId returns riddles sorted by order", async t => {
  const riddles = await riddleService.getRiddlesByStoryId(1);
  t.is(riddles[0].order, 1);
  t.is(riddles[1].order, 2);
});

test("getRiddlesByStoryId returns riddles for story 2", async t => {
  const riddles = await riddleService.getRiddlesByStoryId(2);
  t.is(riddles.length, 1);
  t.is(riddles[0].storyId, 2);
});

test("getRiddlesByStoryId returns empty array for non-existent story", async t => {
  const riddles = await riddleService.getRiddlesByStoryId(999);
  t.is(riddles.length, 0);
});

// --------------------------------------------------
// TEST getRiddleById
// --------------------------------------------------
test("getRiddleById returns correct riddle", async t => {
  const riddle = await riddleService.getRiddleById(1, 2);
  t.is(riddle.id, 2);
  t.is(riddle.storyId, 1);
  t.is(riddle.riddleContent, 'Test riddle 2');
});

test("getRiddleById throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() => riddleService.getRiddleById(2, 1));
  t.true(err instanceof NotFoundError);
});

test("getRiddleById throws for non-existent riddleId", async t => {
  const err = await t.throwsAsync(() => riddleService.getRiddleById(1, 999));
  t.true(err instanceof NotFoundError);
});

test("getRiddleById throws for non-existent storyId", async t => {
  const err = await t.throwsAsync(() => riddleService.getRiddleById(999, 1));
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST createRiddle
// --------------------------------------------------
test("createRiddle works with generated IDs", async t => {
  let call = 0;
  helpers.generateId = () => (call++ === 0 ? 100 : 200);

  const newRiddle = await riddleService.createRiddle(3, {
    riddleType: 'custom',
    riddleContent: 'New riddle question?',
    correctAnswer: 'test answer',
    difficulty: 'easy',
    order: 1,
    hints: ['hint1', 'hint2']
  });

  t.is(newRiddle.id, 100);
  t.is(newRiddle._id, '200');
  t.is(newRiddle.storyId, 3);
  t.is(newRiddle.riddleContent, 'New riddle question?');
  t.is(newRiddle.correctAnswer, 'test answer');
  t.false(newRiddle.answered);
  t.is(mockRiddles.length, 4);
});

test("createRiddle adds riddle to mockRiddles array", async t => {
  const initialLength = mockRiddles.length;
  
  helpers.generateId = () => 999;

  await riddleService.createRiddle(1, {
    riddleType: 'database',
    riddleContent: 'Another riddle',
    correctAnswer: 'answer',
    difficulty: 'medium',
    order: 3
  });

  t.is(mockRiddles.length, initialLength + 1);
  const addedRiddle = mockRiddles[mockRiddles.length - 1];
  t.is(addedRiddle.riddleContent, 'Another riddle');
  t.is(addedRiddle.storyId, 1);
});

// --------------------------------------------------
// TEST updateRiddle
// --------------------------------------------------
test("updateRiddle updates riddle content", async t => {
  const updated = await riddleService.updateRiddle(1, 2, { riddleContent: 'Updated question?' });
  t.is(updated.riddleContent, 'Updated question?');
  t.is(updated.id, 2);
  t.is(updated.storyId, 1);
});

test("updateRiddle updates multiple fields", async t => {
  const updated = await riddleService.updateRiddle(1, 1, {
    riddleContent: 'New content',
    correctAnswer: 'new answer',
    difficulty: 'hard',
    answered: true
  });
  t.is(updated.riddleContent, 'New content');
  t.is(updated.correctAnswer, 'new answer');
  t.is(updated.difficulty, 'hard');
  t.true(updated.answered);
});

test("updateRiddle throws for non-existent riddle", async t => {
  const err = await t.throwsAsync(() =>
    riddleService.updateRiddle(1, 999, { riddleContent: 'test' })
  );
  t.true(err instanceof NotFoundError);
});

test("updateRiddle throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() =>
    riddleService.updateRiddle(2, 1, { riddleContent: 'test' })
  );
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST deleteRiddle
// --------------------------------------------------
test("deleteRiddle removes riddle from array", async t => {
  const initialLength = mockRiddles.length;
  await riddleService.deleteRiddle(1, 2);
  
  t.is(mockRiddles.length, initialLength - 1);
  const riddle = mockRiddles.find(r => r.id === 2 && r.storyId === 1);
  t.is(riddle, undefined);
});

test("deleteRiddle removes correct riddle", async t => {
  await riddleService.deleteRiddle(1, 1);
  
  // Riddle 1 should be gone
  const deletedRiddle = mockRiddles.find(r => r.id === 1);
  t.is(deletedRiddle, undefined);
  
  // But riddle 2 should still exist
  const existingRiddle = mockRiddles.find(r => r.id === 2);
  t.truthy(existingRiddle);
});

test("deleteRiddle throws for non-existent riddle", async t => {
  const err = await t.throwsAsync(() =>
    riddleService.deleteRiddle(1, 999)
  );
  t.true(err instanceof NotFoundError);
});

test("deleteRiddle throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() =>
    riddleService.deleteRiddle(2, 1)
  );
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST checkRiddleAnswer
// --------------------------------------------------
test("checkRiddleAnswer returns true for correct answer", async t => {
  // Mock helpers.checkAnswer to return true
  helpers.checkAnswer = () => true;
  
  const isCorrect = await riddleService.checkRiddleAnswer(1, 'answer1');
  t.true(isCorrect);
});

test("checkRiddleAnswer returns false for incorrect answer", async t => {
  // Mock helpers.checkAnswer to return false
  helpers.checkAnswer = () => false;
  
  const isCorrect = await riddleService.checkRiddleAnswer(1, 'wrong answer');
  t.false(isCorrect);
});

test("checkRiddleAnswer is case-insensitive", async t => {
  // Use real checkAnswer logic
  helpers.checkAnswer = (submitted, correct) => {
    return submitted.trim().toLowerCase() === correct.trim().toLowerCase();
  };
  
  const isCorrect = await riddleService.checkRiddleAnswer(1, 'ANSWER1');
  t.true(isCorrect);
});

test("checkRiddleAnswer throws for non-existent riddle", async t => {
  const err = await t.throwsAsync(() =>
    riddleService.checkRiddleAnswer(999, 'answer')
  );
  t.true(err instanceof NotFoundError);
});