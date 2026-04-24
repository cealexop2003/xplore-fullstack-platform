import test from "ava";

import * as hintService from "../../../src/services/hintService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";
import { mockHints } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';

test.beforeEach(() => {
  // Clear mockHints array
  mockHints.splice(0, mockHints.length);
  
  // Add test data
  mockHints.push(
    {
      id: 1,
      _id: "1",
      riddleId: 1,
      hintContent: "First hint for riddle 1",
      order: 1,
      difficulty: "subtle",
      accepted: false,
      usedBy: []
    },
    {
      id: 2,
      _id: "2",
      riddleId: 1,
      hintContent: "Second hint for riddle 1",
      order: 2,
      difficulty: "moderate",
      accepted: true,
      usedBy: [5]
    },
    {
      id: 3,
      _id: "3",
      riddleId: 2,
      hintContent: "First hint for riddle 2",
      order: 1,
      difficulty: "obvious",
      accepted: false,
      usedBy: []
    }
  );
  
  // Mock helpers.generateId
  helpers.generateId = () => 999;
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

// ===== getHintsByRiddleId =====
test("getHintsByRiddleId returns hints for riddle", async (t) => {
  const hints = await hintService.getHintsByRiddleId(1);
  
  t.is(hints.length, 2);
  t.true(hints.every(hint => hint.riddleId === 1));
  t.is(hints[0].id, 1);
  t.is(hints[1].id, 2);
});

test("getHintsByRiddleId returns hints sorted by order", async (t) => {
  const hints = await hintService.getHintsByRiddleId(1);
  
  t.is(hints[0].order, 1);
  t.is(hints[1].order, 2);
  t.true(hints[0].order < hints[1].order);
});

test("getHintsByRiddleId returns empty array for riddle with no hints", async (t) => {
  const hints = await hintService.getHintsByRiddleId(999);
  
  t.is(hints.length, 0);
});

test("getHintsByRiddleId handles string riddleId", async (t) => {
  const hints = await hintService.getHintsByRiddleId("2");
  
  t.is(hints.length, 1);
  t.is(hints[0].id, 3);
});

// ===== getHintById =====
test("getHintById returns hint by id and riddleId", async (t) => {
  const hint = await hintService.getHintById(1, 1);
  
  t.is(hint.id, 1);
  t.is(hint.riddleId, 1);
  t.is(hint.hintContent, "First hint for riddle 1");
  t.is(hint.order, 1);
});

test("getHintById throws NotFoundError for non-existent hint", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.getHintById(1, 999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

test("getHintById throws NotFoundError when riddleId doesn't match", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.getHintById(999, 1),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

// ===== createHint =====
test("createHint creates new hint with correct data", async (t) => {
  const hintData = {
    riddleId: 3,
    hintContent: "New hint content",
    order: 1,
    difficulty: "subtle"
  };
  
  const newHint = await hintService.createHint(hintData);
  
  t.is(newHint.id, 999);
  t.is(newHint._id, "999");
  t.is(newHint.riddleId, 3);
  t.is(newHint.hintContent, "New hint content");
  t.is(newHint.order, 1);
  t.is(newHint.difficulty, "subtle");
  t.is(newHint.accepted, false);
  t.deepEqual(newHint.usedBy, []);
});

test("createHint adds hint to mockHints array", async (t) => {
  const initialLength = mockHints.length;
  
  await hintService.createHint({
    riddleId: 5,
    hintContent: "Another hint",
    order: 2,
    difficulty: "moderate"
  });
  
  t.is(mockHints.length, initialLength + 1);
  t.is(mockHints[mockHints.length - 1].riddleId, 5);
});

test("createHint sets default values for accepted and usedBy", async (t) => {
  const hintData = {
    riddleId: 4,
    hintContent: "Test hint",
    order: 1,
    difficulty: "easy"
  };
  
  const newHint = await hintService.createHint(hintData);
  
  t.is(newHint.accepted, false);
  t.deepEqual(newHint.usedBy, []);
  t.true(Array.isArray(newHint.usedBy));
});

// ===== acceptHint =====
test("acceptHint marks hint as accepted by solver", async (t) => {
  const hint = await hintService.acceptHint(1, 1, 10);
  
  t.is(hint.id, 1);
  t.is(hint.riddleId, 1);
  t.is(hint.accepted, true);
  t.true(hint.usedBy.includes(10));
});

test("acceptHint adds solver to usedBy array", async (t) => {
  const initialUsedBy = mockHints[0].usedBy.length;
  
  await hintService.acceptHint(1, 1, 15);
  
  const hint = mockHints.find(h => h.id === 1);
  t.is(hint.usedBy.length, initialUsedBy + 1);
  t.true(hint.usedBy.includes(15));
});

test("acceptHint does not add duplicate solver to usedBy", async (t) => {
  // Hint 2 already has solver 5 in usedBy
  await hintService.acceptHint(1, 2, 5);
  
  const hint = mockHints.find(h => h.id === 2);
  const count = hint.usedBy.filter(id => id === 5).length;
  t.is(count, 1);
});

test("acceptHint persists changes in mockHints", async (t) => {
  await hintService.acceptHint(1, 1, 20);
  
  const hint = mockHints.find(h => h.id === 1 && h.riddleId === 1);
  t.is(hint.accepted, true);
  t.true(hint.usedBy.includes(20));
});

test("acceptHint throws NotFoundError for non-existent hint", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.acceptHint(1, 999, 10),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

test("acceptHint throws NotFoundError when riddleId doesn't match", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.acceptHint(999, 1, 10),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

// ===== updateHint =====
test("updateHint updates hint successfully", async (t) => {
  const updateData = {
    hintContent: "Updated hint content",
    difficulty: "moderate"
  };
  
  const updatedHint = await hintService.updateHint(1, 1, updateData);
  
  t.is(updatedHint.id, 1);
  t.is(updatedHint.riddleId, 1);
  t.is(updatedHint.hintContent, "Updated hint content");
  t.is(updatedHint.difficulty, "moderate");
});

test("updateHint persists changes in mockHints", async (t) => {
  await hintService.updateHint(1, 2, { hintContent: "Changed content" });
  
  const hint = mockHints.find(h => h.id === 2 && h.riddleId === 1);
  t.is(hint.hintContent, "Changed content");
});

test("updateHint updates only specified fields", async (t) => {
  const originalOrder = mockHints[0].order;
  
  await hintService.updateHint(1, 1, { hintContent: "New content" });
  
  const hint = mockHints.find(h => h.id === 1);
  t.is(hint.hintContent, "New content");
  t.is(hint.order, originalOrder); // Order should remain unchanged
});

test("updateHint throws NotFoundError for non-existent hint", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.updateHint(1, 999, { hintContent: "Test" }),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

test("updateHint throws NotFoundError when riddleId doesn't match", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.updateHint(999, 1, { hintContent: "Test" }),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

// ===== deleteHint =====
test("deleteHint deletes hint successfully", async (t) => {
  const initialLength = mockHints.length;
  
  await hintService.deleteHint(1, 1);
  
  t.is(mockHints.length, initialLength - 1);
  const hint = mockHints.find(h => h.id === 1 && h.riddleId === 1);
  t.is(hint, undefined);
});

test("deleteHint removes correct hint from array", async (t) => {
  await hintService.deleteHint(1, 2);
  
  const hint = mockHints.find(h => h.id === 2 && h.riddleId === 1);
  t.is(hint, undefined);
  
  // Other hints should still exist
  t.truthy(mockHints.find(h => h.id === 1));
  t.truthy(mockHints.find(h => h.id === 3));
});

test("deleteHint throws NotFoundError for non-existent hint", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.deleteHint(1, 999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});

test("deleteHint throws NotFoundError when riddleId doesn't match", async (t) => {
  const error = await t.throwsAsync(
    async () => await hintService.deleteHint(999, 1),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Hint not found");
});
