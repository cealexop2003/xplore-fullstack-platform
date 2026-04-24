import test from "ava";

import * as invitationService from "../../../src/services/invitationService.js";
import helpers from "../../../src/utils/helpers.js";
import databaseConfig from "../../../src/config/database.js";
import { mockInvitations } from '../../../src/data/mockData.js';
import { NotFoundError } from '../../../src/middleware/errorHandler.js';
import { INVITATION_STATUS } from '../../../src/config/constants.js';

test.beforeEach(() => {
  // Clear mockInvitations array
  mockInvitations.splice(0, mockInvitations.length);
  
  // Add test data
  mockInvitations.push(
    {
      id: 1,
      _id: "1",
      fromGamemaster: 1,
      toSolver: 2,
      storyId: 1,
      status: INVITATION_STATUS.PENDING,
      respondedAt: null
    },
    {
      id: 2,
      _id: "2",
      fromGamemaster: 1,
      toSolver: 3,
      storyId: 2,
      status: INVITATION_STATUS.ACCEPTED,
      respondedAt: new Date("2024-01-15")
    },
    {
      id: 3,
      _id: "3",
      fromGamemaster: 2,
      toSolver: 1,
      storyId: 3,
      status: INVITATION_STATUS.REJECTED,
      respondedAt: new Date("2024-01-20")
    }
  );
  
  // Mock helpers.generateId
  helpers.generateId = () => 999;
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

// ===== getAllInvitations =====
test("getAllInvitations returns all invitations", async (t) => {
  const invitations = await invitationService.getAllInvitations();
  
  t.is(invitations.length, 3);
  t.is(invitations[0].id, 1);
  t.is(invitations[1].id, 2);
  t.is(invitations[2].id, 3);
});

// ===== getInvitationsByAccountId =====
test("getInvitationsByAccountId returns invitations for gamemaster", async (t) => {
  const invitations = await invitationService.getInvitationsByAccountId(1);
  
  t.is(invitations.length, 3);
  t.true(invitations.every(inv => inv.fromGamemaster === 1 || inv.toSolver === 1));
});

test("getInvitationsByAccountId returns invitations for solver", async (t) => {
  const invitations = await invitationService.getInvitationsByAccountId(2);
  
  t.is(invitations.length, 2);
  t.true(invitations.some(inv => inv.id === 1 && inv.toSolver === 2));
  t.true(invitations.some(inv => inv.id === 3 && inv.fromGamemaster === 2));
});

test("getInvitationsByAccountId returns empty array for account with no invitations", async (t) => {
  const invitations = await invitationService.getInvitationsByAccountId(999);
  
  t.is(invitations.length, 0);
});

test("getInvitationsByAccountId handles string accountId", async (t) => {
  const invitations = await invitationService.getInvitationsByAccountId("1");
  
  t.is(invitations.length, 3);
});

// ===== getInvitationById =====
test("getInvitationById returns invitation by id", async (t) => {
  const invitation = await invitationService.getInvitationById(1);
  
  t.is(invitation.id, 1);
  t.is(invitation.fromGamemaster, 1);
  t.is(invitation.toSolver, 2);
  t.is(invitation.storyId, 1);
  t.is(invitation.status, INVITATION_STATUS.PENDING);
});

test("getInvitationById throws NotFoundError for non-existent invitation", async (t) => {
  const error = await t.throwsAsync(
    async () => await invitationService.getInvitationById(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Invitation not found");
});

// ===== getInvitationsByGamemasterId =====
test("getInvitationsByGamemasterId returns invitations from gamemaster", async (t) => {
  const invitations = await invitationService.getInvitationsByGamemasterId(1);
  
  t.is(invitations.length, 2);
  t.true(invitations.every(inv => inv.fromGamemaster === 1));
  t.is(invitations[0].id, 1);
  t.is(invitations[1].id, 2);
});

test("getInvitationsByGamemasterId returns empty array for gamemaster with no invitations", async (t) => {
  const invitations = await invitationService.getInvitationsByGamemasterId(999);
  
  t.is(invitations.length, 0);
});

test("getInvitationsByGamemasterId handles string gamemasterId", async (t) => {
  const invitations = await invitationService.getInvitationsByGamemasterId("2");
  
  t.is(invitations.length, 1);
  t.is(invitations[0].id, 3);
});

// ===== getInvitationsBySolverId =====
test("getInvitationsBySolverId returns invitations to solver", async (t) => {
  const invitations = await invitationService.getInvitationsBySolverId(2);
  
  t.is(invitations.length, 1);
  t.is(invitations[0].id, 1);
  t.is(invitations[0].toSolver, 2);
});

test("getInvitationsBySolverId returns empty array for solver with no invitations", async (t) => {
  const invitations = await invitationService.getInvitationsBySolverId(999);
  
  t.is(invitations.length, 0);
});

test("getInvitationsBySolverId handles string solverId", async (t) => {
  const invitations = await invitationService.getInvitationsBySolverId("3");
  
  t.is(invitations.length, 1);
  t.is(invitations[0].id, 2);
});

// ===== createInvitation =====
test("createInvitation creates new invitation with correct data", async (t) => {
  const invitationData = {
    fromGamemaster: 3,
    toSolver: 4,
    storyId: 5
  };
  
  const newInvitation = await invitationService.createInvitation(invitationData);
  
  t.is(newInvitation.id, 999);
  t.is(newInvitation._id, "999");
  t.is(newInvitation.fromGamemaster, 3);
  t.is(newInvitation.toSolver, 4);
  t.is(newInvitation.storyId, 5);
  t.is(newInvitation.status, INVITATION_STATUS.PENDING);
  t.is(newInvitation.respondedAt, null);
});

test("createInvitation adds invitation to mockInvitations array", async (t) => {
  const initialLength = mockInvitations.length;
  
  await invitationService.createInvitation({
    fromGamemaster: 5,
    toSolver: 6,
    storyId: 7
  });
  
  t.is(mockInvitations.length, initialLength + 1);
  t.is(mockInvitations[mockInvitations.length - 1].fromGamemaster, 5);
});

// ===== updateInvitationStatus =====
test("updateInvitationStatus updates status successfully", async (t) => {
  const updatedInvitation = await invitationService.updateInvitationStatus(1, INVITATION_STATUS.ACCEPTED);
  
  t.is(updatedInvitation.id, 1);
  t.is(updatedInvitation.status, INVITATION_STATUS.ACCEPTED);
  t.truthy(updatedInvitation.respondedAt);
  t.true(updatedInvitation.respondedAt instanceof Date);
});

test("updateInvitationStatus persists changes in mockInvitations", async (t) => {
  await invitationService.updateInvitationStatus(1, INVITATION_STATUS.REJECTED);
  
  const invitation = mockInvitations.find(inv => inv.id === 1);
  t.is(invitation.status, INVITATION_STATUS.REJECTED);
  t.truthy(invitation.respondedAt);
});

test("updateInvitationStatus throws NotFoundError for non-existent invitation", async (t) => {
  const error = await t.throwsAsync(
    async () => await invitationService.updateInvitationStatus(999, INVITATION_STATUS.ACCEPTED),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Invitation not found");
});

// ===== acceptInvitation =====
test("acceptInvitation sets status to ACCEPTED", async (t) => {
  const acceptedInvitation = await invitationService.acceptInvitation(1);
  
  t.is(acceptedInvitation.id, 1);
  t.is(acceptedInvitation.status, INVITATION_STATUS.ACCEPTED);
  t.truthy(acceptedInvitation.respondedAt);
});

test("acceptInvitation persists in mockInvitations", async (t) => {
  await invitationService.acceptInvitation(1);
  
  const invitation = mockInvitations.find(inv => inv.id === 1);
  t.is(invitation.status, INVITATION_STATUS.ACCEPTED);
});

test("acceptInvitation throws NotFoundError for non-existent invitation", async (t) => {
  const error = await t.throwsAsync(
    async () => await invitationService.acceptInvitation(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Invitation not found");
});

// ===== rejectInvitation =====
test("rejectInvitation sets status to REJECTED", async (t) => {
  const rejectedInvitation = await invitationService.rejectInvitation(1);
  
  t.is(rejectedInvitation.id, 1);
  t.is(rejectedInvitation.status, INVITATION_STATUS.REJECTED);
  t.truthy(rejectedInvitation.respondedAt);
});

test("rejectInvitation persists in mockInvitations", async (t) => {
  await invitationService.rejectInvitation(2);
  
  const invitation = mockInvitations.find(inv => inv.id === 2);
  t.is(invitation.status, INVITATION_STATUS.REJECTED);
});

test("rejectInvitation throws NotFoundError for non-existent invitation", async (t) => {
  const error = await t.throwsAsync(
    async () => await invitationService.rejectInvitation(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Invitation not found");
});

// ===== deleteInvitation =====
test("deleteInvitation deletes invitation successfully", async (t) => {
  const initialLength = mockInvitations.length;
  
  await invitationService.deleteInvitation(1);
  
  t.is(mockInvitations.length, initialLength - 1);
  const invitation = mockInvitations.find(inv => inv.id === 1);
  t.is(invitation, undefined);
});

test("deleteInvitation removes correct invitation from array", async (t) => {
  await invitationService.deleteInvitation(2);
  
  const invitation = mockInvitations.find(inv => inv.id === 2);
  t.is(invitation, undefined);
  
  // Other invitations should still exist
  t.truthy(mockInvitations.find(inv => inv.id === 1));
  t.truthy(mockInvitations.find(inv => inv.id === 3));
});

test("deleteInvitation throws NotFoundError for non-existent invitation", async (t) => {
  const error = await t.throwsAsync(
    async () => await invitationService.deleteInvitation(999),
    { instanceOf: NotFoundError }
  );
  
  t.is(error.message, "Invitation not found");
});
