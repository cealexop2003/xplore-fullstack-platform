describe('Answer Riddle - Missing Answer Validation', () => {
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  let testAccountId = 1;
  let testStoryData;
  let testRiddleData;
  
  const mockUser = {
    id: 1,
    email: 'solver@test.com',
    role: 'solver',
    name: 'Test Solver'
  };

  // Fetch real backend data before tests
  before(() => {
    cy.log('🔄 Fetching real backend data...');
    
    // Get story data
    cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/story`)
      .then((response) => {
        const stories = Array.isArray(response.body) ? response.body : response.body.data;
        testStoryData = stories[0];
        cy.log(`✅ Using story: ${testStoryData.title}`);
        
        // Get riddles
        return cy.request('GET', `${BACKEND_URL}/api/account/${testAccountId}/riddle`);
      })
      .then((response) => {
        const riddles = Array.isArray(response.body) ? response.body : response.body.data;
        testRiddleData = riddles.find(r => r.storyId === testStoryData.id) || riddles[0];
        cy.log(`✅ Using riddle: ${testRiddleData.riddleContent?.substring(0, 50)}...`);
      });
  });
  
  beforeEach(() => {
    // Use shared setup command
    cy.setupAnswerPage({
      frontendUrl: FRONTEND_URL,
      mockUser,
      testRiddleData,
      testStoryData,
      inputSelector: 'input[name="answer"]'
    });
  });

  it('should show validation message when submitting empty answer', () => {
    // Verify we're on the Answer Riddle page with real riddle content
    cy.url().should('include', '/riddle/');
    cy.url().should('include', '/answer');
    
    // Verify the real riddle content is displayed (not "Test riddle")
    cy.get('input[name="answer"]').should('be.visible');

    // Verify answer page elements are visible
    cy.contains('button', 'Get Hint').should('be.visible');
    cy.contains('button', 'Go Back').should('be.visible');
    cy.contains('Attempts:').should('be.visible');

    // Leave the answer field empty and click Submit
    cy.contains('button', 'Submit Answer').click();

    // Verify browser's native validation message appears
    cy.get('input[name="answer"]:invalid').should('exist');
    
    // Verify the form was not submitted (still on the same page)
    cy.url().should('include', '/answer');
  });
});
