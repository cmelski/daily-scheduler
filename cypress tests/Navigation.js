// cypress - Spec
/// <reference types="Cypress" />

describe("Scheduler navigation test suite", function () {
  it("Change Month", function () {
    cy.visit("http://127.0.0.1:5002");
    //scroll forward
    cy.get("#monthYear")
      .invoke("text")
      .then((currentText) => {
        cy.get("button").contains("▶").click();

        cy.get("#monthYear").should(($el) => {
          const newText = $el.text();
          expect(newText).not.to.eq(currentText);
        });
      });
    //scroll backward
    cy.get("#monthYear")
      .invoke("text")
      .then((currentText) => {
        cy.get("button").contains("◀").click();

        cy.get("#monthYear").should(($el) => {
          const newText = $el.text();
          expect(newText).not.to.eq(currentText);
        });
      });
  });
});
