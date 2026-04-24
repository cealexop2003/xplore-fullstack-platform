/**
 * E2E Test: Solver Answers Riddle Successfully - Complete Flow (Happy Path)
 * 
 * This test covers the complete solver flow:
 * 1. Start from Story Panel page (authenticated as solver)
 * 2. View story panel with riddle
 * 3. Click "Answer Riddle" button
 * 4. Navigate to Answer Riddle page
 * 5. Submit correct answer
 * 6. Verify Correct Answer modal appears
 * 7. Continue to next panel
 * 
 * Prerequisites:
 * - Backend server must be running on http://localhost:3000
 * - Test account (id: 1) must exist in database
 * - At least one story with panels and riddles must exist
 */

describe('Solver Answer Riddle - Complete Story Flow', () => {
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  let testAccountId = 1;
  let testStoryId;
  let testPanels;
  let testRiddle;
  
  const testSolver = {
    id: 1,
    email: 'solver@test.com',
    role: 'solver',
    name: 'Test Solver'
  };

  before(() => {
    // Get real test data from backend
    cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story`)
      .then((response) => {
        expect(response.status).to.eq(200);
        
        // Handle response format - could be array or { data: array }
        const stories = Array.isArray(response.body) ? response.body : response.body.data;
        expect(stories).to.have.length.greaterThan(0);
        testStoryId = stories[0].id;
        
        cy.log(`✅ Using story ID: ${testStoryId}`);
        
        // Get panels for the story
        return cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story/${testStoryId}/panel`);
      })
      .then((response) => {
        expect(response.status).to.eq(200);
        
        // Handle response format
        testPanels = Array.isArray(response.body) ? response.body : response.body.data;
        expect(testPanels).to.have.length.greaterThan(0);
        
        cy.log(`✅ Found ${testPanels.length} panels`);
        cy.log(`First panel: ${testPanels[0].title}`);
        
        // Get riddles for the story
        return cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story/${testStoryId}/riddle`);
      })
      .then((response) => {
        expect(response.status).to.eq(200);
        
        // Handle response format
        const riddles = Array.isArray(response.body) ? response.body : response.body.data;
        expect(riddles).to.have.length.greaterThan(0);
        
        testRiddle = riddles[0];
        
        cy.log(`✅ Using riddle ID: ${testRiddle.id}`);
        cy.log(`Riddle content: ${testRiddle.riddle_content || testRiddle.riddleContent}`);
        cy.log(`Correct answer: ${testRiddle.correct_answer || testRiddle.correctAnswer}`);
      });
  });

  beforeEach(() => {
    // Visit home page first to set up localStorage
    cy.visit(`${FRONTEND_URL}/`);
    
    cy.window().then((win) => {
      win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-solver-token'));
      win.localStorage.setItem('xplore_user_data', JSON.stringify(testSolver));
    });

    // Mock answer submission endpoint - always return success for happy path
    cy.intercept('POST', `${BACKEND_URL}/api/account/${testAccountId}/story/${testStoryId}/riddle/*/answer`, {
      statusCode: 200,
      body: {
        success: true,
        isCorrect: true,
        correct: true,
        message: 'Correct answer!'
      }
    }).as('submitAnswer');

    // Navigate to story panel page (backend will provide real data)
    cy.visit(`${FRONTEND_URL}/story/${testStoryId}/panel`);
    
    // Wait for page to load with real backend data
    cy.get('.story-panel-page', { timeout: 10000 }).should('be.visible');
  });

  it('solver-answer-riddle-happy', () => {
    // Step 1: Verify we're on the Story Panel page with real backend data
    cy.log('Step 1: Verify Story Panel page loaded with real data');
    cy.get('.story-panel-page').should('be.visible');
    cy.contains(/Panel \d+ of \d+/).should('be.visible');
    
    // Step 2: Wait for riddles to load and ver
    // ify "Solve This Riddle" button appears
    cy.log('Step 2: Verify riddle loaded on panel');
    cy.contains('button', 'Solve This Riddle', { timeout: 10000 }).should('be.visible');
    
    // Step 3: Click "Solve This Riddle" button
    cy.log('Step 3: Click Solve This Riddle button');
    cy.contains('button', 'Solve This Riddle').click();
    
    // Step 4: Verify we're on the Answer Riddle page
    cy.log('Step 4: Verify Answer Riddle page loaded');
    cy.url().should('include', '/riddle/');
    cy.get('.answer-riddle-page', { timeout: 10000 }).should('be.visible');
    
    // Wait for riddle content to load
    cy.get('textarea[name="riddleContent"], .riddle-content', { timeout: 10000 }).should('exist');
    
    // Step 5: Fill in the correct answer (using real backend data)
    cy.log('Step 5: Fill in correct answer from real backend data');
    const correctAnswer = testRiddle.correct_answer || testRiddle.correctAnswer;
    cy.log(`Using correct answer: ${correctAnswer}`);
    cy.get('input[type="text"], textarea').first()
      .should('be.visible')
      .clear()
      .type(correctAnswer);
    
    // Step 6: Submit the answer
    cy.log('Step 6: Submit answer');
    cy.contains('button', /Submit Answer|Submit/i).click();
    
    // Wait for answer submission
    cy.wait('@submitAnswer').then((interception) => {
      expect(interception.response.statusCode).to.equal(200);
      expect(interception.response.body.isCorrect).to.be.true;
    });
    
    // Step 7: Verify Correct Answer modal appears
    cy.log('Step 7: Verify Correct Answer modal appears');
    cy.get('.correct-answer-modal', { timeout: 10000 }).should('be.visible');
    cy.contains('Congratulations').should('be.visible');
    cy.contains('successfully solved the riddle').should('be.visible');
    
    // Step 8: Click Continue button in modal
    cy.log('Step 8: Click Continue button');
    cy.get('.correct-answer-modal').within(() => {
      cy.contains('button', 'Continue').click();
    });
    
    // Step 9: Verify we're back on Story Panel page (next panel)
    cy.log('Step 9: Verify returned to Story Panel page');
    cy.url().should('include', `/story/${testStoryId}/panel`);
    cy.get('.story-panel-page').should('be.visible');
    
    cy.log('✅ Test complete - Riddle answered correctly and modal displayed');
  });

  it('solver-answer-riddle-happy-with-hint', () => {
    // Navigate to answer riddle page
    cy.log('Quick navigation to Answer Riddle page with real data');
    cy.contains('button', 'Solve This Riddle').click();
    
    // Request a hint
    cy.log('Request hint before answering');
    cy.contains('button', /Get.*Hint|Hint/i).click();
    
    // Verify hint modal appears with real hint content
    cy.get('.hint-modal, .modal', { timeout: 10000 }).should('be.visible');
    const hints = testRiddle.hints || [];
    if (hints.length > 0) {
      const firstHintContent = hints[0].hint_content || hints[0].hintContent || hints[0];
      cy.contains(firstHintContent.substring(0, 15)).should('be.visible');
    }
    
    // Close hint modal
    cy.get('.hint-modal, .modal').within(() => {
      cy.contains('button', /Close|Got it/i).click();
    });
    
    // Submit correct answer from real backend data
    const correctAnswer = testRiddle.correct_answer || testRiddle.correctAnswer;
    cy.get('input[type="text"], textarea').first()
      .clear()
      .type(correctAnswer);
    
    cy.contains('button', /Submit Answer|Submit/i).click();
    cy.wait('@submitAnswer');
    
    // Verify success modal
    cy.get('.correct-answer-modal').should('be.visible');
    cy.contains('Congratulations').should('be.visible');
    
    cy.log('✅ Test complete - Hint used and riddle answered correctly');
  });
});
