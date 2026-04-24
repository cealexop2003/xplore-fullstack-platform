/**
 * Mock data for the application
 * Used when MongoDB connection is not available
 */

import bcrypt from 'bcryptjs';

// Helper to hash passwords synchronously for mock data
const hashPassword = (password) => {
  return bcrypt.hashSync(password, 10);
};

/**
 * Mock Accounts
 */
export const mockAccounts = [
  {
    id: 1,
    name: 'Alexandra GameMaster',
    username: 'alexandra_gm',
    email: 'alexandra@xplore.com',
    password: hashPassword('password123'),
    role: 'gamemaster',
    exists: true,
    chosenStory: 1,
    invitedSolvers: [3, 4],
    usedHints: 0,
    invited: false,
    _id: '507f1f77bcf86cd799439011'
  },
  {
    id: 2,
    name: 'Dimitris Master',
    username: 'dimitris_master',
    email: 'dimitris@xplore.com',
    password: hashPassword('password123'),
    role: 'gamemaster',
    exists: true,
    chosenStory: 2,
    invitedSolvers: [5],
    usedHints: 0,
    invited: false,
    _id: '507f1f77bcf86cd799439012'
  },
  {
    id: 3,
    name: 'Elena Solver',
    username: 'elena_solver',
    email: 'elena@xplore.com',
    password: hashPassword('password123'),
    role: 'solver',
    exists: true,
    chosenStory: 1,
    invitedSolvers: [],
    usedHints: 2,
    invited: true,
    _id: '507f1f77bcf86cd799439013'
  },
  {
    id: 4,
    name: 'Nikos Solver',
    username: 'nikos_solver',
    email: 'nikos@xplore.com',
    password: hashPassword('password123'),
    role: 'solver',
    exists: true,
    chosenStory: 1,
    invitedSolvers: [],
    usedHints: 1,
    invited: true,
    _id: '507f1f77bcf86cd799439014'
  },
  {
    id: 5,
    name: 'Maria Solver',
    username: 'maria_solver',
    email: 'maria@xplore.com',
    password: hashPassword('password123'),
    role: 'solver',
    exists: true,
    chosenStory: 2,
    invitedSolvers: [],
    usedHints: 0,
    invited: true,
    _id: '507f1f77bcf86cd799439015'
  }
];

/**
 * Mock Stories
 */
export const mockStories = [
  {
    id: 1,
    title: 'The Mystery of Mr. X',
    chosen: true,
    description: 'A thrilling detective story where students must solve the mystery of who killed Mr. X using logic and deduction.',
    difficulty: 'medium',
    isActive: true,
    panels: [1, 2, 3, 4, 5],
    riddles: [1, 2, 3],
    _id: '507f1f77bcf86cd799439021'
  },
  {
    id: 2,
    title: 'The Ancient Greek Oracle',
    chosen: false,
    description: 'Journey through ancient Greece solving mathematical riddles to unlock the secrets of the Oracle of Delphi.',
    difficulty: 'hard',
    isActive: true,
    panels: [6, 7, 8, 9],
    riddles: [4, 5],
    _id: '507f1f77bcf86cd799439022'
  },
  {
    id: 3,
    title: 'The Science Lab Mystery',
    chosen: false,
    description: 'Help solve science-based puzzles to discover what happened in the mysterious laboratory incident.',
    difficulty: 'easy',
    isActive: true,
    panels: [10, 11, 12],
    riddles: [6],
    _id: '507f1f77bcf86cd799439023'
  }
];

/**
 * Mock Panels
 */
export const mockPanels = [
  { id: 1, storyId: 1, content: 'It was a dark and stormy night when Mr. X was found...', contentType: 'text', order: 1, imageUrl: null, _id: '507f1f77bcf86cd799439031' },
  { id: 2, storyId: 1, content: 'The detective arrived at the scene to investigate...', contentType: 'text', order: 2, imageUrl: null, _id: '507f1f77bcf86cd799439032' },
  { id: 3, storyId: 1, content: 'Three suspects were identified at the mansion...', contentType: 'text', order: 3, imageUrl: null, _id: '507f1f77bcf86cd799439033' },
  { id: 4, storyId: 1, content: 'Clues were scattered throughout the study...', contentType: 'text', order: 4, imageUrl: null, _id: '507f1f77bcf86cd799439034' },
  { id: 5, storyId: 1, content: 'The final revelation awaits...', contentType: 'text', order: 5, imageUrl: null, _id: '507f1f77bcf86cd799439035' },
  { id: 6, storyId: 2, content: 'The ancient temple stands before you...', contentType: 'text', order: 1, imageUrl: null, _id: '507f1f77bcf86cd799439036' },
  { id: 7, storyId: 2, content: 'The Oracle speaks in riddles...', contentType: 'text', order: 2, imageUrl: null, _id: '507f1f77bcf86cd799439037' },
  { id: 8, storyId: 2, content: 'Mathematical symbols cover the walls...', contentType: 'text', order: 3, imageUrl: null, _id: '507f1f77bcf86cd799439038' },
  { id: 9, storyId: 2, content: 'The final chamber reveals the truth...', contentType: 'text', order: 4, imageUrl: null, _id: '507f1f77bcf86cd799439039' },
  { id: 10, storyId: 3, content: 'The laboratory is in chaos...', contentType: 'text', order: 1, imageUrl: null, _id: '507f1f77bcf86cd799439040' },
  { id: 11, storyId: 3, content: 'Chemical formulas provide clues...', contentType: 'text', order: 2, imageUrl: null, _id: '507f1f77bcf86cd799439041' },
  { id: 12, storyId: 3, content: 'The experiment results tell a story...', contentType: 'text', order: 3, imageUrl: null, _id: '507f1f77bcf86cd799439042' }
];

/**
 * Mock Riddles
 */
export const mockRiddles = [
  {
    id: 1,
    storyId: 1,
    riddleType: 'default',
    riddleContent: 'I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?',
    correctAnswer: 'echo',
    answered: false,
    hints: ['Think about sound', 'It repeats what you say', 'Mountains and caves have these'],
    difficulty: 'medium',
    order: 1,
    _id: '507f1f77bcf86cd799439051'
  },
  {
    id: 2,
    storyId: 1,
    riddleType: 'default',
    riddleContent: 'The more you take, the more you leave behind. What am I?',
    correctAnswer: 'footsteps',
    answered: false,
    hints: ['Think about walking', 'They mark your path', 'You create them as you move'],
    difficulty: 'easy',
    order: 2,
    _id: '507f1f77bcf86cd799439052'
  },
  {
    id: 3,
    storyId: 1,
    riddleType: 'custom',
    riddleContent: 'In the study, there are three people: the butler, the maid, and the cook. Who committed the crime if the butler was cleaning the windows, the maid was dusting upstairs, and the cook was preparing dinner?',
    correctAnswer: 'butler',
    answered: false,
    hints: ['Consider the weather', 'It was stormy that night', 'Who could not be doing their stated task?'],
    difficulty: 'hard',
    order: 3,
    _id: '507f1f77bcf86cd799439053'
  },
  {
    id: 4,
    storyId: 2,
    riddleType: 'database',
    riddleContent: 'What is the value of π (pi) to two decimal places?',
    correctAnswer: '3.14',
    answered: false,
    hints: ['It is a famous mathematical constant', 'Related to circles', 'Starts with 3'],
    difficulty: 'easy',
    order: 1,
    _id: '507f1f77bcf86cd799439054'
  },
  {
    id: 5,
    storyId: 2,
    riddleType: 'default',
    riddleContent: 'If 2x + 3 = 11, what is the value of x?',
    correctAnswer: '4',
    answered: false,
    hints: ['Subtract 3 from both sides first', 'Then divide by 2', 'The answer is a single digit'],
    difficulty: 'medium',
    order: 2,
    _id: '507f1f77bcf86cd799439055'
  },
  {
    id: 6,
    storyId: 3,
    riddleType: 'default',
    riddleContent: 'What is the chemical symbol for water?',
    correctAnswer: 'H2O',
    answered: false,
    hints: ['It has hydrogen', 'And oxygen', 'Two hydrogen atoms and one oxygen'],
    difficulty: 'easy',
    order: 1,
    _id: '507f1f77bcf86cd799439056'
  }
];

/**
 * Mock Answers
 */
export const mockAnswers = [
  {
    id: 1,
    riddleId: 1,
    solverId: 3,
    answerText: 'echo',
    isCorrect: true,
    attemptNumber: 1,
    hintsUsed: 0,
    timeTaken: 45,
    _id: '507f1f77bcf86cd799439061'
  },
  {
    id: 2,
    riddleId: 1,
    solverId: 4,
    answerText: 'sound',
    isCorrect: false,
    attemptNumber: 1,
    hintsUsed: 1,
    timeTaken: 60,
    _id: '507f1f77bcf86cd799439062'
  },
  {
    id: 3,
    riddleId: 2,
    solverId: 3,
    answerText: 'footsteps',
    isCorrect: true,
    attemptNumber: 1,
    hintsUsed: 0,
    timeTaken: 30,
    _id: '507f1f77bcf86cd799439063'
  },
  {
    id: 4,
    riddleId: 4,
    solverId: 5,
    answerText: '3.14',
    isCorrect: true,
    attemptNumber: 1,
    hintsUsed: 0,
    timeTaken: 20,
    _id: '507f1f77bcf86cd799439064'
  }
];

/**
 * Mock Hints
 */
export const mockHints = [
  {
    id: 1,
    riddleId: 1,
    hintContent: 'Think about sound and how it bounces back',
    accepted: true,
    order: 1,
    difficulty: 'subtle',
    usedBy: [4],
    _id: '507f1f77bcf86cd799439071'
  },
  {
    id: 2,
    riddleId: 1,
    hintContent: 'It repeats what you say in empty spaces',
    accepted: false,
    order: 2,
    difficulty: 'moderate',
    usedBy: [],
    _id: '507f1f77bcf86cd799439072'
  },
  {
    id: 3,
    riddleId: 2,
    hintContent: 'Every step you take creates these',
    accepted: false,
    order: 1,
    difficulty: 'obvious',
    usedBy: [],
    _id: '507f1f77bcf86cd799439073'
  },
  {
    id: 4,
    riddleId: 3,
    hintContent: 'Consider the weather conditions mentioned earlier',
    accepted: true,
    order: 1,
    difficulty: 'subtle',
    usedBy: [3],
    _id: '507f1f77bcf86cd799439074'
  }
];

/**
 * Mock Invitations
 */
export const mockInvitations = [
  {
    id: 1,
    fromGamemaster: 1,
    toSolver: 3,
    storyId: 1,
    status: 'ACCEPTED',
    message: 'Join me in solving The Mystery of Mr. X!',
    respondedAt: new Date('2024-11-10'),
    _id: '507f1f77bcf86cd799439081'
  },
  {
    id: 2,
    fromGamemaster: 1,
    toSolver: 4,
    storyId: 1,
    status: 'ACCEPTED',
    message: 'I think you will enjoy this mystery story!',
    respondedAt: new Date('2024-11-11'),
    _id: '507f1f77bcf86cd799439082'
  },
  {
    id: 3,
    fromGamemaster: 2,
    toSolver: 5,
    storyId: 2,
    status: 'PENDING',
    message: 'Challenge yourself with Ancient Greek mathematics!',
    respondedAt: null,
    _id: '507f1f77bcf86cd799439083'
  }
];

/**
 * Get all mock data
 */
export const getAllMockData = () => {
  return {
    accounts: mockAccounts,
    stories: mockStories,
    panels: mockPanels,
    riddles: mockRiddles,
    answers: mockAnswers,
    hints: mockHints,
    invitations: mockInvitations
  };
};

export default {
  mockAccounts,
  mockStories,
  mockPanels,
  mockRiddles,
  mockAnswers,
  mockHints,
  mockInvitations,
  getAllMockData
};
