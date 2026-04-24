import test from "ava";

import * as panelService from "../../../src/services/panelService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";  
import { mockPanels } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';

// --------------------------------------------------
// BEFORE EACH
// --------------------------------------------------
test.beforeEach(() => {
  // Clear the array completely
  mockPanels.splice(0, mockPanels.length);

  // Add test data
  mockPanels.push(
    { id: 1, storyId: 1, content: 'Panel 1 for story 1', contentType: 'text', order: 1, imageUrl: null, _id: 'P1' },
    { id: 2, storyId: 1, content: 'Panel 2 for story 1', contentType: 'text', order: 2, imageUrl: null, _id: 'P2' },
    { id: 3, storyId: 1, content: 'Panel 3 for story 1', contentType: 'text', order: 3, imageUrl: null, _id: 'P3' },
    { id: 4, storyId: 2, content: 'Panel 1 for story 2', contentType: 'text', order: 1, imageUrl: null, _id: 'P4' },
    { id: 5, storyId: 2, content: 'Panel 2 for story 2', contentType: 'text', order: 2, imageUrl: null, _id: 'P5' }
  );

  // Force MOCK mode
  databaseConfig.isDatabaseConnected = () => false;
});

// --------------------------------------------------
// TEST getPanelsByStoryId
// --------------------------------------------------
test("getPanelsByStoryId returns panels for story 1", async t => {
  const panels = await panelService.getPanelsByStoryId(1);
  t.is(panels.length, 3);
  t.true(panels.every(p => p.storyId === 1));
});

test("getPanelsByStoryId returns panels sorted by order", async t => {
  const panels = await panelService.getPanelsByStoryId(1);
  t.is(panels[0].order, 1);
  t.is(panels[1].order, 2);
  t.is(panels[2].order, 3);
});

test("getPanelsByStoryId returns panels for story 2", async t => {
  const panels = await panelService.getPanelsByStoryId(2);
  t.is(panels.length, 2);
  t.true(panels.every(p => p.storyId === 2));
});

test("getPanelsByStoryId returns empty array for non-existent story", async t => {
  const panels = await panelService.getPanelsByStoryId(999);
  t.is(panels.length, 0);
});

// --------------------------------------------------
// TEST getPanelById
// --------------------------------------------------
test("getPanelById returns correct panel", async t => {
  const panel = await panelService.getPanelById(1, 2);
  t.is(panel.id, 2);
  t.is(panel.storyId, 1);
  t.is(panel.content, 'Panel 2 for story 1');
});

test("getPanelById throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() => panelService.getPanelById(2, 1));
  t.true(err instanceof NotFoundError);
});

test("getPanelById throws for non-existent panelId", async t => {
  const err = await t.throwsAsync(() => panelService.getPanelById(1, 999));
  t.true(err instanceof NotFoundError);
});

test("getPanelById throws for non-existent storyId", async t => {
  const err = await t.throwsAsync(() => panelService.getPanelById(999, 1));
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST createPanel
// --------------------------------------------------
test("createPanel works with generated IDs", async t => {
  let call = 0;
  helpers.generateId = () => (call++ === 0 ? 100 : 200);

  const newPanel = await panelService.createPanel({
    storyId: 3,
    content: 'New panel content',
    contentType: 'text',
    order: 1
  });

  t.is(newPanel.id, 100);
  t.is(newPanel._id, '200');
  t.is(newPanel.storyId, 3);
  t.is(newPanel.content, 'New panel content');
  t.is(mockPanels.length, 6);
});

test("createPanel adds panel to mockPanels array", async t => {
  const initialLength = mockPanels.length;
  
  helpers.generateId = () => 999;

  await panelService.createPanel({
    storyId: 1,
    content: 'Another panel',
    contentType: 'text',
    order: 4
  });

  t.is(mockPanels.length, initialLength + 1);
  const addedPanel = mockPanels[mockPanels.length - 1];
  t.is(addedPanel.content, 'Another panel');
  t.is(addedPanel.storyId, 1);
});

// --------------------------------------------------
// TEST updatePanel
// --------------------------------------------------
test("updatePanel updates content", async t => {
  const updated = await panelService.updatePanel(1, 2, { content: 'Updated content' });
  t.is(updated.content, 'Updated content');
  t.is(updated.id, 2);
  t.is(updated.storyId, 1);
});

test("updatePanel updates multiple fields", async t => {
  const updated = await panelService.updatePanel(1, 1, { 
    content: 'New content',
    order: 10,
    contentType: 'image'
  });
  t.is(updated.content, 'New content');
  t.is(updated.order, 10);
  t.is(updated.contentType, 'image');
});

test("updatePanel throws for non-existent panel", async t => {
  const err = await t.throwsAsync(() =>
    panelService.updatePanel(1, 999, { content: 'test' })
  );
  t.true(err instanceof NotFoundError);
});

test("updatePanel throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() =>
    panelService.updatePanel(2, 1, { content: 'test' })
  );
  t.true(err instanceof NotFoundError);
});

// --------------------------------------------------
// TEST deletePanel
// --------------------------------------------------
test("deletePanel removes panel from array", async t => {
  const initialLength = mockPanels.length;
  await panelService.deletePanel(1, 2);
  
  t.is(mockPanels.length, initialLength - 1);
  const panel = mockPanels.find(p => p.id === 2 && p.storyId === 1);
  t.is(panel, undefined);
});

test("deletePanel removes correct panel", async t => {
  await panelService.deletePanel(1, 1);
  
  // Panel 1 should be gone
  const deletedPanel = mockPanels.find(p => p.id === 1);
  t.is(deletedPanel, undefined);
  
  // But panel 2 should still exist
  const existingPanel = mockPanels.find(p => p.id === 2);
  t.truthy(existingPanel);
});

test("deletePanel throws for non-existent panel", async t => {
  const err = await t.throwsAsync(() =>
    panelService.deletePanel(1, 999)
  );
  t.true(err instanceof NotFoundError);
});

test("deletePanel throws for wrong storyId", async t => {
  const err = await t.throwsAsync(() =>
    panelService.deletePanel(2, 1)
  );
  t.true(err instanceof NotFoundError);
});
