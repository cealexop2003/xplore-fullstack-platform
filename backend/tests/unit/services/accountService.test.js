import test from "ava";

import * as accountService from "../../../src/services/accountService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";
import { mockAccounts } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';

test.beforeEach(() => {
  // Clear mockAccounts array
  mockAccounts.splice(0, mockAccounts.length);
  
  // Add test data
  mockAccounts.push(
    {
      id: 1,
      _id: "1",
      username: "gamemaster1",
      email: "gm1@example.com",
      password: "hashedpassword123",
      role: "gamemaster",
      chosenStory: null,
      exists: true,
      invitedSolvers: [],
      usedHints: 0,
      invited: false
    },
    {
      id: 2,
      _id: "2",
      username: "solver1",
      email: "solver1@example.com",
      password: "hashedpassword456",
      role: "solver",
      chosenStory: 1,
      exists: true,
      invitedSolvers: [],
      usedHints: 2,
      invited: true
    },
    {
      id: 3,
      _id: "3",
      username: "GameMaster2",
      email: "GM2@EXAMPLE.COM",
      password: "hashedpassword789",
      role: "gamemaster",
      chosenStory: 2,
      exists: true,
      invitedSolvers: [2, 4],
      usedHints: 0,
      invited: false
    }
  );
  
  // Mock helpers.generateId
  helpers.generateId = () => 999;
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

// ===== getAllAccounts =====
test("getAllAccounts returns all accounts without passwords", async (t) => {
  const accounts = await accountService.getAllAccounts();
  
  t.is(accounts.length, 3);
  t.false(accounts.some(acc => acc.hasOwnProperty('password')));
  t.is(accounts[0].id, 1);
  t.is(accounts[1].id, 2);
  t.is(accounts[2].id, 3);
});

test("getAllAccounts excludes password field", async (t) => {
  const accounts = await accountService.getAllAccounts();
  
  accounts.forEach(account => {
    t.is(account.password, undefined);
    t.truthy(account.username);
    t.truthy(account.email);
  });
});

// ===== getAccountById =====
test("getAccountById returns account by id without password", async (t) => {
  const account = await accountService.getAccountById(1);
  
  t.is(account.id, 1);
  t.is(account.username, "gamemaster1");
  t.is(account.email, "gm1@example.com");
  t.is(account.role, "gamemaster");
  t.is(account.password, undefined);
});

test("getAccountById throws NotFoundError for non-existent account", async (t) => {
  const error = await t.throwsAsync(
    async () => await accountService.getAccountById(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Account not found");
});

test("getAccountById handles string id", async (t) => {
  const account = await accountService.getAccountById("2");
  
  t.is(account.id, 2);
  t.is(account.username, "solver1");
});

// ===== getAccountByUsername =====
test("getAccountByUsername returns account by username without password", async (t) => {
  const account = await accountService.getAccountByUsername("gamemaster1");
  
  t.is(account.id, 1);
  t.is(account.username, "gamemaster1");
  t.is(account.email, "gm1@example.com");
  t.is(account.password, undefined);
});

test("getAccountByUsername is case-insensitive", async (t) => {
  const account = await accountService.getAccountByUsername("GAMEMASTER2");
  
  t.is(account.id, 3);
  t.is(account.username, "GameMaster2");
});

test("getAccountByUsername handles mixed case", async (t) => {
  const account = await accountService.getAccountByUsername("SoLvEr1");
  
  t.is(account.id, 2);
  t.is(account.username, "solver1");
});

test("getAccountByUsername throws NotFoundError for non-existent username", async (t) => {
  const error = await t.throwsAsync(
    async () => await accountService.getAccountByUsername("nonexistent"),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Account not found");
});

// ===== getAccountByEmail =====
test("getAccountByEmail returns account by email", async (t) => {
  const account = await accountService.getAccountByEmail("gm1@example.com");
  
  t.is(account.id, 1);
  t.is(account.email, "gm1@example.com");
  t.is(account.username, "gamemaster1");
});

test("getAccountByEmail is case-insensitive", async (t) => {
  const account = await accountService.getAccountByEmail("GM2@EXAMPLE.COM");
  
  t.is(account.id, 3);
  t.is(account.email, "GM2@EXAMPLE.COM");
});

test("getAccountByEmail handles mixed case", async (t) => {
  const account = await accountService.getAccountByEmail("SoLvEr1@ExAmPlE.CoM");
  
  t.is(account.id, 2);
  t.is(account.email, "solver1@example.com");
});

test("getAccountByEmail returns null for non-existent email", async (t) => {
  const account = await accountService.getAccountByEmail("nonexistent@example.com");
  
  t.is(account, null);
});

// ===== createAccount =====
test("createAccount creates new account without returning password", async (t) => {
  const accountData = {
    username: "newuser",
    email: "newuser@example.com",
    password: "secretpassword",
    role: "solver"
  };
  
  const newAccount = await accountService.createAccount(accountData);
  
  t.is(newAccount.id, 999);
  t.is(newAccount._id, "999");
  t.is(newAccount.username, "newuser");
  t.is(newAccount.email, "newuser@example.com");
  t.is(newAccount.role, "solver");
  t.is(newAccount.password, undefined);
});

test("createAccount adds account to mockAccounts array", async (t) => {
  const initialLength = mockAccounts.length;
  
  await accountService.createAccount({
    username: "testuser",
    email: "test@example.com",
    password: "password123",
    role: "gamemaster"
  });
  
  t.is(mockAccounts.length, initialLength + 1);
  t.is(mockAccounts[mockAccounts.length - 1].username, "testuser");
});

test("createAccount sets default values", async (t) => {
  const accountData = {
    username: "defaultuser",
    email: "default@example.com",
    password: "pass",
    role: "solver"
  };
  
  const newAccount = await accountService.createAccount(accountData);
  
  t.is(newAccount.exists, true);
  t.deepEqual(newAccount.invitedSolvers, []);
  t.is(newAccount.usedHints, 0);
  t.is(newAccount.invited, false);
});

test("createAccount excludes password from returned object", async (t) => {
  const newAccount = await accountService.createAccount({
    username: "secureuser",
    email: "secure@example.com",
    password: "supersecret",
    role: "solver"
  });
  
  t.false(newAccount.hasOwnProperty('password'));
  t.is(newAccount.password, undefined);
});

// ===== updateAccountRole =====
test("updateAccountRole updates role successfully", async (t) => {
  const updatedAccount = await accountService.updateAccountRole(2, "gamemaster");
  
  t.is(updatedAccount.id, 2);
  t.is(updatedAccount.role, "gamemaster");
  t.is(updatedAccount.password, undefined);
});

test("updateAccountRole persists changes in mockAccounts", async (t) => {
  await accountService.updateAccountRole(1, "solver");
  
  const account = mockAccounts.find(acc => acc.id === 1);
  t.is(account.role, "solver");
});

test("updateAccountRole throws NotFoundError for non-existent account", async (t) => {
  const error = await t.throwsAsync(
    async () => await accountService.updateAccountRole(999, "gamemaster"),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Account not found");
});

// ===== updateAccountStory =====
test("updateAccountStory updates chosen story successfully", async (t) => {
  const updatedAccount = await accountService.updateAccountStory(1, 5);
  
  t.is(updatedAccount.id, 1);
  t.is(updatedAccount.chosenStory, 5);
  t.is(updatedAccount.password, undefined);
});

test("updateAccountStory persists changes in mockAccounts", async (t) => {
  await accountService.updateAccountStory(2, 10);
  
  const account = mockAccounts.find(acc => acc.id === 2);
  t.is(account.chosenStory, 10);
});

test("updateAccountStory can set story to null", async (t) => {
  const updatedAccount = await accountService.updateAccountStory(3, null);
  
  t.is(updatedAccount.chosenStory, null);
});

test("updateAccountStory throws NotFoundError for non-existent account", async (t) => {
  const error = await t.throwsAsync(
    async () => await accountService.updateAccountStory(999, 1),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Account not found");
});

// ===== deleteAccount =====
test("deleteAccount deletes account successfully", async (t) => {
  const initialLength = mockAccounts.length;
  
  await accountService.deleteAccount(1);
  
  t.is(mockAccounts.length, initialLength - 1);
  const account = mockAccounts.find(acc => acc.id === 1);
  t.is(account, undefined);
});

test("deleteAccount removes correct account from array", async (t) => {
  await accountService.deleteAccount(2);
  
  const account = mockAccounts.find(acc => acc.id === 2);
  t.is(account, undefined);
  
  // Other accounts should still exist
  t.truthy(mockAccounts.find(acc => acc.id === 1));
  t.truthy(mockAccounts.find(acc => acc.id === 3));
});

test("deleteAccount throws NotFoundError for non-existent account", async (t) => {
  const error = await t.throwsAsync(
    async () => await accountService.deleteAccount(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Account not found");
});
