// cypress - Spec
/// <reference types="Cypress" />

describe("Task Actions test suite", function () {
  it("Add/Update daily task", function () {
    let newTaskName = "newTask";
    let updatedTaskName = "updatedTask";
    let cellDate = "";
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

    function taskAddUpdate(newTask, updatedTask) {
      // --- Add Task ---
      cy.get("td")
        .not(".other-month")
        .find(".cell-content")
        .filter((_, cell) => cell.querySelectorAll(".task").length === 0)
        .first()
        .as("targetCell")
        .click({ position: "center" })
        .type(newTask)
        .then(() => {
          cy.get(".cell-content").first().click();
          // Verify
          cy.get(".task").last().should("have.text", newTask);
        });

      // --- Update Task ---
      cy.get("td")
        .not(".other-month")
        .find(".cell-content")
        .filter((_, cell) => cell.querySelectorAll(".task").length > 0)
        .last()
        .as("populatedCell");

      // Click the existing task
      cy.get("@populatedCell")
        .find(".task")
        .last()
        .click({ force: true }) // force ensures contentEditable receives focus
        .type(`{selectall}${updatedTask}`);

      // Verify update
      cy.get("@populatedCell")
        .find(".task")
        .first()
        .should("have.text", updatedTask);

      // --- Delete Task ---
      cy.get("td")
        .not(".other-month")
        .find(".cell-content")
        .filter((_, cell) => cell.querySelectorAll(".task").length > 0)
        .last()
        .as("populatedCell");

      cy.get("@populatedCell")
        .invoke("attr", "data-date")
        .then((cellDate) => {
          cy.log(`Cell date is ${cellDate}`);

          // Focus task and delete text
          cy.get("@populatedCell")
            .find(".task")
            .last()
            .click({ force: true })
            .type("{selectall}{backspace}");

          // Trigger blur
          cy.get("body").click(0, 0);

          // Assert task is gone
          cy.get(`.cell-content[data-date="${cellDate}"]`)
            .find(".task")
            .should("not.exist");
        });
    }
    taskAddUpdate(newTaskName, updatedTaskName);
  });
});
