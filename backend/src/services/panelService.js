/**
 * Panel Service
 * Business logic for panel operations
 */

import Panel from '../models/Panel.js';
import databaseConfig from '../config/database.js';
import { mockPanels } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * Get panels by story ID
 * @param {Number} storyId - Story ID
 * @returns {Promise<Array>}
 */
export const getPanelsByStoryId = async (storyId) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Panel.find({ storyId }).sort({ order: 1 });
  }
  return mockPanels
    .filter(panel => panel.storyId === parseInt(storyId))
    .sort((a, b) => a.order - b.order);
};

/**
 * Get panel by ID
 * @param {Number} storyId - Story ID
 * @param {Number} panelId - Panel ID
 * @returns {Promise<Object>}
 */
export const getPanelById = async (storyId, panelId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const panel = await Panel.findOne({ id: panelId, storyId });
    if (!panel) {
      throw new NotFoundError('Panel');
    }
    return panel;
  }
  
  const panel = mockPanels.find(
    p => p.id === parseInt(panelId) && p.storyId === parseInt(storyId)
  );
  if (!panel) {
    throw new NotFoundError('Panel');
  }
  return panel;
};

/**
 * Create new panel
 * @param {Object} panelData - Panel data
 * @returns {Promise<Object>}
 */
export const createPanel = async (panelData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const panel = new Panel({
      ...panelData,
      id: newId
    });
    await panel.save();
    return panel;
  }
  
  const newPanel = {
    ...panelData,
    id: helpers.generateId(),
    _id: helpers.generateId().toString()
  };
  mockPanels.push(newPanel);
  return newPanel;
};

/**
 * Update panel
 * @param {Number} storyId - Story ID
 * @param {Number} panelId - Panel ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>}
 */
export const updatePanel = async (storyId, panelId, updateData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const panel = await Panel.findOne({ id: panelId, storyId });
    if (!panel) {
      throw new NotFoundError('Panel');
    }
    Object.assign(panel, updateData);
    await panel.save();
    return panel;
  }
  
  const panel = mockPanels.find(
    p => p.id === parseInt(panelId) && p.storyId === parseInt(storyId)
  );
  if (!panel) {
    throw new NotFoundError('Panel');
  }
  Object.assign(panel, updateData);
  return panel;
};

/**
 * Delete panel
 * @param {Number} storyId - Story ID
 * @param {Number} panelId - Panel ID
 * @returns {Promise<void>}
 */
export const deletePanel = async (storyId, panelId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const panel = await Panel.findOne({ id: panelId, storyId });
    if (!panel) {
      throw new NotFoundError('Panel');
    }
    await Panel.deleteOne({ id: panelId, storyId });
    return;
  }
  
  const index = mockPanels.findIndex(
    p => p.id === parseInt(panelId) && p.storyId === parseInt(storyId)
  );
  if (index === -1) {
    throw new NotFoundError('Panel');
  }
  mockPanels.splice(index, 1);
};

export default {
  getPanelsByStoryId,
  getPanelById,
  createPanel,
  updatePanel,
  deletePanel
};
