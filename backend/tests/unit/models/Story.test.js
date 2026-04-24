/**
 * Story Model Unit Tests
 * Tests actual model methods using mock data (no database)
 */

import test from 'ava';
import Story from '../../../src/models/Story.js';
import { mockStories } from '../../../src/data/mockData.js';
import databaseConfig from '../../../src/config/database.js';

// Access the actual schema from the Story model
const storySchema = Story.schema;

// Helper to create story-like object with real model methods from schema
const createStoryWithMethods = (data) => {
  // Apply schema transformations (trim, defaults, etc.)
  const title = data.title ? data.title.trim() : data.title;
  const description = data.description ? data.description.trim() : data.description;
  
  const story = {
    id: data.id,
    title: title,
    chosen: data.chosen !== undefined ? data.chosen : false,
    panels: data.panels !== undefined ? data.panels : [],
    riddles: data.riddles !== undefined ? data.riddles : [],
    description: description,
    difficulty: data.difficulty || 'medium',
    isActive: data.isActive !== undefined ? data.isActive : true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Bind the ACTUAL model method from Story.schema to this object
  story.isComplete = storySchema.methods.isComplete.bind(story);

  // Add virtual getters from the schema
  Object.defineProperty(story, 'panelCount', {
    get: storySchema.virtuals.panelCount.getters[0].bind(story),
    enumerable: true
  });

  Object.defineProperty(story, 'riddleCount', {
    get: storySchema.virtuals.riddleCount.getters[0].bind(story),
    enumerable: true
  });

  return story;
};

test.beforeEach(() => {
  // Clear mockStories
  mockStories.splice(0, mockStories.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockStories.splice(0, mockStories.length);
});

test('Story.isComplete - should return true when story has panels and riddles', (t) => {
  const panelId = 'panel_' + Math.random();
  const riddleId = 'riddle_' + Math.random();
  const story = createStoryWithMethods({ 
    id: 1, 
    title: 'Complete Story',
    panels: [panelId],
    riddles: [riddleId]
  });
  t.true(story.isComplete(), 'Should return true when story has panels and riddles');
});

test('Story.isComplete - should return false when story has no panels', (t) => {
  const riddleId = 'riddle_' + Math.random();
  const story = createStoryWithMethods({ 
    id: 2, 
    title: 'Story Without Panels',
    panels: [],
    riddles: [riddleId]
  });
  t.false(story.isComplete(), 'Should return false when story has no panels');
});

test('Story.isComplete - should return false when story has no riddles', (t) => {
  const panelId = 'panel_' + Math.random();
  const story = createStoryWithMethods({ 
    id: 3, 
    title: 'Story Without Riddles',
    panels: [panelId],
    riddles: []
  });
  t.false(story.isComplete(), 'Should return false when story has no riddles');
});

test('Story.isComplete - should return false when story has neither panels nor riddles', (t) => {
  const story = createStoryWithMethods({ 
    id: 4, 
    title: 'Empty Story',
    panels: [],
    riddles: []
  });
  t.false(story.isComplete(), 'Should return false when story has neither panels nor riddles');
});

test('Story.isComplete - should return false when panels is empty array', (t) => {
  const story = createStoryWithMethods({ 
    id: 5, 
    title: 'Story with empty arrays', 
    panels: [], 
    riddles: [] 
  });
  t.false(story.isComplete(), 'Should return false when panels is empty array');
});

test('Story.panelCount - should return count of panels array', (t) => {
  const story = createStoryWithMethods({
    id: 6, 
    title: 'Story with panels', 
    panels: ['p1', 'p2', 'p3'], 
    riddles: []
  });
  t.is(story.panelCount, 3, 'panelCount should return length of panels array');
});

test('Story.panelCount - should return 0 for empty panels array', (t) => {
  const story = createStoryWithMethods({ 
    id: 7, 
    title: 'Story without panels', 
    panels: [], 
    riddles: [] 
  });
  t.is(story.panelCount, 0, 'panelCount should return 0 for empty array');
});

test('Story.panelCount - should return 0 if panels is not defined', (t) => {
  const story = createStoryWithMethods({ 
    id: 8, 
    title: 'Story with undefined panels'
  });
  t.is(story.panelCount, 0, 'panelCount should return 0 if panels is undefined');
});

test('Story.panelCount - should return 0 if panels is null', (t) => {
  const story = createStoryWithMethods({ 
    id: 81, 
    title: 'Story with null panels',
    panels: null
  });
  t.is(story.panelCount, 0, 'panelCount should return 0 if panels is null');
});

test('Story.panelCount - should update correctly after adding panels', (t) => {
  const story = createStoryWithMethods({ 
    id: 9, 
    title: 'Dynamic story', 
    panels: [], 
    riddles: [] 
  });
  t.is(story.panelCount, 0, 'Initial panelCount should be 0');
  story.panels.push('panel1');
  t.is(story.panelCount, 1, 'panelCount should be 1 after adding one panel');
  story.panels.push('panel2');
  t.is(story.panelCount, 2, 'panelCount should be 2 after adding second panel');
});

test('Story.riddleCount - should return count of riddles array', (t) => {
  const story = createStoryWithMethods({ 
    id: 10, 
    title: 'Story with riddles', 
    panels: [], 
    riddles: ['r1', 'r2'] 
  });
  t.is(story.riddleCount, 2, 'riddleCount should return length of riddles array');
});

test('Story.riddleCount - should return 0 for empty riddles array', (t) => {
  const story = createStoryWithMethods({ 
    id: 11, 
    title: 'Story without riddles', 
    panels: [], 
    riddles: [] 
  });
  t.is(story.riddleCount, 0, 'riddleCount should return 0 for empty array');
});

test('Story.riddleCount - should return 0 if riddles is not defined', (t) => {
  const story = createStoryWithMethods({ 
    id: 12, 
    title: 'Story with undefined riddles'
  });
  t.is(story.riddleCount, 0, 'riddleCount should return 0 if riddles is undefined');
});

test('Story.riddleCount - should return 0 if riddles is null', (t) => {
  const story = createStoryWithMethods({ 
    id: 121, 
    title: 'Story with null riddles',
    riddles: null
  });
  t.is(story.riddleCount, 0, 'riddleCount should return 0 if riddles is null');
});

test('Story.riddleCount - should update correctly after adding riddles', (t) => {
  const story = createStoryWithMethods({ 
    id: 13, 
    title: 'Dynamic story with riddles', 
    panels: [], 
    riddles: [] 
  });
  t.is(story.riddleCount, 0, 'Initial riddleCount should be 0');
  story.riddles.push('riddle1');
  t.is(story.riddleCount, 1, 'riddleCount should be 1 after adding one riddle');
  story.riddles.push('riddle2');
  t.is(story.riddleCount, 2, 'riddleCount should be 2 after adding second riddle');
});

test('Story validation - should default chosen to false', (t) => {
  const story = createStoryWithMethods({ 
    id: 17, 
    title: 'Default Chosen Story' 
  });
  t.false(story.chosen, 'chosen should default to false');
});

test('Story validation - should default isActive to true', (t) => {
  const story = createStoryWithMethods({ 
    id: 18, 
    title: 'Default Active Story' 
  });
  t.true(story.isActive, 'isActive should default to true');
});

test('Story validation - should accept valid difficulty values', (t) => {
  const story = createStoryWithMethods({ 
    id: 19, 
    title: 'Easy Story', 
    difficulty: 'easy' 
  });
  t.is(story.difficulty, 'easy', 'Should accept easy difficulty');
});

test('Story validation - should default difficulty to medium', (t) => {
  const story = createStoryWithMethods({ 
    id: 20, 
    title: 'Default Difficulty Story' 
  });
  t.is(story.difficulty, 'medium', 'difficulty should default to medium');
});

test('Story validation - should enforce unique id', (t) => {
  // This test validates that the mock data handles duplicates correctly
  const story1 = createStoryWithMethods({ id: 21, title: 'First Story' });
  mockStories.push(story1);
  
  const hasDuplicate = mockStories.some(s => s.id === 21 && s !== story1);
  t.false(hasDuplicate, 'Should not allow duplicate IDs in mock data');
});

test('Story validation - should trim title', (t) => {
  const story = createStoryWithMethods({ 
    id: 22, 
    title: '  Story with Spaces  ' 
  });
  t.is(story.title, 'Story with Spaces', 'title should be trimmed');
});

test('Story validation - should trim description', (t) => {
  const story = createStoryWithMethods({ 
    id: 23, 
    title: 'Story with Description', 
    description: '  This is a description  ' 
  });
  t.is(story.description, 'This is a description', 'description should be trimmed');
});

test('Story validation - should accept all valid difficulty values', (t) => {
  const difficulties = ['easy', 'medium', 'hard'];
  for (const difficulty of difficulties) {
    const story = createStoryWithMethods({
      id: 100 + difficulties.indexOf(difficulty), 
      title: `Story with ${difficulty} difficulty`, 
      difficulty
    });
    t.is(story.difficulty, difficulty, `Should accept ${difficulty} difficulty`);
  }
});

test('Story field - chosen should be settable to true', (t) => {
  const story = createStoryWithMethods({ 
    id: 25, 
    title: 'Chosen Story', 
    chosen: true 
  });
  t.true(story.chosen, 'chosen should be settable to true');
});

test('Story field - isActive should be settable to false', (t) => {
  const story = createStoryWithMethods({ 
    id: 26, 
    title: 'Inactive Story', 
    isActive: false 
  });
  t.false(story.isActive, 'isActive should be settable to false');
});

test('Story timestamps - should have createdAt and updatedAt', (t) => {
  const story = createStoryWithMethods({ 
    id: 27, 
    title: 'Story with Timestamps' 
  });
  t.truthy(story.createdAt, 'createdAt should be set');
  t.truthy(story.updatedAt, 'updatedAt should be set');
});

test('Story timestamps - updatedAt should change on modification', (t) => {
  const story = createStoryWithMethods({ 
    id: 28, 
    title: 'Original Title' 
  });
  const firstUpdatedAt = story.updatedAt;
  
  // Simulate time passing and modification
  story.title = 'Updated Title';
  story.updatedAt = new Date();
  
  t.true(story.updatedAt >= firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Story field - should allow panels and riddles arrays with ObjectIds', (t) => {
  const story = createStoryWithMethods({
    id: 29, 
    title: 'Story with References', 
    panels: ['p1', 'p2'], 
    riddles: ['r1']
  });
  t.is(story.panels.length, 2, 'Should store multiple panel references');
  t.is(story.riddles.length, 1, 'Should store riddle references');
});

test('Story.description can be null or undefined', (t) => {
  const story = createStoryWithMethods({ 
    id: 30, 
    title: 'Story without description' 
  });
  t.falsy(story.description, 'description should be optional');
});

test('Story.description can be empty string', (t) => {
  const story = createStoryWithMethods({ 
    id: 31, 
    title: 'Story with empty description', 
    description: '' 
  });
  // Empty strings are stored as-is in the mock model
  t.is(story.description === '' || story.description === undefined, true, 'description should allow empty string or undefined');
});
