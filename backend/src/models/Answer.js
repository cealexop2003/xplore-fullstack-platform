/**
 * Answer Model
 */

import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  riddleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Riddle',
    required: [true, 'Riddle reference is required']
  },
  solverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Solver reference is required']
  },
  answerText: {
    type: String,
    required: [true, 'Answer text is required'],
    trim: true,
    maxlength: [500, 'Answer text must not exceed 500 characters']
  },
  isCorrect: {
    type: Boolean,
    default: false
  },
  attemptNumber: {
    type: Number,
    default: 1,
    min: 1
  },
  timeTaken: {
    type: Number,
    min: 0
  },
  hintsUsed: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
answerSchema.index({ id: 1 });
answerSchema.index({ riddleId: 1 });
answerSchema.index({ solverId: 1 });
answerSchema.index({ riddleId: 1, solverId: 1 });
answerSchema.index({ isCorrect: 1 });

// Virtual for submission date formatted
answerSchema.virtual('submittedAt').get(function() {
  return this.createdAt;
});

const Answer = mongoose.model('Answer', answerSchema);

export default Answer;
