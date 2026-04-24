/**
 * Hint Model
 */

import mongoose from 'mongoose';

const hintSchema = new mongoose.Schema({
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
  hintContent: {
    type: String,
    required: [true, 'Hint content is required'],
    trim: true,
    minlength: [5, 'Hint content must be at least 5 characters long'],
    maxlength: [500, 'Hint content must not exceed 500 characters']
  },
  accepted: {
    type: Boolean,
    default: false
  },
  order: {
    type: Number,
    min: 1
  },
  difficulty: {
    type: String,
    enum: ['subtle', 'moderate', 'obvious'],
    default: 'moderate'
  },
  usedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
hintSchema.index({ id: 1, riddleId: 1 });
hintSchema.index({ riddleId: 1, order: 1 });

// Virtual for usage count
hintSchema.virtual('usageCount').get(function() {
  return this.usedBy ? this.usedBy.length : 0;
});

// Method to mark as used by solver
hintSchema.methods.markUsedBy = function(solverId) {
  if (!this.usedBy.includes(solverId)) {
    this.usedBy.push(solverId);
    this.accepted = true;
  }
};

const Hint = mongoose.model('Hint', hintSchema);

export default Hint;
