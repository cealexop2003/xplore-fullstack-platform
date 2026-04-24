/**
 * Story Model
 */

import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: [true, 'Story title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long'],
    maxlength: [200, 'Title must not exceed 200 characters']
  },
  chosen: {
    type: Boolean,
    default: false
  },
  panels: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Panel'
  }],
  riddles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Riddle'
  }],
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description must not exceed 1000 characters']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
storySchema.index({ id: 1 });
storySchema.index({ title: 1 });
storySchema.index({ isActive: 1 });

// Virtual for panel count
storySchema.virtual('panelCount').get(function() {
  return this.panels ? this.panels.length : 0;
});

// Virtual for riddle count
storySchema.virtual('riddleCount').get(function() {
  return this.riddles ? this.riddles.length : 0;
});

// Method to check if story is complete
storySchema.methods.isComplete = function() {
  return this.panels.length > 0 && this.riddles.length > 0;
};

const Story = mongoose.model('Story', storySchema);

export default Story;
