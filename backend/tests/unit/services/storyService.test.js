import test from "ava";

import * as storyService from "../../../src/services/storyService.js";
import databaseConfig from "../../../src/config/database.js";  
import { mockStories } from "../../../src/data/mockData.js";
import helpers from "../../../src/utils/helpers.js";
import { NotFoundError } from "../../../src/middleware/errorHandler.js";

// --------------------------------------------------
// BEFORE EACH
// --------------------------------------------------
test.beforeEach(() => {
  // Clear the array completely
  mockStories.splice(0, mockStories.length);

  // Add test data
  mockStories.push(
    {
      id: 1,
      title: "The Mystery of Mr. X",
      chosen: true,
      description: "desc",
      difficulty: "medium",
      isActive: true,
      panels: [1,2,3],
      riddles: [1,2],
      _id: "AAA"
    },
    {
      id: 2,
      title: "The Oracle",
      chosen: false,
      description: "desc",
      difficulty: "hard",
      isActive: true,
      panels: [4,5],
      riddles: [3],
      _id: "BBB"
    },
    {
      id: 3,
      title: "Inactive story",
      chosen: false,
      description: "desc",
      difficulty: "easy",
      isActive: false,
      panels: [],
      riddles: [],
      _id: "CCC"
    }
  );

  // Force MOCK mode
  databaseConfig.isDatabaseConnected = () => false;
});

// --------------------------------------------------
// TEST getAllStories
// --------------------------------------------------
test("getAllStories returns only active stories", async t => {
  const stories = await storyService.getAllStories();
  t.is(stories.length, 2);
  t.true(stories.every(s => s.isActive));
});

// --------------------------------------------------
// TEST getStoryById
// --------------------------------------------------
test("getStoryById returns correct story", async t => {
  const story = await storyService.getStoryById(1);
  t.is(story.id, 1);
});

test("getStoryById throws for inactive story", async t => {
  const err = await t.throwsAsync(() => storyService.getStoryById(3));
  t.true(err instanceof NotFoundError);
});

test("getStoryById throws for missing ID", async t => {
  const err = await t.throwsAsync(() => storyService.getStoryById(999));
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST createStory
// --------------------------------------------------
test("createStory works with generated IDs", async t => {
  let call = 0;
  helpers.generateId = () => (call++ === 0 ? 10 : 20);

  const newStory = await storyService.createStory({ title: "New" });

  t.is(newStory.id, 10);
  t.is(newStory._id, "20");
  t.is(mockStories.length, 4);
});

test("createStory keeps custom arrays", async t => {
  let call = 0;
  helpers.generateId = () => (call++ === 0 ? 30 : 40);

  const newStory = await storyService.createStory({
    title: "Test",
    panels: [9, 9],
    riddles: [8]
  });

  t.deepEqual(newStory.panels, [9,9]);
  t.deepEqual(newStory.riddles, [8]);
});

// --------------------------------------------------
// TEST updateStory
// --------------------------------------------------
test("updateStory updates fields", async t => {
  const updated = await storyService.updateStory(1, { title: "Updated" });
  t.is(updated.title, "Updated");
});

test("updateStory throws if not found", async t => {
  const err = await t.throwsAsync(() =>
    storyService.updateStory(999, { title: "fake" })
  );
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST deleteStory
// --------------------------------------------------
test("deleteStory sets isActive false", async t => {
  await storyService.deleteStory(1);
  const story = mockStories.find(s => s.id === 1);
  t.false(story.isActive);
});

test("deleteStory throws if missing", async t => {
  const err = await t.throwsAsync(() =>
    storyService.deleteStory(999)
  );
  t.true(err instanceof NotFoundError);
});
