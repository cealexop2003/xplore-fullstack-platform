/**
 * E2E Test: Complete User Journey - Role Selection to Final Pages
 * 
 * This test covers complete user journeys:
 * - Solver: Role Selection → Stories → Story Details (/story/1)
 * - Gamemaster: Role Selection → Gamemaster Riddles (/gamemaster/riddles)
 * 
 * Prerequisites:
 * - Frontend running on http://localhost:3001
 * - Backend server running on http://localhost:3000
 * - Test accounts and stories must exist in database
 */

describe('Complete User Journey - Role Selection to Final Pages', () => {
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  let testAccountId = 1;
  let testStoryId = 1;

  describe('Solver Journey: Role Selection → Stories → Story Details', () => {
    it('should complete full solver journey from role selection to story view', () => {
      // Step 1: Start at role selection page
      cy.visit(`${FRONTEND_URL}/role-selection`);
      cy.wait(1000);
      cy.url().should('include', '/role-selection');
      cy.get('button, [role="button"]').should('have.length.greaterThan', 0);
      cy.log('✅ Step 1: On role-selection page');

      // Step 2: Select solver role
      cy.wait(600);
      cy.get('button').then(($buttons) => {
        const solverBtn = Array.from($buttons).find(btn => 
          btn.textContent.toLowerCase().includes('solver')
        );
        if (solverBtn) {
          cy.wrap(solverBtn).click({ force: true });
        } else {
          cy.wrap($buttons.first()).click({ force: true });
        }
      });
      cy.wait(1500);
      cy.log('✅ Step 2: Selected solver role');

      // Step 3: Verify navigation to solver page
      cy.wait(800);
      cy.url().should('include', '/solver');
      cy.log('✅ Step 3: Navigated to solver page');

      // Step 4: Set up authentication and navigate to stories page
      cy.wait(600);
      const mockSolver = {
        id: 1,
        email: 'solver@test.com',
        role: 'solver',
        name: 'Test Solver'
      };
      cy.visit(`${FRONTEND_URL}/stories`, {
        onBeforeLoad(win) {
          win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
          win.localStorage.setItem('xplore_user_data', JSON.stringify(mockSolver));
        }
      });
      cy.wait(1500);
      cy.get('[class*="card"], [class*="story"]').should('have.length.greaterThan', 0);
      cy.log('✅ Step 4: Navigated to stories page with authentication');

      // Step 5: Click on first story to navigate to story details
      cy.wait(600);
      cy.get('[class*="card"], [class*="story"]').first().then(($card) => {
        const $clickable = $card.find('a, button, [role="button"]');
        if ($clickable.length > 0) {
          cy.wrap($clickable).first().click({ force: true });
        } else {
          cy.wrap($card).click({ force: true });
        }
      });
      cy.wait(1500);
      cy.log('✅ Step 5: Clicked on story');

      // Step 6: Verify we're on story detail page
      cy.url().then((currentUrl) => {
        cy.log(`Current URL after click: ${currentUrl}`);
      });
      cy.url().should((url) => {
        expect(url).to.include('/story/');
      });
      cy.get('body').should((body) => {
        // Check for story content or at least that the page loaded
        expect(body.text()).to.not.include('Cannot read properties');
      });
      cy.log('✅ Step 6: Reached story detail page (/story/1)');
    });
  });

  describe('Gamemaster Journey: Role Selection → Stories → Gamemaster Riddles', () => {
    it('should complete full gamemaster journey from role selection to riddles page', () => {
      // Step 1: Start at role selection page
      cy.visit(`${FRONTEND_URL}/role-selection`);
      cy.wait(1000);
      cy.url().should('include', '/role-selection');
      cy.get('button, [role="button"]').should('have.length.greaterThan', 0);
      cy.log('✅ Step 1: On role-selection page');

      // Step 2: Select gamemaster role
      cy.wait(600);
      cy.get('button').then(($buttons) => {
        const gmBtn = Array.from($buttons).find(btn => 
          btn.textContent.toLowerCase().includes('gamemaster') || 
          btn.textContent.toLowerCase().includes('master')
        );
        if (gmBtn) {
          cy.wrap(gmBtn).click({ force: true });
        } else {
          cy.wrap($buttons.last()).click({ force: true });
        }
      });
      cy.wait(1500);
      cy.log('✅ Step 2: Selected gamemaster role');

      // Step 3: Verify navigation to gamemaster page
      cy.wait(800);
      cy.url().should('include', '/gamemaster');
      cy.log('✅ Step 3: Navigated to gamemaster page');

      // Step 4: Navigate to gamemaster riddles page
      cy.wait(600);
      cy.visit(`${FRONTEND_URL}/gamemaster/riddles`);
      cy.wait(1500);
      cy.log('✅ Step 4: Navigated to gamemaster riddles page');

      // Step 5: Verify we're on gamemaster riddles page
      cy.url().should('include', '/gamemaster/riddles');
      cy.get('body').should((body) => {
        const hasRiddleText = /riddle|puzzle|question/i.test(body.text());
        expect(hasRiddleText).to.be.true;
      });
      cy.log('✅ Step 5: Reached gamemaster riddles page (/gamemaster/riddles)');
    });
  });
});
