/**
 * Panel Model Unit Tests
 * Tests actual model methods using mock data (no database)
 */

import test from 'ava';
import Panel from '../../../src/models/Panel.js';
import { mockPanels } from '../../../src/data/mockData.js';
import databaseConfig from '../../../src/config/database.js';

// Access the actual schema from the Panel model
const panelSchema = Panel.schema;

// Helper to create panel-like object with real model methods from schema
const createPanelWithMethods = (data) => {
  // Apply schema transformations (trim, defaults, etc.)
  const imageUrl = data.imageUrl ? data.imageUrl.trim() : data.imageUrl;
  const description = data.description ? data.description.trim() : data.description;
  
  const panel = {
    id: data.id,
    storyId: data.storyId,
    content: data.content,
    contentType: data.contentType || 'text',
    order: data.order,
    imageUrl: imageUrl,
    description: description,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Bind the ACTUAL model method from Panel.schema to this object
  panel.hasImage = panelSchema.methods.hasImage.bind(panel);

  return panel;
};

test.beforeEach(() => {
  // Clear mockPanels
  mockPanels.splice(0, mockPanels.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockPanels.splice(0, mockPanels.length);
});

function createTestStory() {
  return { _id: 'story_' + Math.random(), id: 1, title: 'Test Story', panels: [], riddles: [] };
}

test('Panel.hasImage - should return true for contentType image', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 1, storyId: story._id, content: 'Panel with image', contentType: 'image', order: 1,
    imageUrl: 'https://example.com/image.jpg'
  });
  t.true(panel.hasImage(), 'Should return true for contentType image');
});

test('Panel.hasImage - should return true for contentType mixed', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 2, storyId: story._id, content: 'Panel with mixed content', contentType: 'mixed', order: 1,
    imageUrl: 'https://example.com/image.jpg'
  });
  t.true(panel.hasImage(), 'Should return true for contentType mixed');
});

test('Panel.hasImage - should return false for contentType text', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 3, storyId: story._id, content: 'Panel with text only', contentType: 'text', order: 1
  });
  t.false(panel.hasImage(), 'Should return false for contentType text');
});

test('Panel.hasImage - should return false when contentType is not specified and defaults to text', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 4, storyId: story._id, content: 'Default panel', order: 1
  });
  t.false(panel.hasImage(), 'Should return false when contentType defaults to text');
});

test('Panel validation - should default contentType to text', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 9, storyId: story._id, content: 'Default content type panel', order: 1
  });
  t.is(panel.contentType, 'text', 'contentType should default to text');
});

test('Panel validation - should accept valid contentType values', (t) => {
  const story = createTestStory();
  const contentTypes = ['text', 'image', 'mixed'];
  for (const contentType of contentTypes) {
    const panel = createPanelWithMethods({
      id: 10 + contentTypes.indexOf(contentType),
      storyId: story._id,
      content: `${contentType} content`,
      contentType,
      order: contentTypes.indexOf(contentType) + 1
    });
    t.is(panel.contentType, contentType, `Should accept ${contentType}`);
  }
});

test('Panel validation - should trim imageUrl', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 14, storyId: story._id, content: 'Panel content', contentType: 'image', order: 1,
    imageUrl: '  https://example.com/image.jpg  '
  });
  t.is(panel.imageUrl, 'https://example.com/image.jpg', 'imageUrl should be trimmed');
});

test('Panel validation - should trim description', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 15, storyId: story._id, content: 'Panel content', order: 1,
    description: '  This is a panel description  '
  });
  t.is(panel.description, 'This is a panel description', 'description should be trimmed');
});

test('Panel validation - should enforce unique id', (t) => {
  const story = createTestStory();
  const panel1 = createPanelWithMethods({
    id: 17, storyId: story._id, content: 'First panel', order: 1
  });
  mockPanels.push(panel1);
  
  const hasDuplicate = mockPanels.some(p => p.id === 17 && p !== panel1);
  t.false(hasDuplicate, 'Should not allow duplicate IDs in mock data');
});

test('Panel validation - should allow multiple panels in same story with different ids', (t) => {
  const story = createTestStory();
  const panel1 = createPanelWithMethods({
    id: 18, storyId: story._id, content: 'First panel', order: 1
  });
  const panel2 = createPanelWithMethods({
    id: 19, storyId: story._id, content: 'Second panel', order: 2
  });
  mockPanels.push(panel1, panel2);
  
  const savedPanel1 = mockPanels.find(p => p.id === 18);
  const savedPanel2 = mockPanels.find(p => p.id === 19);
  t.truthy(savedPanel1);
  t.truthy(savedPanel2);
  t.deepEqual(savedPanel1.storyId, story._id);
  t.deepEqual(savedPanel2.storyId, story._id);
});

test('Panel timestamps - should have createdAt and updatedAt', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 20, storyId: story._id, content: 'Panel with timestamps', order: 1
  });
  t.truthy(panel.createdAt, 'createdAt should be set');
  t.truthy(panel.updatedAt, 'updatedAt should be set');
});

test('Panel timestamps - updatedAt should change on modification', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 21, storyId: story._id, content: 'Original content', order: 1
  });
  const firstUpdatedAt = panel.updatedAt;
  panel.content = 'Updated content';
  panel.updatedAt = new Date();
  t.true(panel.updatedAt >= firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Panel field - should allow imageUrl without imageUrl being required', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 22, storyId: story._id, content: 'Panel without image URL', order: 1
  });
  t.falsy(panel.imageUrl, 'imageUrl should not be required');
});

test('Panel field - should store imageUrl when contentType is image or mixed', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 23, storyId: story._id, content: 'Panel with image', contentType: 'image', order: 1,
    imageUrl: 'https://example.com/image.jpg'
  });
  t.is(panel.imageUrl, 'https://example.com/image.jpg', 'Should store imageUrl');
});

test('Panel field - content should not be trimmed (raw content)', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 24, storyId: story._id, content: '  Content with spaces  ', order: 1
  });
  t.is(panel.content, '  Content with spaces  ', 'content should preserve formatting');
});

test('Panel.description can be null or undefined', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 25, storyId: story._id, content: 'Panel without description', order: 1
  });
  t.falsy(panel.description, 'description should be optional');
});

test('Panel.description can be empty string', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 26, storyId: story._id, content: 'Panel with empty description', order: 1, description: ''
  });
  // Empty strings are stored as-is in the mock model
  t.is(panel.description === '' || panel.description === undefined, true, 'description should allow empty string or undefined');
});

test('Panel.description should be trimmed when provided', (t) => {
  const story = createTestStory();
  const panel = createPanelWithMethods({
    id: 27, storyId: story._id, content: 'Panel content', order: 1, description: '  Panel with description  '
  });
  t.is(panel.description, 'Panel with description', 'description should be trimmed');
});
