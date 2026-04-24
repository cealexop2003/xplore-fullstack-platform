/**
 * Riddle Model
 */

import mongoose from 'mongoose';
import { RIDDLE_TYPES } from '../config/constants.js';

const riddleSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  storyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Story',
    required: [true, 'Story reference is required']
  },
  riddleType: {
    type: String,
    enum: {
      values: [RIDDLE_TYPES.CUSTOM, RIDDLE_TYPES.DEFAULT, RIDDLE_TYPES.DATABASE],
      message: 'Riddle type must be custom, default, or database'
    },
    required: [true, 'Riddle type is required']
  },
  riddleContent: {
    type: String,
    required: [true, 'Riddle content is required'],
    trim: true,
    minlength: [10, 'Riddle content must be at least 10 characters long'],
    maxlength: [2000, 'Riddle content must not exceed 2000 characters']
  },
  correctAnswer: {
    type: String,
    required: [true, 'Correct answer is required'],
    trim: true
  },
  answered: {
    type: Boolean,
    default: false
  },
  hints: [{
    type: String,
    trim: true
  }],
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  order: {
    type: Number,
    min: 1
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
riddleSchema.index({ id: 1, storyId: 1 });
riddleSchema.index({ storyId: 1, order: 1 });
riddleSchema.index({ riddleType: 1 });

// Virtual for hint count
riddleSchema.virtual('hintCount').get(function() {
  return this.hints ? this.hints.length : 0;
});

// Method to check answer
riddleSchema.methods.checkAnswer = function(submittedAnswer) {
  if (!submittedAnswer || !this.correctAnswer) return false;
  return submittedAnswer.trim().toLowerCase() === this.correctAnswer.trim().toLowerCase();
};

// Method to get hint by index
riddleSchema.methods.getHint = function(index) {
  if (!this.hints || index < 0 || index >= this.hints.length) {
    return null;
  }
  return this.hints[index];
};

const Riddle = mongoose.model('Riddle', riddleSchema);

export default Riddle;
