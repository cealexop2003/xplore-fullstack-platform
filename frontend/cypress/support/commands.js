// ***********************************************
// Custom commands for Xplore E2E tests
// ***********************************************

/**
 * Custom command to login
 * @param {string} username - The username to login with
 * @param {string} password - The password to login with
 */
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/login');
  cy.get('input[name="username"]').type(username);
  cy.get('input[name="password"]').type(password);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/role-selection');
});

/**
 * Custom command to select role
 * @param {string} role - Either 'solver' or 'gamemaster'
 */
Cypress.Commands.add('selectRole', (role) => {
  cy.contains('button', new RegExp(role, 'i')).click();
});

/**
 * Custom command to select a story
 * @param {number} storyIndex - Index of the story to select (0-based)
 */
Cypress.Commands.add('selectStory', (storyIndex = 0) => {
  cy.get('.story-card').eq(storyIndex).find('button').contains(/start|continue/i).click();
});

/**
 * Custom command to navigate to a panel with riddle
 * Assumes user is already on a story view page
 */
Cypress.Commands.add('navigateToRiddlePanel', () => {
  // Click on the first panel or navigate to next until we find one with a riddle
  cy.get('button').contains(/next|continue/i).click();
});

/**
 * Custom command to answer a riddle
 * @param {string} answer - The answer text
 */
Cypress.Commands.add('answerRiddle', (answer) => {
  cy.get('input[type="text"], textarea').first().type(answer);
  cy.get('button[type="submit"]').click();
});

/**
 * Custom command to verify correct answer modal
 */
Cypress.Commands.add('verifyCorrectAnswerModal', () => {
  cy.get('.correct-answer-modal, [class*="correct"]', { timeout: 5000 })
    .should('be.visible');
  cy.contains(/correct|success|well done/i).should('be.visible');
});

/**
 * Custom command to verify incorrect answer modal
 */
Cypress.Commands.add('verifyIncorrectAnswerModal', () => {
  cy.get('.incorrect-answer-modal, [class*="incorrect"]', { timeout: 5000 })
    .should('be.visible');
  cy.contains(/incorrect|wrong|try again/i).should('be.visible');
});

/**
 * Custom command to navigate to answer page with injected riddle data
 * @param {object} config - Configuration object
 * @param {string} config.frontendUrl - Frontend URL
 * @param {object} config.mockUser - Mock user object
 * @param {object} config.testRiddleData - Riddle data from backend
 * @param {object} config.testStoryData - Story data from backend
 * @param {string} config.inputSelector - Selector for the input field (optional)
 */
Cypress.Commands.add('setupAnswerPage', ({ frontendUrl, mockUser, testRiddleData, testStoryData, inputSelector = 'input[name="answer"], input[type="text"], textarea' }) => {
  // Navigate to home with auth
  cy.visit(frontendUrl, {
    onBeforeLoad(win) {
      win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
      win.localStorage.setItem('xplore_user_data', JSON.stringify(mockUser));
    }
  });
  
  // Navigate to answer page with injected real backend data
  cy.visit(`${frontendUrl}/riddle/${testRiddleData.id}/answer`, {
    onBeforeLoad(win) {
      // Inject REAL riddle data from backend
      win.__CYPRESS_RIDDLE_STATE__ = {
        riddle: {
          id: testRiddleData.id,
          riddleContent: testRiddleData.riddleContent,
          correctAnswer: testRiddleData.correctAnswer,
          hints: testRiddleData.hints || [],
          riddle_type: testRiddleData.riddleType || 'default'
        },
        storyId: testStoryData.id,
        currentPanelIndex: 0,
        returnPath: `/story/${testStoryData.id}`
      };
    }
  });
  
  // Wait for answer page to load
  cy.get(inputSelector, { timeout: 10000 }).should('be.visible');
});

// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Custom command to visit Answer Riddle Page with state
Cypress.Commands.add('visitAnswerPage', (riddleData) => {
  // Set authentication in localStorage
  cy.window().then((win) => {
    win.localStorage.setItem('xplore_auth_token', 'mock-token-123');
    win.localStorage.setItem('xplore_user_data', JSON.stringify({
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'solver'
    }));
  });

  // Visit the answer page directly with onBeforeLoad to inject state
  cy.visit(`/riddle/${riddleData.riddle.id}/answer`, {
    onBeforeLoad(win) {
      // Mock React Router's location.state by intercepting the useLocation hook
      const originalPushState = win.history.pushState.bind(win.history);
      const originalReplaceState = win.history.replaceState.bind(win.history);
      
      // Override pushState to always include our riddle data
      win.history.pushState = function(state, title, url) {
        return originalPushState({ ...state, ...riddleData }, title, url);
      };
      
      win.history.replaceState = function(state, title, url) {
        return originalReplaceState({ ...state, ...riddleData }, title, url);
      };
      
      // Set initial state
      originalReplaceState(riddleData, '', win.location.pathname);
    }
  });
});
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
