// cypress - Spec
/// <reference types="Cypress" />

describe("Task Actions test suite", function () {
  it("Add daily task", function () {
    let taskName = "finally";
    cy.visit("http://127.0.0.1:5002");
    cy.get("h1")
      .invoke("text") // Use .invoke('text') to get the text content.
      .then(($text) => {
        // Inside the .then() block, you can work with the text as a string
        const headingText = $text.trim(); // Store in a variable and trim whitespace
        cy.log(`The H1 text is: ${headingText}`); // Log the text

        // You can also perform further assertions
        expect(headingText).to.equal("Daily Scheduler");
      });

    //wait for dom to load all existing tasks for the days
    cy.wait(2000);

    function addTaskToFirstEmptyDay(taskName) {
      cy.get("td")
        .not(".other-month")
        .find(".cell-content")
        .then(($cells) => {
          const emptyCell = Array.from($cells).find(
            (cell) => cell.querySelectorAll(".task").length === 0
          );

          if (!emptyCell) {
            throw new Error("No empty cell found");
          }

          cy.wrap(emptyCell).as("targetCell");

          // Click to create task
          cy.get("@targetCell").click({ position: "center" });

          // Wait for task to appear, then type
          cy.get("@targetCell")
            .find(".task")
            .should("exist")
            .last()
            .click()
            .type(taskName);
        });
    }

    addTaskToFirstEmptyDay(taskName);

    //validate added task has been added to the correct cell

    cy.get("@targetCell")
      .find(".task")
      .last()
      .invoke("text")
      .then((text) => {
        const taskText = text.trim();
        cy.log(`The task text is: ${taskText}`);
        expect(taskText).to.equal(taskName);
      });
  });
});