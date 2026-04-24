import Story from '../models/Story.js';

import databaseConfig from "../config/database.js";
import { mockStories } from "../data/mockData.js";
import helpers from "../utils/helpers.js";


import { NotFoundError } from '../middleware/errorHandler.js';

export const getAllStories = async () => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Story.find({ isActive: true }).populate('panels riddles');
  }
  return mockStories.filter(s => s.isActive);
};

export const getStoryById = async (id) => {
  if (databaseConfig.isDatabaseConnected()) {
    const story = await Story.findOne({ id, isActive: true }).populate('panels riddles');
    if (!story) throw new NotFoundError("Story");
    return story;
  }

  const story = mockStories.find(s => s.id === parseInt(id) && s.isActive);
  if (!story) throw new NotFoundError("Story");
  return story;
};

export const createStory = async (data) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const story = new Story({ ...data, id: newId });
    await story.save();
    return story;
  }

  const newStory = {
    ...data,
    id: helpers.generateId(),
    _id: helpers.generateId().toString(),
    panels: data.panels ?? [],
    riddles: data.riddles ?? [],
    isActive: true,
    chosen: false
  };

  mockStories.push(newStory);
  return newStory;
};

export const updateStory = async (id, updateData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const story = await Story.findOne({ id });
    if (!story) throw new NotFoundError("Story");

    Object.assign(story, updateData);
    await story.save();
    return story;
  }

  const story = mockStories.find(s => s.id === parseInt(id));
  if (!story) throw new NotFoundError("Story");

  Object.assign(story, updateData);
  return story;
};

export const deleteStory = async (id) => {
  if (databaseConfig.isDatabaseConnected()) {
    const story = await Story.findOne({ id });
    if (!story) throw new NotFoundError("Story");

    story.isActive = false;
    await story.save();
    return;
  }

  const story = mockStories.find(s => s.id === parseInt(id));
  if (!story) throw new NotFoundError("Story");

  story.isActive = false;
};

export default {
  getAllStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory
};
