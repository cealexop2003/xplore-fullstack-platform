/**
 * Account Model
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../config/constants.js';

const accountSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [100, 'Name must not exceed 100 characters']
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    lowercase: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username must not exceed 30 characters'],
    match: [/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false
  },
  role: {
    type: String,
    enum: {
      values: [ROLES.GAMEMASTER, ROLES.SOLVER],
      message: 'Role must be either gamemaster or solver'
    },
    required: [true, 'Role is required']
  },
  exists: {
    type: Boolean,
    default: true
  },
  chosenStory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Story',
    default: null
  },
  // Gamemaster-specific fields
  invitedSolvers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account'
  }],
  // Solver-specific fields
  invited: {
    type: Boolean,
    default: false
  },
  usedHints: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for faster queries
accountSchema.index({ email: 1 });
accountSchema.index({ id: 1 });
accountSchema.index({ role: 1 });
accountSchema.index({ username: 1 });

// Hash password before saving
accountSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
accountSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Method to get public profile (exclude sensitive data)
accountSchema.methods.getPublicProfile = function() {
  const account = this.toObject();
  delete account.password;
  delete account.__v;
  return account;
};

const Account = mongoose.model('Account', accountSchema);

export default Account;
