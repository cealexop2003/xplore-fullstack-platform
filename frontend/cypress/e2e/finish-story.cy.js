describe('Final Story Panel - Complete Story Flow', () => {
  const BACKEND_URL = Cypress.env('BACKEND_URL') || 'http://localhost:3000';
  const FRONTEND_URL = Cypress.env('FRONTEND_URL') || 'http://localhost:3001';
  
  beforeEach(() => {
    // Mock authentication
    const mockUser = {
      id: 1,
      email: 'solver@test.com',
      role: 'solver',
      name: 'Test Solver'
    };
    
    // Fetch story from real backend
    cy.request(`${BACKEND_URL}/api/account/1/story/1`).then((response) => {
      // Backend might return data in response.body or response.body.data
      const story = response.body.data || response.body;
      
      // Visit the story panel page
      cy.visit(`${FRONTEND_URL}/story/1/panel`, {
        onBeforeLoad(win) {
          win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
          win.localStorage.setItem('xplore_user_data', JSON.stringify(mockUser));
          win.localStorage.setItem('xplore_current_story', JSON.stringify(story));
        }
      });

      // Wait for the page to load from real backend
      cy.contains('Panel').should('be.visible');
    });
  });

  it('should navigate from second-to-last panel to final panel and complete the story', () => {
    // Navigate to the second-to-last panel
    cy.get('body').should('contain', 'Panel');
    
    // Click Next until we reach the second-to-last panel (Panel 4 of 5)
    const navigateToSecondToLast = () => {
      cy.get('body').then(($body) => {
        const text = $body.text();
        const panelMatch = text.match(/Panel (\d+) of (\d+)/);
        
        if (panelMatch) {
          const currentPanel = parseInt(panelMatch[1]);
          const totalPanels = parseInt(panelMatch[2]);
          const secondToLast = totalPanels - 1;
          
          if (currentPanel < secondToLast) {
            cy.contains('button', 'Next').click();
            cy.wait(300);
            navigateToSecondToLast();
          }
        }
      });
    };
    
    navigateToSecondToLast();
    
    // Now we're on the second-to-last panel
    // Verify Next button is visible (not Complete Story yet)
    cy.contains('button', 'Next').should('be.visible');
    cy.contains('button', 'Complete Story').should('not.exist');
    
    // Click Next to go to the final panel
    cy.contains('button', 'Next').click();
    
    // Verify we're on the final panel with "Complete Story" button
    cy.contains('button', 'Complete Story').should('be.visible');
    
    // Click the "Complete Story" button
    cy.contains('button', 'Complete Story').click();
    
    // Verify we navigated to the Story Completion page
    cy.url().should('include', '/story-completion');
    
    // Verify the completion page elements are displayed
    cy.contains('Congratulations!').should('be.visible');
    cy.contains('You have successfully completed').should('be.visible');
    
    // Verify grade section is displayed (part of completion page)
    cy.contains('Your Performance').should('be.visible');
    
    // Verify the "Back to Homepage" button is available
    cy.contains('button', 'Back to Homepage').should('be.visible');
  });
});