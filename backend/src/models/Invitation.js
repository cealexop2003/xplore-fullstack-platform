/**
 * Invitation Model
 */

import mongoose from 'mongoose';
import { INVITATION_STATUS } from '../config/constants.js';

const invitationSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  fromGamemaster: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Gamemaster reference is required']
  },
  toSolver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Solver reference is required']
  },
  storyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Story'
  },
  status: {
    type: String,
    enum: {
      values: [
        INVITATION_STATUS.PENDING,
        INVITATION_STATUS.ACCEPTED,
        INVITATION_STATUS.REJECTED,
        INVITATION_STATUS.DECLINED
      ],
      message: 'Status must be PENDING, ACCEPTED, REJECTED, or DECLINED'
    },
    default: INVITATION_STATUS.PENDING
  },
  message: {
    type: String,
    trim: true,
    maxlength: [500, 'Message must not exceed 500 characters']
  },
  expiresAt: {
    type: Date
  },
  respondedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
invitationSchema.index({ id: 1 });
invitationSchema.index({ fromGamemaster: 1 });
invitationSchema.index({ toSolver: 1 });
invitationSchema.index({ status: 1 });
invitationSchema.index({ fromGamemaster: 1, toSolver: 1 });

// Virtual for checking if expired
invitationSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Virtual for checking if pending
invitationSchema.virtual('isPending').get(function() {
  return this.status === INVITATION_STATUS.PENDING;
});

// Method to accept invitation
invitationSchema.methods.accept = function() {
  this.status = INVITATION_STATUS.ACCEPTED;
  this.respondedAt = new Date();
};

// Method to reject/decline invitation
invitationSchema.methods.reject = function() {
  this.status = INVITATION_STATUS.REJECTED;
  this.respondedAt = new Date();
};

// Method to decline invitation (alias for reject)
invitationSchema.methods.decline = function() {
  this.status = INVITATION_STATUS.DECLINED;
  this.respondedAt = new Date();
};

const Invitation = mongoose.model('Invitation', invitationSchema);

export default Invitation;
