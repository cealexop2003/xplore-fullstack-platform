/**
 * Account Service
 * Business logic for account operations
 */

import Account from '../models/Account.js';
import databaseConfig from '../config/database.js';
import { mockAccounts } from '../data/mockData.js';
import helpers from '../utils/helpers.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * Get all accounts
 * @returns {Promise<Array>}
 */
export const getAllAccounts = async () => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Account.find().select('-password');
  }
  return mockAccounts.map(({ password: _, ...rest }) => rest);
};

/**
 * Get account by ID
 * @param {Number} id - Account ID
 * @returns {Promise<Object>}
 */
export const getAccountById = async (id) => {
  if (databaseConfig.isDatabaseConnected()) {
    const account = await Account.findOne({ id }).select('-password').populate('chosenStory');
    if (!account) {
      throw new NotFoundError('Account');
    }
    return account;
  }
  
  const account = mockAccounts.find(acc => acc.id === parseInt(id));
  if (!account) {
    throw new NotFoundError('Account');
  }
  const { password: _, ...rest } = account;
  return rest;
};
/**
 * Get account by username
 * @param {string} username - Username to search for
 * @returns {Promise<Object>} - Account object with id
 */
export const getAccountByUsername = async (username) => {
  if (databaseConfig.isDatabaseConnected()) {
    const account = await Account.findOne({ username: username.toLowerCase() }).select('-password');
    if (!account) {
      throw new NotFoundError('Account');
    }
    return account;
  }
  
  // Mock mode
  const account = mockAccounts.find(acc => acc.username.toLowerCase() === username.toLowerCase());
  if (!account) {
    throw new NotFoundError('Account');
  }
  const { password: _, ...rest } = account;
  return rest;
};

/**
 * Get account by email
 * @param {String} email - Account email
 * @returns {Promise<Object>}
 */
export const getAccountByEmail = async (email) => {
  if (databaseConfig.isDatabaseConnected()) {
    return await Account.findOne({ email: email.toLowerCase() });
  }
  
  const account = mockAccounts.find(acc => acc.email.toLowerCase() === email.toLowerCase());
  if (!account) {
    return null;
  }
  const { password: _, ...rest } = account;
  return rest;
};

/**
 * Create new account
 * @param {Object} accountData - Account data
 * @returns {Promise<Object>}
 */
export const createAccount = async (accountData) => {
  if (databaseConfig.isDatabaseConnected()) {
    const newId = Date.now();
    const account = new Account({
      ...accountData,
      id: newId
    });
    await account.save();
    return account.getPublicProfile();
  }
  
  // Mock mode - add to array
  const newAccount = {
    ...accountData,
    id: helpers.generateId(),
    _id: helpers.generateId().toString(),
    exists: true,
    invitedSolvers: [],
    usedHints: 0,
    invited: false
  };
  mockAccounts.push(newAccount);
  const { password: _, ...rest } = newAccount;
  return rest;
};

/**
 * Update account role
 * @param {Number} id - Account ID
 * @param {String} role - New role
 * @returns {Promise<Object>}
 */
export const updateAccountRole = async (id, role) => {
  if (databaseConfig.isDatabaseConnected()) {
    const account = await Account.findOne({ id });
    if (!account) {
      throw new NotFoundError('Account');
    }
    account.role = role;
    await account.save();
    return account.getPublicProfile();
  }
  
  const account = mockAccounts.find(acc => acc.id === parseInt(id));
  if (!account) {
    throw new NotFoundError('Account');
  }
  account.role = role;
  const { password: _, ...rest } = account;
  return rest;
};

/**
 * Update account chosen story
 * @param {Number} id - Account ID
 * @param {Number} storyId - Story ID
 * @returns {Promise<Object>}
 */
export const updateAccountStory = async (id, storyId) => {
  if (databaseConfig.isDatabaseConnected()) {
    const account = await Account.findOne({ id });
    if (!account) {
      throw new NotFoundError('Account');
    }
    account.chosenStory = storyId;
    await account.save();
    return account.getPublicProfile();
  }
  
  const account = mockAccounts.find(acc => acc.id === parseInt(id));
  if (!account) {
    throw new NotFoundError('Account');
  }
  account.chosenStory = storyId;
  const { password: _, ...rest } = account;
  return rest;
};

/**
 * Delete account
 * @param {Number} id - Account ID
 * @returns {Promise<void>}
 */
export const deleteAccount = async (id) => {
  if (databaseConfig.isDatabaseConnected()) {
    const account = await Account.findOne({ id });
    if (!account) {
      throw new NotFoundError('Account');
    }
    await Account.deleteOne({ id });
    return;
  }
  
  const index = mockAccounts.findIndex(acc => acc.id === parseInt(id));
  if (index === -1) {
    throw new NotFoundError('Account');
  }
  mockAccounts.splice(index, 1);
};

export default {
  getAllAccounts,
  getAccountById,
  getAccountByEmail,
  createAccount,
  updateAccountRole,
  updateAccountStory,
  deleteAccount,
  getAccountByUsername
};
