const BUSINESS_CHALLENGES = [
  {
    icon: "bi-question-circle",
    title: "Unclear stock availability",
    problem:
      "Manual records make it difficult to know what is available, running low, or already out of stock.",
    solutionIcon: "bi-boxes",
    solutionTitle:
      "Live inventory visibility",
    solution:
      "InventoryFlow keeps product quantities, minimum-stock levels and stock status connected in one workspace.",
  },
  {
    icon: "bi-journal-text",
    title: "Disconnected sales records",
    problem:
      "Sales, invoices and stock deductions are often maintained separately, creating mistakes and duplicated work.",
    solutionIcon: "bi-receipt-cutoff",
    solutionTitle:
      "Connected sales workflow",
    solution:
      "Each completed sale creates an invoice record and updates the related product inventory through the backend.",
  },
  {
    icon: "bi-bar-chart-line",
    title: "Limited business visibility",
    problem:
      "Without structured reports, Shop users cannot quickly understand inventory value, stock risk or recent activity.",
    solutionIcon: "bi-graph-up-arrow",
    solutionTitle:
      "Operational reports",
    solution:
      "Low-stock, out-of-stock, inventory-value, sales and stock-movement information support better decisions.",
  },
];

function BusinessProblemSection() {
  return (
    <section
      className="inventory-landing-problem-section"
      aria-labelledby="inventory-landing-problem-title"
    >
      <div className="container">
        <div className="inventory-landing-section-heading inventory-landing-section-heading-centered">
          <p className="inventory-landing-section-eyebrow">
            The business challenge
          </p>

          <h2 id="inventory-landing-problem-title">
            Replace scattered inventory records
            with one connected workflow
          </h2>

          <p>
            InventoryFlow is designed to help
            small businesses move from manual,
            disconnected stock management to
            structured daily operations.
          </p>
        </div>

        <div className="inventory-landing-problem-grid">
          {BUSINESS_CHALLENGES.map(
            (item, index) => (
              <article
                key={item.title}
                className="inventory-landing-problem-card"
              >
                <div className="inventory-landing-problem-number">
                  {String(index + 1).padStart(
                    2,
                    "0"
                  )}
                </div>

                <div className="inventory-landing-problem-card-top">
                  <span className="inventory-landing-problem-icon">
                    <i
                      className={`bi ${item.icon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <div>
                    <small>
                      Common problem
                    </small>

                    <h3>
                      {item.title}
                    </h3>
                  </div>
                </div>

                <p className="inventory-landing-problem-description">
                  {item.problem}
                </p>

                <div className="inventory-landing-problem-divider">
                  <span>
                    InventoryFlow solution
                  </span>
                </div>

                <div className="inventory-landing-solution-row">
                  <span className="inventory-landing-solution-icon">
                    <i
                      className={`bi ${item.solutionIcon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <div>
                    <h4>
                      {item.solutionTitle}
                    </h4>

                    <p>
                      {item.solution}
                    </p>
                  </div>
                </div>
              </article>
            )
          )}
        </div>
      </div>
    </section>
  );
}

export default BusinessProblemSection;