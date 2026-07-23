const CORE_FEATURES = [
  {
    icon: "bi-diagram-3",
    title:
      "Products and Categories",
    description:
      "Organize products using SKU, category, supplier, price and minimum-stock information.",
    proof:
      "Structured master data",
  },
  {
    icon: "bi-truck",
    title:
      "Supplier Management",
    description:
      "Maintain supplier contact details and connect each product to its relevant supplier.",
    proof:
      "Connected product sourcing",
  },
  {
    icon: "bi-boxes",
    title:
      "Inventory Control",
    description:
      "Track current quantities, add stock, remove stock and prevent invalid negative inventory.",
    proof:
      "Controlled quantity changes",
  },
  {
    icon: "bi-cart-check",
    title:
      "Sales and Billing",
    description:
      "Select products, prepare a cart, complete customer sales and preserve invoice history.",
    proof:
      "Transaction-based sales flow",
  },
  {
    icon: "bi-exclamation-triangle",
    title:
      "Stock Alerts and Reports",
    description:
      "Identify low-stock and out-of-stock products and review inventory-value and sales information.",
    proof:
      "Operational visibility",
  },
  {
    icon: "bi-arrow-left-right",
    title:
      "Stock Movement History",
    description:
      "Review stock additions and removals with product, quantity, movement type and timestamp.",
    proof:
      "Traceable inventory activity",
  },
];

function CoreFeaturesSection() {
  return (
    <section
      id="features"
      className="inventory-landing-features-section"
      aria-labelledby="inventory-landing-features-title"
    >
      <div className="container">
        <div className="inventory-landing-section-heading">
          <div>
            <p className="inventory-landing-section-eyebrow">
              Product capabilities
            </p>

            <h2 id="inventory-landing-features-title">
              Everything needed for daily
              SMB inventory operations
            </h2>
          </div>

          <p className="inventory-landing-section-heading-description">
            The current InventoryFlow version
            covers the complete operational
            path from product setup and stock
            control to sales, invoices and
            reports.
          </p>
        </div>

        <div className="inventory-landing-feature-grid">
          {CORE_FEATURES.map(
            (feature, index) => (
              <article
                key={feature.title}
                className="inventory-landing-feature-card"
              >
                <div className="inventory-landing-feature-card-header">
                  <span className="inventory-landing-feature-icon">
                    <i
                      className={`bi ${feature.icon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <span className="inventory-landing-feature-index">
                    {String(index + 1).padStart(
                      2,
                      "0"
                    )}
                  </span>
                </div>

                <h3>
                  {feature.title}
                </h3>

                <p>
                  {feature.description}
                </p>

                <div className="inventory-landing-feature-proof">
                  <i
                    className="bi bi-check-circle-fill"
                    aria-hidden="true"
                  ></i>

                  <span>
                    {feature.proof}
                  </span>
                </div>
              </article>
            )
          )}
        </div>

        <div className="inventory-landing-feature-summary">
          <div>
            <span className="inventory-landing-feature-summary-icon">
              <i
                className="bi bi-link-45deg"
                aria-hidden="true"
              ></i>
            </span>

            <div>
              <strong>
                One connected application
              </strong>

              <p>
                Product setup, stock changes,
                sales, invoices and reports use
                related backend data instead of
                isolated manual records.
              </p>
            </div>
          </div>

          <a
            href="#how-it-works"
            className="btn btn-outline-primary"
          >
            View the workflow

            <i
              className="bi bi-arrow-down"
              aria-hidden="true"
            ></i>
          </a>
        </div>
      </div>
    </section>
  );
}

export default CoreFeaturesSection;