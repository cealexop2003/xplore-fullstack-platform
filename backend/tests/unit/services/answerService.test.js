import test from "ava";

import * as answerService from "../../../src/services/answerService.js";
import riddleService from "../../../src/services/riddleService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";
import { mockAnswers } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';

test.beforeEach(() => {
  // Clear mockAnswers array
  mockAnswers.splice(0, mockAnswers.length);
  
  // Add test data
  mockAnswers.push(
    {
      id: 1,
      _id: "1",
      riddleId: 1,
      solverId: 3,
      answerText: "echo",
      isCorrect: true,
      attemptNumber: 1,
      hintsUsed: 0
    },
    {
      id: 2,
      _id: "2",
      riddleId: 1,
      solverId: 4,
      answerText: "wrong answer",
      isCorrect: false,
      attemptNumber: 2,
      hintsUsed: 1
    },
    {
      id: 3,
      _id: "3",
      riddleId: 2,
      solverId: 3,
      answerText: "footprints",
      isCorrect: true,
      attemptNumber: 1,
      hintsUsed: 0
    }
  );
  
  // Mock helpers.generateId
  helpers.generateId = () => 999;
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

// ===== getAllAnswers =====
test("getAllAnswers returns all answers", async (t) => {
  const answers = await answerService.getAllAnswers();
  
  t.is(answers.length, 3);
  t.is(answers[0].id, 1);
  t.is(answers[1].id, 2);
  t.is(answers[2].id, 3);
});

// ===== getAnswerById =====
test("getAnswerById returns answer by id", async (t) => {
  const answer = await answerService.getAnswerById(1);
  
  t.is(answer.id, 1);
  t.is(answer.riddleId, 1);
  t.is(answer.solverId, 3);
  t.is(answer.answerText, "echo");
  t.is(answer.isCorrect, true);
});

test("getAnswerById throws NotFoundError for non-existent answer", async (t) => {
  const error = await t.throwsAsync(
    async () => await answerService.getAnswerById(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Answer not found");
});

// ===== getAnswersBySolverId =====
test("getAnswersBySolverId returns answers for solver", async (t) => {
  const answers = await answerService.getAnswersBySolverId(3);
  
  t.is(answers.length, 2);
  t.true(answers.every(a => a.solverId === 3));
  t.is(answers[0].id, 1);
  t.is(answers[1].id, 3);
});

test("getAnswersBySolverId returns empty array for solver with no answers", async (t) => {
  const answers = await answerService.getAnswersBySolverId(999);
  
  t.is(answers.length, 0);
});

test("getAnswersBySolverId handles string solverId", async (t) => {
  const answers = await answerService.getAnswersBySolverId("4");
  
  t.is(answers.length, 1);
  t.is(answers[0].id, 2);
});

// ===== getAnswersByRiddleId =====
test("getAnswersByRiddleId returns answers for riddle", async (t) => {
  const answers = await answerService.getAnswersByRiddleId(1);
  
  t.is(answers.length, 2);
  t.true(answers.every(a => a.riddleId === 1));
  t.is(answers[0].id, 1);
  t.is(answers[1].id, 2);
});

test("getAnswersByRiddleId returns empty array for riddle with no answers", async (t) => {
  const answers = await answerService.getAnswersByRiddleId(999);
  
  t.is(answers.length, 0);
});

test("getAnswersByRiddleId handles string riddleId", async (t) => {
  const answers = await answerService.getAnswersByRiddleId("2");
  
  t.is(answers.length, 1);
  t.is(answers[0].id, 3);
});

// ===== createAnswer =====
test("createAnswer creates new answer with correct answer", async (t) => {
  // Mock checkRiddleAnswer to return true (correct answer)
  riddleService.checkRiddleAnswer = async () => true;
  
  const answerData = {
    riddleId: 3,
    solverId: 5,
    answerText: "correct answer",
    attemptNumber: 1,
    hintsUsed: 0
  };
  
  const newAnswer = await answerService.createAnswer(answerData);
  
  t.is(newAnswer.id, 999);
  t.is(newAnswer._id, "999");
  t.is(newAnswer.riddleId, 3);
  t.is(newAnswer.solverId, 5);
  t.is(newAnswer.answerText, "correct answer");
  t.is(newAnswer.isCorrect, true);
  t.is(newAnswer.attemptNumber, 1);
  t.is(newAnswer.hintsUsed, 0);
});

test("createAnswer creates new answer with incorrect answer", async (t) => {
  // Mock checkRiddleAnswer to return false (incorrect answer)
  riddleService.checkRiddleAnswer = async () => false;
  
  const answerData = {
    riddleId: 4,
    solverId: 6,
    answerText: "wrong answer"
  };
  
  const newAnswer = await answerService.createAnswer(answerData);
  
  t.is(newAnswer.isCorrect, false);
  t.is(newAnswer.attemptNumber, 1); // Default value
  t.is(newAnswer.hintsUsed, 0); // Default value
});

test("createAnswer adds answer to mockAnswers array", async (t) => {
  riddleService.checkRiddleAnswer = async () => true;
  
  const initialLength = mockAnswers.length;
  
  await answerService.createAnswer({
    riddleId: 5,
    solverId: 7,
    answerText: "test answer"
  });
  
  t.is(mockAnswers.length, initialLength + 1);
  t.is(mockAnswers[mockAnswers.length - 1].riddleId, 5);
});

test("createAnswer sets default values for attemptNumber and hintsUsed", async (t) => {
  riddleService.checkRiddleAnswer = async () => true;
  
  const answerData = {
    riddleId: 6,
    solverId: 8,
    answerText: "test"
    // No attemptNumber or hintsUsed provided
  };
  
  const newAnswer = await answerService.createAnswer(answerData);
  
  t.is(newAnswer.attemptNumber, 1);
  t.is(newAnswer.hintsUsed, 0);
});

// ===== checkAnswerCorrectness =====
test("checkAnswerCorrectness re-checks answer and updates isCorrect", async (t) => {
  // Mock checkRiddleAnswer to return true
  riddleService.checkRiddleAnswer = async () => true;
  
  const answer = await answerService.checkAnswerCorrectness(2);
  
  t.is(answer.id, 2);
  t.is(answer.isCorrect, true); // Should be updated from false to true
});

test("checkAnswerCorrectness persists changes in mockAnswers", async (t) => {
  riddleService.checkRiddleAnswer = async () => true;
  
  await answerService.checkAnswerCorrectness(2);
  
  const answer = mockAnswers.find(a => a.id === 2);
  t.is(answer.isCorrect, true);
});

test("checkAnswerCorrectness throws NotFoundError for non-existent answer", async (t) => {
  const error = await t.throwsAsync(
    async () => await answerService.checkAnswerCorrectness(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Answer not found");
});

// ===== deleteAnswer =====
test("deleteAnswer deletes answer successfully", async (t) => {
  const initialLength = mockAnswers.length;
  
  await answerService.deleteAnswer(1);
  
  t.is(mockAnswers.length, initialLength - 1);
  const answer = mockAnswers.find(a => a.id === 1);
  t.is(answer, undefined);
});

test("deleteAnswer removes correct answer from array", async (t) => {
  await answerService.deleteAnswer(2);
  
  const answer = mockAnswers.find(a => a.id === 2);
  t.is(answer, undefined);
  
  // Other answers should still exist
  t.truthy(mockAnswers.find(a => a.id === 1));
  t.truthy(mockAnswers.find(a => a.id === 3));
});

test("deleteAnswer throws NotFoundError for non-existent answer", async (t) => {
  const error = await t.throwsAsync(
    async () => await answerService.deleteAnswer(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Answer not found");
});


