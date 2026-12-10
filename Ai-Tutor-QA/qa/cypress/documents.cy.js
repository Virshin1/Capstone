describe('CY-01 Search saved documents', () => {
  it('filters by title or type, displays no matches, and resets', () => {
    cy.visit('/documents');
    cy.contains('h3', 'Fractions warm-up').should('be.visible');
    cy.contains('h3', 'Poetry assessment').should('be.visible');
    const search = () => cy.get('input[placeholder="Search by title or type..."]');

    cy.log('Verify a case-insensitive title match');
    search().type('FRACTIONS');
    cy.contains('h3', 'Fractions warm-up').should('be.visible');
    cy.contains('h3', 'Poetry assessment').should('not.exist');

    cy.log('Verify a document-type match');
    search().clear().type('rubric');
    cy.contains('h3', 'Poetry assessment').should('be.visible');
    cy.contains('h3', 'Fractions warm-up').should('not.exist');

    search().clear().type('unmatched');
    cy.contains('No documents found').should('be.visible');
    search().clear();
    cy.contains('h3', 'Fractions warm-up').should('be.visible');
    cy.contains('h3', 'Poetry assessment').should('be.visible');
    cy.screenshot('CY-01-search-reset');
  });
});
