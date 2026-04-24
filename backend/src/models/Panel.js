/**
 * Panel Model
 */

import mongoose from 'mongoose';

const panelSchema = new mongoose.Schema({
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
  content: {
    type: String,
    required: [true, 'Panel content is required']
  },
  contentType: {
    type: String,
    enum: ['text', 'image', 'mixed'],
    default: 'text'
  },
  order: {
    type: Number,
    required: true,
    min: 1
  },
  imageUrl: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description must not exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index for story and order
panelSchema.index({ storyId: 1, order: 1 });
panelSchema.index({ id: 1, storyId: 1 });

// Method to check if panel has image
panelSchema.methods.hasImage = function() {
  return this.contentType === 'image' || this.contentType === 'mixed';
};

const Panel = mongoose.model('Panel', panelSchema);

export default Panel;
