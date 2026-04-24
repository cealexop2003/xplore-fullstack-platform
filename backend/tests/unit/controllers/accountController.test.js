/**
 * Account Controller Unit Tests
 * Tests controller functions with mocked services
 */

import test from "ava";
import * as accountController from "../../../src/controllers/accountController.js";
import accountService from "../../../src/services/accountService.js";
import storyService from "../../../src/services/storyService.js";
import answerService from "../../../src/services/answerService.js";
import riddleService from "../../../src/services/riddleService.js";
import panelService from "../../../src/services/panelService.js";
import hintService from "../../../src/services/hintService.js";
import invitationService from "../../../src/services/invitationService.js";

// Store original functions to restore after each test
const originalFunctions = {
  accountService: { ...accountService },
  storyService: { ...storyService },
  answerService: { ...answerService },
  riddleService: { ...riddleService },
  panelService: { ...panelService },
  hintService: { ...hintService },
  invitationService: { ...invitationService }
};

test.afterEach(() => {
  // Restore original functions after each test
  Object.assign(accountService, originalFunctions.accountService);
  Object.assign(storyService, originalFunctions.storyService);
  Object.assign(answerService, originalFunctions.answerService);
  Object.assign(riddleService, originalFunctions.riddleService);
  Object.assign(panelService, originalFunctions.panelService);
  Object.assign(hintService, originalFunctions.hintService);
  Object.assign(invitationService, originalFunctions.invitationService);
});

// Mock response helper
const createMockResponse = () => {
  const res = {
    statusCode: null,
    jsonData: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonData = data;
      return this;
    }
  };
  return res;
};

// Mock next helper
const createMockNext = () => {
  const errors = [];
  const nextFn = (err) => {
    if (err) errors.push(err);
  };
  nextFn.errors = errors;
  return nextFn;
};

// ============================================================================
// FR10: Update Account Role
// ============================================================================

test("updateAccountRole - should update user role successfully and return 200", async (t) => {
  const mockAccount = { id: 1, role: "gamemaster", name: "Test User" };
  
  accountService.updateAccountRole = async (id, role) => mockAccount;
  
  const req = { params: { id: "1" }, body: { role: "gamemaster" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.updateAccountRole(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.message, "User role updated successfully");
  t.is(res.jsonData.data.role, "gamemaster");
  t.is(next.errors.length, 0);
});

test("updateAccountRole - should handle errors and call next with error", async (t) => {
  const error = new Error("Account not found");
  
  accountService.updateAccountRole = async () => {
    throw error;
  };
  
  const req = { params: { id: "999" }, body: { role: "gamemaster" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.updateAccountRole(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR11: Get All Stories
// ============================================================================

test("getAllStories - should return all stories with 200 status", async (t) => {
  const mockStories = [
    { id: 1, title: "Story 1" },
    { id: 2, title: "Story 2" }
  ];
  
  accountService.getAccountById = async () => ({ id: 1 });
  storyService.getAllStories = async () => mockStories;
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllStories(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.data.length, 2);
  t.is(next.errors.length, 0);
});

test("getAllStories - should call next with error if account not found", async (t) => {
  const error = new Error("Account not found");
  
  accountService.getAccountById = async () => {
    throw error;
  };
  
  const req = { params: { id: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllStories(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR11: Get Story by ID
// ============================================================================

test("getStoryById - should return specific story with 200 status", async (t) => {
  const mockStory = { id: 1, title: "Test Story", author: "Author" };
  
  storyService.getStoryById = async () => mockStory;
  
  const req = { params: { storyId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getStoryById(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.data.title, "Test Story");
  t.is(next.errors.length, 0);
});

test("getStoryById - should handle story not found error", async (t) => {
  const error = new Error("Story not found");
  
  storyService.getStoryById = async () => {
    throw error;
  };
  
  const req = { params: { storyId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getStoryById(req, res, next);
  
  t.is(next.errors.length, 1);
});

// ============================================================================
// FR12: Submit Answer
// ============================================================================

test("submitAnswer - should submit correct answer and return 201 status", async (t) => {
  const mockAnswer = {
    riddleId: 1,
    solverId: 3,
    answerText: "4",
    isCorrect: true,
    attemptNumber: 1,
    hintsUsed: 0
  };
  
  answerService.createAnswer = async () => mockAnswer;
  
  const req = {
    params: { id: "3", storyId: "1", riddleId: "1" },
    body: { answer: { answerText: "4", attemptNumber: 1, hintsUsed: 0 } }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.submitAnswer(req, res, next);
  
  t.is(res.statusCode, 201);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.message, "Congratulations! Your answer is correct!");
  t.is(res.jsonData.data.isCorrect, true);
});

test("submitAnswer - should submit incorrect answer and return appropriate message", async (t) => {
  const mockAnswer = {
    riddleId: 1,
    solverId: 3,
    answerText: "wrong",
    isCorrect: false,
    attemptNumber: 1
  };
  
  answerService.createAnswer = async () => mockAnswer;
  
  const req = {
    params: { id: "3", storyId: "1", riddleId: "1" },
    body: { answer: { answerText: "wrong", attemptNumber: 1 } }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.submitAnswer(req, res, next);
  
  t.is(res.statusCode, 201);
  t.is(res.jsonData.message, "Sorry, your answer is incorrect. Try again!");
  t.is(res.jsonData.data.isCorrect, false);
});

test("submitAnswer - should handle service errors", async (t) => {
  const error = new Error("Riddle not found");
  
  answerService.createAnswer = async () => {
    throw error;
  };
  
  const req = {
    params: { id: "3", storyId: "1", riddleId: "999" },
    body: { answer: { answerText: "test" } }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.submitAnswer(req, res, next);
  
  t.is(next.errors.length, 1);
});

// ============================================================================
// FR13 & FR27: Get Panel by ID
// ============================================================================

test("getPanelById - should return specific panel with 200 status", async (t) => {
  const mockPanel = { id: 1, storyId: 1, content: "Panel content" };
  
  panelService.getPanelById = async () => mockPanel;
  
  const req = { params: { storyId: "1", panelId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getPanelById(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.data.content, "Panel content");
});

test("getPanelById - should handle panel not found error", async (t) => {
  const error = new Error("Panel not found");
  
  panelService.getPanelById = async () => {
    throw error;
  };
  
  const req = { params: { storyId: "1", panelId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getPanelById(req, res, next);
  
  t.is(next.errors.length, 1);
});

// ============================================================================
// FR14: Check Answer Correctness
// ============================================================================

test("checkAnswerCorrectness - should check correct answer and return 200", async (t) => {
  const mockAnswer = { id: 1, isCorrect: true, answerText: "correct" };
  
  answerService.checkAnswerCorrectness = async () => mockAnswer;
  
  const req = { params: { answerId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.checkAnswerCorrectness(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.isCorrect, true);
  t.is(res.jsonData.message, "Congratulations! Your answer is correct!");
});

test("checkAnswerCorrectness - should check incorrect answer", async (t) => {
  const mockAnswer = { id: 1, isCorrect: false };
  
  answerService.checkAnswerCorrectness = async () => mockAnswer;
  
  const req = { params: { answerId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.checkAnswerCorrectness(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.message, "Sorry, your answer is incorrect. Try again!");
});

// ============================================================================
// FR17: Get Hint
// ============================================================================

test("getHint - should return hint and mark it as accepted", async (t) => {
  const mockHint = { id: 1, hintText: "This is a hint" };
  
  hintService.getHintById = async () => mockHint;
  hintService.acceptHint = async () => {};
  
  const req = { params: { id: "3", riddleId: "1", hintId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getHint(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.data.hintText, "This is a hint");
});

test("getHint - should handle hint not found error", async (t) => {
  const error = new Error("Hint not found");
  
  hintService.getHintById = async () => {
    throw error;
  };
  
  const req = { params: { id: "3", riddleId: "1", hintId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getHint(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR21: Create Invitation
// ============================================================================

test("createInvitation - should create invitation and return 201", async (t) => {
  const mockInvitation = {
    id: 1,
    fromGamemaster: 1,
    toSolver: 3,
    storyId: 1,
    status: "PENDING"
  };
  
  invitationService.createInvitation = async () => mockInvitation;
  
  const req = {
    params: { id: "1" },
    body: {
      Invitation: {
        to: 3,
        storyId: 1,
        message: "Join me!",
        status: "PENDING"
      }
    }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.createInvitation(req, res, next);
  
  t.is(res.statusCode, 201);
  t.is(res.jsonData.success, true);
  t.is(res.jsonData.message, "Invitation sent successfully");
});

test("createInvitation - should handle invitation creation errors", async (t) => {
  const error = new Error("User not found");
  
  invitationService.createInvitation = async () => {
    throw error;
  };
  
  const req = {
    params: { id: "1" },
    body: { Invitation: { to: 999, storyId: 1 } }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.createInvitation(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR22: Create Custom Riddle
// ============================================================================

test("createCustomRiddle - should create custom riddle and return 201", async (t) => {
  const mockRiddle = {
    id: 1,
    storyId: 1,
    riddleType: "custom",
    riddleContent: "What is 2+2?"
  };
  
  riddleService.createRiddle = async () => mockRiddle;
  
  const req = {
    params: { id: "1", storyId: "1" },
    body: {
      riddle: {
        riddle_type: "custom",
        riddle_content: "What is 2+2?",
        correct_answer: "4"
      }
    }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.createCustomRiddle(req, res, next);
  
  t.is(res.statusCode, 201);
  t.is(res.jsonData.success, true);
});

test("createCustomRiddle - should handle riddle creation errors", async (t) => {
  const error = new Error("Invalid riddle data");
  
  riddleService.createRiddle = async () => {
    throw error;
  };
  
  const req = {
    params: { id: "1", storyId: "1" },
    body: { riddle: { riddle_type: "custom" } }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.createCustomRiddle(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR23: Get Answers
// ============================================================================

test("getAnswerById - should return specific answer with 200 status", async (t) => {
  const mockAnswer = { id: 1, answerText: "test", isCorrect: true };
  
  answerService.getAnswerById = async () => mockAnswer;
  
  const req = { params: { answerId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAnswerById(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.answerText, "test");
});

test("getAnswerById - should handle answer not found error", async (t) => {
  const error = new Error("Answer not found");
  
  answerService.getAnswerById = async () => {
    throw error;
  };
  
  const req = { params: { answerId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAnswerById(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

test("getAllAnswers - should return all answers with 200 status", async (t) => {
  const mockAnswers = [
    { id: 1, answerText: "answer1" },
    { id: 2, answerText: "answer2" }
  ];
  
  answerService.getAllAnswers = async () => mockAnswers;
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllAnswers(res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.length, 2);
});

test("getAllAnswers - should handle errors when fetching answers", async (t) => {
  const error = new Error("Database error");
  
  answerService.getAllAnswers = async () => {
    throw error;
  };
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllAnswers(res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR24: Get Riddles
// ============================================================================

test("getAllRiddles - should return all riddles with 200 status", async (t) => {
  const mockRiddles = [{ id: 1 }, { id: 2 }];
  
  riddleService.getAllRiddles = async () => mockRiddles;
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllRiddles(res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.length, 2);
});

test("getAllRiddles - should handle errors when fetching riddles", async (t) => {
  const error = new Error("Database error");
  
  riddleService.getAllRiddles = async () => {
    throw error;
  };
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllRiddles(res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

test("getStoryRiddles - should return riddles for specific story", async (t) => {
  const mockRiddles = [{ id: 1, storyId: 1 }];
  
  riddleService.getRiddlesByStoryId = async () => mockRiddles;
  
  const req = { params: { storyId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getStoryRiddles(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.length, 1);
});

test("getStoryRiddles - should handle errors when fetching story riddles", async (t) => {
  const error = new Error("Story not found");
  
  riddleService.getRiddlesByStoryId = async () => {
    throw error;
  };
  
  const req = { params: { storyId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getStoryRiddles(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR27: Get All Panels
// ============================================================================

test("getAllPanels - should return all panels for story with 200 status", async (t) => {
  const mockPanels = [{ id: 1 }, { id: 2 }];
  
  panelService.getPanelsByStoryId = async () => mockPanels;
  
  const req = { params: { storyId: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllPanels(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.length, 2);
});

test("getAllPanels - should handle errors when fetching panels", async (t) => {
  const error = new Error("Story not found");
  
  panelService.getPanelsByStoryId = async () => {
    throw error;
  };
  
  const req = { params: { storyId: "999" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllPanels(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR29: Respond to Invitation
// ============================================================================

test("respondToInvitation - should accept invitation and return 200", async (t) => {
  const mockInvitation = { id: 1, status: "ACCEPTED" };
  
  invitationService.updateInvitationStatus = async () => mockInvitation;
  
  const req = {
    params: { invitationId: "1" },
    body: { status: "ACCEPTED" }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.respondToInvitation(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.status, "ACCEPTED");
});

test("respondToInvitation - should handle invitation update errors", async (t) => {
  const error = new Error("Invitation not found");
  
  invitationService.updateInvitationStatus = async () => {
    throw error;
  };
  
  const req = {
    params: { invitationId: "999" },
    body: { status: "ACCEPTED" }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.respondToInvitation(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// FR30: Update Riddle
// ============================================================================

test("updateRiddle - should update riddle and return 200", async (t) => {
  const mockRiddle = { id: 1, riddleContent: "Updated" };
  
  riddleService.updateRiddle = async () => mockRiddle;
  
  const req = {
    params: { storyId: "1", riddleId: "1" },
    body: { riddleContent: "Updated" }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.updateRiddle(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.success, true);
});

test("updateRiddle - should handle riddle update errors", async (t) => {
  const error = new Error("Riddle not found");
  
  riddleService.updateRiddle = async () => {
    throw error;
  };
  
  const req = {
    params: { storyId: "1", riddleId: "999" },
    body: { riddleContent: "Updated" }
  };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.updateRiddle(req, res, next);
  
  t.is(next.errors.length, 1);
  t.is(next.errors[0], error);
});

// ============================================================================
// Additional: Delete Account
// ============================================================================

test("deleteAccount - should delete account and return 200", async (t) => {
  accountService.deleteAccount = async () => {};
  
  const req = { params: { id: "5" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.deleteAccount(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data, null);
});

// ============================================================================
// Additional: Get All Invitations
// ============================================================================

test("getAllInvitations - should return all invitations for user", async (t) => {
  const mockInvitations = [{ id: 1 }, { id: 2 }];
  
  accountService.getAccountById = async () => ({ id: 1 });
  invitationService.getInvitationsByAccountId = async () => mockInvitations;
  
  const req = { params: { id: "1" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.getAllInvitations(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.length, 2);
});

// ============================================================================
// Additional: Search Account by Username
// ============================================================================

test("searchAccountByUsername - should find account by username and return 200", async (t) => {
  const mockAccount = { id: 1, username: "testuser" };
  
  accountService.getAccountByUsername = async () => mockAccount;
  
  const req = { query: { username: "testuser" } };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.searchAccountByUsername(req, res, next);
  
  t.is(res.statusCode, 200);
  t.is(res.jsonData.data.username, "testuser");
});

test("searchAccountByUsername - should return 400 if username is missing", async (t) => {
  const req = { query: {} };
  const res = createMockResponse();
  const next = createMockNext();
  
  await accountController.searchAccountByUsername(req, res, next);
  
  t.is(res.statusCode, 400);
});
