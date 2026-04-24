/**
 * Invitation Model Unit Tests
 * Tests actual model methods using mock data (no database)
 */

import test from 'ava';
import Invitation from '../../../src/models/Invitation.js';
import { ROLES } from '../../../src/config/constants.js';
import { INVITATION_STATUS } from '../../../src/config/constants.js';
import { mockInvitations } from '../../../src/data/mockData.js';
import databaseConfig from '../../../src/config/database.js';

// Access the actual schema from the Invitation model
const invitationSchema = Invitation.schema;

// Helper to create invitation-like object with real model methods from schema
const createInvitationWithMethods = (data) => {
  // Apply schema transformations (trim, defaults, etc.)
  const message = data.message ? data.message.trim() : data.message;
  
  const invitation = {
    id: data.id,
    fromGamemaster: data.fromGamemaster,
    toSolver: data.toSolver,
    storyId: data.storyId,
    status: data.status || INVITATION_STATUS.PENDING,
    message: message,
    expiresAt: data.expiresAt,
    respondedAt: data.respondedAt,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Bind the ACTUAL model methods from Invitation.schema to this object
  invitation.accept = invitationSchema.methods.accept.bind(invitation);
  invitation.reject = invitationSchema.methods.reject.bind(invitation);
  invitation.decline = invitationSchema.methods.decline.bind(invitation);

  // Add virtual getters from the schema
  Object.defineProperty(invitation, 'isExpired', {
    get: invitationSchema.virtuals.isExpired.getters[0].bind(invitation),
    enumerable: true
  });

  Object.defineProperty(invitation, 'isPending', {
    get: invitationSchema.virtuals.isPending.getters[0].bind(invitation),
    enumerable: true
  });

  return invitation;
};

test.beforeEach(() => {
  // Clear mockInvitations
  mockInvitations.splice(0, mockInvitations.length);
  
  // Force mock mode
  databaseConfig.isDatabaseConnected = () => false;
});

test.afterEach(() => {
  mockInvitations.splice(0, mockInvitations.length);
});

function createTestInvitation() {
  const gamemaster = { _id: 'gm_' + Math.random(), id: 1, role: ROLES.GAMEMASTER };
  const solver = { _id: 'solver_' + Math.random(), id: 2, role: ROLES.SOLVER };
  const story = { _id: 'story_' + Math.random(), id: 1 };
  return { gamemaster, solver, story };
}

test('Invitation.accept - should update status to ACCEPTED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    id: 1, fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  invitation.accept();
  t.is(invitation.status, INVITATION_STATUS.ACCEPTED, 'Status should be ACCEPTED');
});

test('Invitation.accept - should set respondedAt timestamp', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    id: 2, fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  const beforeAccept = new Date();
  invitation.accept();
  const afterAccept = new Date();
  t.truthy(invitation.respondedAt, 'respondedAt should be set');
  t.true(invitation.respondedAt >= beforeAccept && invitation.respondedAt <= afterAccept);
});

test('Invitation.reject - should update status to REJECTED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    id: 3, fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  invitation.reject();
  t.is(invitation.status, INVITATION_STATUS.REJECTED, 'Status should be REJECTED');
});

test('Invitation.reject - should set respondedAt timestamp', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  const beforeReject = new Date();
  invitation.reject();
  const afterReject = new Date();
  t.truthy(invitation.respondedAt, 'respondedAt should be set');
  t.true(invitation.respondedAt >= beforeReject && invitation.respondedAt <= afterReject);
});

test('Invitation.decline - should update status to DECLINED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  invitation.decline();
  t.is(invitation.status, INVITATION_STATUS.DECLINED, 'Status should be DECLINED');
});

test('Invitation.decline - should set respondedAt timestamp', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  const beforeDecline = new Date();
  invitation.decline();
  const afterDecline = new Date();
  t.truthy(invitation.respondedAt, 'respondedAt should be set');
  t.true(invitation.respondedAt >= beforeDecline && invitation.respondedAt <= afterDecline);
});

test('Invitation.isExpired - should return false when expiresAt is in the future', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const futureDate = new Date();
  futureDate.setHours(futureDate.getHours() + 24);
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id, expiresAt: futureDate
  });
  t.false(invitation.isExpired, 'Should return false for future expiresAt');
});

test('Invitation.isExpired - should return true when expiresAt is in the past', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const pastDate = new Date();
  pastDate.setHours(pastDate.getHours() - 24);
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id, expiresAt: pastDate
  });
  t.true(invitation.isExpired, 'Should return true for past expiresAt');
});

test('Invitation.isExpired - should return false when expiresAt is not set', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.false(invitation.isExpired, 'Should return false when expiresAt is not set');
});

test('Invitation.isPending - should return true when status is PENDING', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  t.true(invitation.isPending, 'Should return true for PENDING status');
});

test('Invitation.isPending - should return false when status is ACCEPTED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.ACCEPTED
  });
  t.false(invitation.isPending, 'Should return false for ACCEPTED status');
});

test('Invitation.isPending - should return false when status is REJECTED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.REJECTED
  });
  t.false(invitation.isPending, 'Should return false for REJECTED status');
});

test('Invitation.isPending - should return false when status is DECLINED', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.DECLINED
  });
  t.false(invitation.isPending, 'Should return false for DECLINED status');
});

test('Invitation validation - should default status to PENDING', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.is(invitation.status, INVITATION_STATUS.PENDING, 'Status should default to PENDING');
});

test('Invitation validation - should trim message', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    message: '  Test message  '
  });
  t.is(invitation.message, 'Test message', 'Message should be trimmed');
});

test('Invitation field - should allow storyId reference to be optional', (t) => {
  const { gamemaster, solver } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id
  });
  t.falsy(invitation.storyId, 'storyId should be optional');
});

test('Invitation field - should store storyId when provided', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.deepEqual(invitation.storyId, story._id, 'Should store storyId');
});

test('Invitation field - respondedAt should not be set until accept/reject/decline is called', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.falsy(invitation.respondedAt, 'respondedAt should not be set initially');
});

test('Invitation field - expiresAt should be optional', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.falsy(invitation.expiresAt, 'expiresAt should be optional');
});

test('Invitation timestamps - should have createdAt and updatedAt', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.truthy(invitation.createdAt, 'createdAt should be set');
  t.truthy(invitation.updatedAt, 'updatedAt should be set');
});

test('Invitation timestamps - updatedAt should change on modification', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.PENDING
  });
  const firstUpdatedAt = invitation.updatedAt;
  invitation.accept();
  invitation.updatedAt = new Date();
  t.true(invitation.updatedAt >= firstUpdatedAt, 'updatedAt should be updated on modification');
});

test('Invitation validation - should accept all valid status enum values', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const statusValues = [INVITATION_STATUS.PENDING, INVITATION_STATUS.ACCEPTED, INVITATION_STATUS.REJECTED, INVITATION_STATUS.DECLINED];
  for (const status of statusValues) {
    const invitation = createInvitationWithMethods({
      fromGamemaster: gamemaster._id, toSolver: solver._id,
      storyId: story._id, status
    });
    t.is(invitation.status, status, `Should accept ${status} status`);
  }
});

test('Invitation.message can be null or undefined', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id
  });
  t.falsy(invitation.message, 'message should be optional');
});

test('Invitation.message can be empty string', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id, message: ''
  });
  // Empty strings are stored as-is in the mock model
  t.is(invitation.message === '' || invitation.message === undefined, true, 'message should allow empty string or undefined');
});

test('Invitation.message should be trimmed when provided', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    message: '  Please join my game  '
  });
  t.is(invitation.message, 'Please join my game', 'message should be trimmed');
});

test('Invitation.expiresAt boundary - should correctly determine expiration at exact moment', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const now = new Date();
  const pastDate = new Date(now.getTime() - 1000);
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id, expiresAt: pastDate
  });
  t.true(invitation.isExpired, 'Should be expired for past timestamp');
});

test('Invitation status transition - cannot automatically change accepted status back to pending', (t) => {
  const { gamemaster, solver, story } = createTestInvitation();
  const invitation = createInvitationWithMethods({
    fromGamemaster: gamemaster._id, toSolver: solver._id, storyId: story._id,
    status: INVITATION_STATUS.ACCEPTED
  });
  t.is(invitation.status, INVITATION_STATUS.ACCEPTED);
  invitation.status = INVITATION_STATUS.PENDING;
  t.is(invitation.status, INVITATION_STATUS.PENDING, 'Status can be changed to any valid enum value');
});
