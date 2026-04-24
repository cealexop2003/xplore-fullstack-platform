/**
 * E2E Test: Answer Input Max Length (Unhappy Path)
 * Tests that the system prevents users from entering more than 25 characters
 * and displays an appropriate warning message
 * 
 * Prerequisites:
 * - Backend server must be accessible (localhost:3000 or deployed URL)
 * - Test account (id: 1) must exist in database
 * - At least one story with riddles must exist
 */

describe('Answer Input Max Length - Unhappy Path', () => {
  // Use environment variables for URLs (supports both local and CI)
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  let testAccountId = 1;
  let testStoryId;
  let testRiddleId;
  let testRiddleData; // Store the full riddle data from backend

  before(() => {
    // Get test data from the real backend
    cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story`)
      .then((response) => {
        expect(response.status).to.eq(200);
        
        // Handle response format - could be array or { data: array }
        const stories = Array.isArray(response.body) ? response.body : response.body.data;
        expect(stories).to.have.length.greaterThan(0);
        testStoryId = stories[0].id;
        
        cy.log(`Using story ID: ${testStoryId}`);
        
        // Get riddles for the story - riddles are not tied to specific panels
        return cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/riddle`);
      })
      .then((response) => {
        expect(response.status).to.eq(200);
        
        // Handle response format
        const riddles = Array.isArray(response.body) ? response.body : response.body.data;
        expect(riddles).to.have.length.greaterThan(0);
        
        // Find first riddle for the story
        const riddleForStory = riddles.find(r => r.storyId === testStoryId);
        
        if (!riddleForStory) {
          // If no riddles for this story, use the first riddle
          testRiddleData = riddles[0];
          cy.log('⚠️ No riddles found for story, using first available riddle');
        } else {
          testRiddleData = riddleForStory;
          cy.log(`Using riddle ID: ${testRiddleData.id}`);
        }
        
        testRiddleId = testRiddleData.id;
        
        // Log the actual riddle data being used
        cy.log('Riddle content:', testRiddleData.riddleContent);
        cy.log('Correct answer:', testRiddleData.correctAnswer);
      });
  });

  beforeEach(() => {
    // Visit home page first to set up localStorage
    cy.visit(`${FRONTEND_URL}/`);
    
    cy.window().then((win) => {
      win.localStorage.setItem('xplore_auth_token', 'mock-token-123');
      win.localStorage.setItem('xplore_user_data', JSON.stringify({
        id: testAccountId,
        username: 'testuser',
        name: 'Test User',
        email: 'test@example.com',
        role: 'solver'
      }));
    });

    // Navigate directly to answer page with REAL riddle data from backend
    cy.visit(`${FRONTEND_URL}/riddle/${testRiddleId}/answer`, {
      onBeforeLoad(win) {
        // Inject REAL riddle data fetched from backend in before() hook
        win.__CYPRESS_RIDDLE_STATE__ = {
          riddle: {
            id: testRiddleData.id,
            riddleContent: testRiddleData.riddleContent,
            correctAnswer: testRiddleData.correctAnswer,
            hints: testRiddleData.hints || [],
            riddle_type: testRiddleData.riddleType || 'default'
          },
          storyId: testStoryId,
          currentPanelIndex: 0,
          returnPath: `/story/${testStoryId}`
        };
      }
    });
    
    // Wait for answer page to load
    cy.get('input[name="answer"]', { timeout: 10000 }).should('be.visible');
  });

  it('should allow typing up to 25 characters', () => {
    const validInput = 'abcdefghijklmnopqrstuv'; // 22 characters
    
    cy.get('input[name="answer"]')
      .clear()
      .type(validInput);

    cy.get('input[name="answer"]').should('have.value', validInput);
    cy.contains(`${validInput.length} / 25 characters`).should('be.visible');
  });

  it('should prevent typing more than 25 characters', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy'; // 25 characters
    const extraCharacters = 'zzz';

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('input[name="answer"]').should('have.value', maxLengthInput);
    cy.contains('25 / 25 characters').should('be.visible');

    cy.get('input[name="answer"]').type(extraCharacters);
    cy.get('input[name="answer"]').should('have.value', maxLengthInput);
  });

  it('should display warning message when reaching 25 character limit', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy'; // 25 characters

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('.max-length-warning')
      .should('be.visible')
      .and('contain', '⚠️ You cannot enter more than 25 characters!');
  });

  it('should hide warning message after 3 seconds', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy';

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('.max-length-warning').should('be.visible');
    cy.wait(3100);
    cy.get('.max-length-warning').should('not.exist');
  });

  it('should show character counter updating in real-time', () => {
    cy.get('input[name="answer"]').clear();
    
    cy.get('input[name="answer"]').type('a');
    cy.contains('1 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('bcde');
    cy.contains('5 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('fghijklmnopqrst');
    cy.contains('20 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('uvwxy');
    cy.contains('25 / 25 characters').should('be.visible');
  });
});
