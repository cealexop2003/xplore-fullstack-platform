/**
 * E2E Test: Gamemaster Create Custom Riddle - Error Handling (Unhappy Path)
 * 
 * This test covers the unhappy path where:
 * 1. Gamemaster navigates to create riddle page
 * 2. Gamemaster attempts to submit form with missing required fields
 * 3. Error messages appear for missing fields
 * 4. Form validation prevents submission
 */

describe('Gamemaster Create Riddle - Missing Required Fields (Unhappy Path)', () => {
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  // Test data - using real backend data
  let testAccountId = 2;
  let testStoryId;
  let testStories = [];

  // Fetch real backend data before all tests
  before(() => {
    cy.log('🔄 Fetching real backend data for unhappy path tests...');
    
    cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story`)
      .then((response) => {
        expect(response.status).to.eq(200);
        testStories = Array.isArray(response.body) ? response.body : response.body.data;
        expect(testStories).to.have.length.greaterThan(0);
        testStoryId = testStories[0].id;
        cy.log(`✅ Using story ID: ${testStoryId}`);
        cy.log(`✅ Story title: ${testStories[0].title}`);
      });
  });

  beforeEach(() => {
    // Set up gamemaster authentication
    const mockGamemaster = {
      id: 2,
      email: 'gamemaster@test.com',
      role: 'gamemaster',
      name: 'Test Gamemaster'
    };
    
    // Visit home page first to initialize
    cy.visit(`${FRONTEND_URL}`, {
      onBeforeLoad(win) {
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-gamemaster-token'));
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockGamemaster));
      }
    });
    
    // Navigate through the flow to create riddle page
    cy.visit(`${FRONTEND_URL}/stories`);
    cy.get('.stories-grid .card').first().within(() => {
      cy.contains('button', 'Start Story').click();
    });
    cy.get('.riddle-option-card').eq(1).within(() => {
      cy.contains('button', 'Select').click();
    });
    
    // Wait for create riddle page to load
    cy.get('.create-riddles-page', { timeout: 10000 }).should('be.visible');
    cy.get('form.create-riddles-form').should('be.visible');
  });

  it('should show error messages when submitting form with all fields empty', () => {
    cy.log('Step 1: Gamemaster is on Create Riddle page');
    cy.get('.create-riddles-header h1').should('contain', 'Create a New Riddle');

    // Step 2: Try to submit empty form
    cy.log('Step 2: Gamemaster clicks submit without filling any fields');
    cy.get('button[type="submit"]').click();

    // Step 3: Verify error messages appear
    cy.log('Step 3: Error messages appear for required fields');
    
    // Check for riddle content error
    cy.get('.form-error').should('contain', 'Riddle content is required');
    
    // Check for correct answer error
    cy.get('.form-error').should('contain', 'Correct answer is required');
    
    // Check for hints error
    cy.get('.form-error').should('contain', 'At least one hint is required');

    // Step 4: Verify form is not submitted (still on same page)
    cy.log('Step 4: Form submission is prevented');
    cy.url().should('include', '/gamemaster/create-riddle');
  });

  it('should show error for missing riddle content only', () => {
    cy.log('Step 1: Fill only correct answer and hint');
    
    // Fill correct answer
    cy.get('input[name="correctAnswer"]').type('Test Answer');
    
    // Fill at least one hint
    cy.get('.hint-input-group input').first().type('This is a hint');

    // Step 2: Try to submit without riddle content
    cy.log('Step 2: Submit form without riddle content');
    cy.get('button[type="submit"]').click();

    // Step 3: Verify only riddle content error appears
    cy.log('Step 3: Error message appears for riddle content');
    cy.get('.form-error').should('contain', 'Riddle content is required');
    
    // Other fields should not have errors
    cy.get('input[name="correctAnswer"]').should('not.have.class', 'error');
  });

  it('should show error for missing correct answer only', () => {
    cy.log('Step 1: Fill only riddle content and hint');
    
    // Fill riddle content
    cy.get('textarea[name="riddleContent"]').type('What has keys but no locks?');
    
    // Fill at least one hint
    cy.get('.hint-input-group input').first().type('You use it every day');

    // Step 2: Try to submit without correct answer
    cy.log('Step 2: Submit form without correct answer');
    cy.get('button[type="submit"]').click();

    // Step 3: Verify only correct answer error appears
    cy.log('Step 3: Error message appears for correct answer');
    cy.get('.form-error').should('contain', 'Correct answer is required');
  });

  it('should show error for missing hints', () => {
    cy.log('Step 1: Fill riddle content and correct answer');
    
    // Fill riddle content
    cy.get('textarea[name="riddleContent"]').type('I speak without a mouth and hear without ears. What am I?');
    
    // Fill correct answer
    cy.get('input[name="correctAnswer"]').type('Echo');

    // Leave hints empty (they start with one empty hint field)

    // Step 2: Try to submit without hints
    cy.log('Step 2: Submit form without any hints');
    cy.get('button[type="submit"]').click();

    // Step 3: Verify hints error appears
    cy.log('Step 3: Error message appears for hints');
    cy.get('.form-error').should('contain', 'At least one hint is required');
  });

  it('should clear error messages when user starts typing', () => {
    cy.log('Step 1: Submit empty form to trigger errors');
    cy.get('button[type="submit"]').click();
    
    // Verify errors appear
    cy.get('.form-error').should('have.length.at.least', 1);

    // Step 2: Start filling riddle content
    cy.log('Step 2: User starts typing in riddle content');
    cy.get('textarea[name="riddleContent"]').type('What am I?');
    
    // Riddle content error should clear
    cy.get('textarea[name="riddleContent"]').siblings('.form-error').should('not.exist');

    // Step 3: Fill correct answer
    cy.log('Step 3: User fills correct answer');
    cy.get('input[name="correctAnswer"]').type('Answer');
    
    // Correct answer error should clear
    cy.get('input[name="correctAnswer"]').parent().find('.form-error').should('not.exist');
  });

  it('should validate hints field correctly', () => {
    cy.log('Step 1: Fill required fields');
    cy.get('textarea[name="riddleContent"]').type('Test riddle');
    cy.get('input[name="correctAnswer"]').type('Test answer');

    // Step 2: Add multiple hint fields but leave them empty
    cy.log('Step 2: Add empty hint fields');
    cy.contains('button', '+ Add Hint').click();
    cy.contains('button', '+ Add Hint').click();
    
    // Should have 3 hint input fields now
    cy.get('.hint-input-group').should('have.length', 3);

    // Step 3: Try to submit with all hints empty
    cy.log('Step 3: Submit with all hints empty');
    cy.get('button[type="submit"]').click();

    // Should show hints error
    cy.get('.form-error').should('contain', 'At least one hint is required');

    // Step 4: Fill one hint
    cy.log('Step 4: Fill at least one hint');
    cy.get('.hint-input-group input').first().type('Valid hint');

    // Step 5: Submit again - should work now (though API might fail in test)
    cy.log('Step 5: Submit with at least one valid hint');
    cy.get('button[type="submit"]').click();

    // Error should be gone - check that the specific hints error message doesn't exist
    cy.contains('.form-error', 'At least one hint is required').should('not.exist');
  });

  it('should show all form fields and controls correctly', () => {
    cy.log('Verify all form elements are present');

    // Check header
    cy.get('.create-riddles-header h1').should('be.visible');
    cy.get('.create-riddles-subtitle').should('be.visible');

    // Check riddle content textarea
    cy.get('textarea[name="riddleContent"]').should('be.visible');

    // Check correct answer input
    cy.get('input[name="correctAnswer"]').should('be.visible');

    // Check hints section
    cy.get('.hint-input-group').should('have.length.at.least', 1);
    cy.contains('button', '+ Add Hint').should('be.visible');

    // Check difficulty dropdown
    cy.get('select[name="difficulty"]').should('be.visible');
    cy.get('select[name="difficulty"] option').should('have.length', 3);

    // Check submit button
    cy.get('button[type="submit"]').should('be.visible').should('not.be.disabled');

    // Check cancel button
    cy.contains('button', 'Cancel').should('be.visible');
  });

  it('should allow removing hint fields', () => {
    cy.log('Step 1: Add multiple hints');
    cy.contains('button', '+ Add Hint').click();
    cy.contains('button', '+ Add Hint').click();
    
    cy.get('.hint-input-group').should('have.length', 3);

    // Step 2: Remove one hint
    cy.log('Step 2: Remove a hint field');
    cy.get('.hint-remove-btn').first().click();
    
    cy.get('.hint-input-group').should('have.length', 2);

    // Step 3: Try to remove when only one left
    cy.log('Step 3: Remove until only one hint remains');
    cy.get('.hint-remove-btn').first().click();
    
    cy.get('.hint-input-group').should('have.length', 1);
    
    // Should not show remove button when only one hint left
    cy.get('.hint-remove-btn').should('not.exist');
  });

  it('should navigate back when cancel button is clicked', () => {
    cy.log('Step 1: Click cancel button');
    cy.contains('button', 'Cancel').click();

    // Step 2: Verify navigation occurred
    cy.log('Step 2: User navigates away from create riddle page');
    cy.url().should('not.include', '/gamemaster/create-riddle');
  });
});
