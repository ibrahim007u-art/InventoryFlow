const WORKFLOW_STEPS = [
  {
    number: "01",
    icon: "bi-diagram-3-fill",
    title:
      "Create business master data",
    description:
      "Set up categories, suppliers and products with SKU, pricing and minimum-stock information.",
    technicalFlow:
      "React form → REST API → validation → MySQL",
  },
  {
    number: "02",
    icon: "bi-box-arrow-in-down",
    title:
      "Manage stock quantities",
    description:
      "Add opening stock, receive new quantities or remove stock using controlled inventory operations.",
    technicalFlow:
      "Inventory update → quantity validation → stock movement",
  },
  {
    number: "03",
    icon: "bi-cart-check-fill",
    title:
      "Complete customer sales",
    description:
      "Select available products, calculate totals and create a completed customer sale and invoice.",
    technicalFlow:
      "Sale transaction → invoice → inventory deduction",
  },
  {
    number: "04",
    icon: "bi-graph-up-arrow",
    title:
      "Review business activity",
    description:
      "Monitor dashboard totals, invoices, stock movement history and operational reports.",
    technicalFlow:
      "Database records → report APIs → dashboard",
  },
];

function InventoryWorkflowSection() {
  return (
    <section
      id="how-it-works"
      className="inventory-landing-workflow-section"
      aria-labelledby="inventory-landing-workflow-title"
    >
      <div className="container">
        <div className="inventory-landing-workflow-shell">
          <div className="inventory-landing-workflow-intro">
            <p className="inventory-landing-section-eyebrow inventory-landing-section-eyebrow-light">
              How InventoryFlow works
            </p>

            <h2 id="inventory-landing-workflow-title">
              From product setup to business
              reporting
            </h2>

            <p>
              InventoryFlow follows the real
              operational lifecycle of a small
              business. Every stage connects to
              the next through backend
              relationships and controlled
              transactions.
            </p>

            <div className="inventory-landing-workflow-interview-note">
              <span>
                <i
                  className="bi bi-mic-fill"
                  aria-hidden="true"
                ></i>
              </span>

              <div>
                <strong>
                  Interview presentation point
                </strong>

                <p>
                  This workflow can be used to
                  explain how the React
                  frontend, Spring Boot APIs,
                  MySQL relationships and
                  security rules work together.
                </p>
              </div>
            </div>
          </div>

          <div className="inventory-landing-workflow-steps">
            {WORKFLOW_STEPS.map(
              (step, index) => (
                <article
                  key={step.number}
                  className="inventory-landing-workflow-step"
                >
                  <div className="inventory-landing-workflow-step-marker">
                    <span>
                      {step.number}
                    </span>

                    {index <
                      WORKFLOW_STEPS.length -
                        1 && (
                      <div
                        className="inventory-landing-workflow-line"
                        aria-hidden="true"
                      ></div>
                    )}
                  </div>

                  <div className="inventory-landing-workflow-step-content">
                    <span className="inventory-landing-workflow-step-icon">
                      <i
                        className={`bi ${step.icon}`}
                        aria-hidden="true"
                      ></i>
                    </span>

                    <div>
                      <h3>
                        {step.title}
                      </h3>

                      <p>
                        {step.description}
                      </p>

                      <small>
                        <i
                          className="bi bi-code-slash"
                          aria-hidden="true"
                        ></i>

                        {step.technicalFlow}
                      </small>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default InventoryWorkflowSection;