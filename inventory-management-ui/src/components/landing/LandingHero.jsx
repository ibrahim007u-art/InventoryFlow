import {
  Link,
} from "react-router-dom";

const HERO_PROOF_ITEMS = [
  {
    icon: "bi-shield-check",
    label: "Secure role-based access",
  },
  {
    icon: "bi-arrow-repeat",
    label: "Connected stock workflow",
  },
  {
    icon: "bi-receipt",
    label: "Sales and invoice history",
  },
];

function LandingHero() {
  return (
    <section
      className="inventory-landing-hero"
      aria-labelledby="inventory-landing-hero-title"
    >
      <div className="inventory-landing-hero-decoration inventory-landing-hero-decoration-one"></div>

      <div className="inventory-landing-hero-decoration inventory-landing-hero-decoration-two"></div>

      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-12 col-lg-6">
            <div className="inventory-landing-hero-content">
              <div className="inventory-landing-hero-badge">
                <span>
                  <i className="bi bi-shop-window"></i>
                </span>

                <p>
                  Built for small and medium
                  businesses
                </p>
              </div>

              <h1 id="inventory-landing-hero-title">
                Run your inventory with
                clarity,
                <span>
                  from stock entry to final
                  sale.
                </span>
              </h1>

              <p className="inventory-landing-hero-description">
                InventoryFlow connects
                products, suppliers,
                inventory, stock movements,
                sales, invoices and business
                reports inside one secure
                role-based workspace.
              </p>

              <div className="inventory-landing-hero-actions">
                <a
                href="#demo"
                className="btn btn-primary inventory-landing-hero-primary-action"
                >
                <i
                    className="bi bi-display"
                    aria-hidden="true"
                ></i>

                Preview the Demo
                </a>

                <Link
                  to="/register-shop"
                  className="btn btn-outline-primary inventory-landing-hero-secondary-action"
                >
                  Request Shop Access

                  <i className="bi bi-arrow-right"></i>
                </Link>
              </div>

              <p className="inventory-landing-hero-onboarding-note">
                <i
                  className="bi bi-info-circle"
                  aria-hidden="true"
                ></i>

                Founder-assisted onboarding.
                Every Shop request is reviewed
                before OWNER access is created.
              </p>

              <div className="inventory-landing-hero-proof-list">
                {HERO_PROOF_ITEMS.map(
                  (item) => (
                    <div
                      key={item.label}
                      className="inventory-landing-hero-proof-item"
                    >
                      <span>
                        <i
                          className={`bi ${item.icon}`}
                          aria-hidden="true"
                        ></i>
                      </span>

                      <p>
                        {item.label}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="inventory-landing-product-preview">
              <div className="inventory-landing-product-preview-glow"></div>

              <div className="inventory-landing-browser-frame">
                <div className="inventory-landing-browser-toolbar">
                  <div className="inventory-landing-browser-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                  <div className="inventory-landing-browser-address">
                    app.inventoryflow.demo
                  </div>

                  <span className="inventory-landing-browser-lock">
                    <i className="bi bi-lock-fill"></i>
                  </span>
                </div>

                <div className="inventory-landing-dashboard-preview">
                  <aside className="inventory-landing-preview-sidebar">
                    <div className="inventory-landing-preview-brand">
                      <i className="bi bi-box-seam-fill"></i>

                      <span>
                        InventoryFlow
                      </span>
                    </div>

                    <div className="inventory-landing-preview-navigation">
                      <span className="active">
                        <i className="bi bi-speedometer2"></i>
                        Dashboard
                      </span>

                      <span>
                        <i className="bi bi-cart-check"></i>
                        Sales
                      </span>

                      <span>
                        <i className="bi bi-box-seam"></i>
                        Products
                      </span>

                      <span>
                        <i className="bi bi-building"></i>
                        Inventory
                      </span>

                      <span>
                        <i className="bi bi-bar-chart"></i>
                        Reports
                      </span>
                    </div>
                  </aside>

                  <div className="inventory-landing-preview-main">
                    <div className="inventory-landing-preview-header">
                      <div>
                        <small>
                          Demo Shop
                        </small>

                        <strong>
                          Nova Retail Mart
                        </strong>
                      </div>

                      <span className="inventory-landing-preview-avatar">
                        NO
                      </span>
                    </div>

                    <div className="inventory-landing-preview-content">
                      <div className="inventory-landing-preview-title">
                        <div>
                          <h2>
                            Business overview
                          </h2>

                          <p>
                            Inventory and sales
                            summary
                          </p>
                        </div>

                        <span>
                          Today
                        </span>
                      </div>

                      <div className="inventory-landing-preview-stat-grid">
                        <article>
                          <span className="inventory-landing-preview-stat-icon inventory-landing-preview-stat-icon-blue">
                            <i className="bi bi-boxes"></i>
                          </span>

                          <div>
                            <small>
                              Products
                            </small>

                            <strong>
                              42
                            </strong>
                          </div>
                        </article>

                        <article>
                          <span className="inventory-landing-preview-stat-icon inventory-landing-preview-stat-icon-green">
                            <i className="bi bi-currency-rupee"></i>
                          </span>

                          <div>
                            <small>
                              Inventory Value
                            </small>

                            <strong>
                              ₹1.26L
                            </strong>
                          </div>
                        </article>

                        <article>
                          <span className="inventory-landing-preview-stat-icon inventory-landing-preview-stat-icon-orange">
                            <i className="bi bi-exclamation-triangle"></i>
                          </span>

                          <div>
                            <small>
                              Low Stock
                            </small>

                            <strong>
                              6
                            </strong>
                          </div>
                        </article>

                        <article>
                          <span className="inventory-landing-preview-stat-icon inventory-landing-preview-stat-icon-purple">
                            <i className="bi bi-receipt"></i>
                          </span>

                          <div>
                            <small>
                              Today&apos;s Sales
                            </small>

                            <strong>
                              ₹8,450
                            </strong>
                          </div>
                        </article>
                      </div>

                      <div className="inventory-landing-preview-lower-grid">
                        <article className="inventory-landing-preview-chart-card">
                          <div className="inventory-landing-preview-card-header">
                            <div>
                              <strong>
                                Weekly Sales
                              </strong>

                              <small>
                                Last 7 days
                              </small>
                            </div>

                            <i className="bi bi-graph-up-arrow"></i>
                          </div>

                          <div className="inventory-landing-preview-chart">
                            <span style={{ height: "34%" }}></span>
                            <span style={{ height: "52%" }}></span>
                            <span style={{ height: "43%" }}></span>
                            <span style={{ height: "68%" }}></span>
                            <span style={{ height: "57%" }}></span>
                            <span style={{ height: "82%" }}></span>
                            <span style={{ height: "72%" }}></span>
                          </div>
                        </article>

                        <article className="inventory-landing-preview-activity-card">
                          <div className="inventory-landing-preview-card-header">
                            <div>
                              <strong>
                                Recent Activity
                              </strong>

                              <small>
                                Stock movements
                              </small>
                            </div>

                            <i className="bi bi-arrow-left-right"></i>
                          </div>

                          <div className="inventory-landing-preview-activity-list">
                            <div>
                              <span className="in">
                                IN
                              </span>

                              <p>
                                Rice Bags
                                <small>
                                  +20 units
                                </small>
                              </p>
                            </div>

                            <div>
                              <span className="out">
                                OUT
                              </span>

                              <p>
                                Soft Drinks
                                <small>
                                  -8 units
                                </small>
                              </p>
                            </div>

                            <div>
                              <span className="sale">
                                SALE
                              </span>

                              <p>
                                Invoice #1042
                                <small>
                                  ₹1,250
                                </small>
                              </p>
                            </div>
                          </div>
                        </article>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="inventory-landing-preview-security-badge">
                <span>
                  <i className="bi bi-shield-lock-fill"></i>
                </span>

                <div>
                  <strong>
                    Role-protected workspace
                  </strong>

                  <small>
                    OWNER · ADMIN · STAFF
                  </small>
                </div>
              </div>

              <div className="inventory-landing-preview-stock-badge">
                <span>
                  <i className="bi bi-check-lg"></i>
                </span>

                <div>
                  <strong>
                    Stock updated
                  </strong>

                  <small>
                    Inventory saved successfully
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="inventory-landing-technology-strip">
          <p>
            Built using
          </p>

          <div>
            <span>
              <i className="bi bi-cup-hot-fill"></i>
              Java 21
            </span>

            <span>
              <i className="bi bi-braces"></i>
              Spring Boot
            </span>

            <span>
              <i className="bi bi-code-square"></i>
              React
            </span>

            <span>
              <i className="bi bi-database-fill"></i>
              MySQL
            </span>

            <span>
              <i className="bi bi-shield-lock-fill"></i>
              JWT Security
            </span>

            <span>
              <i className="bi bi-signpost-split-fill"></i>
              Flyway
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingHero;