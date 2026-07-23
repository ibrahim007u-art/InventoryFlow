import { Link } from "react-router-dom";

const PRODUCT_LINKS = [
  {
    label: "Features",
    href: "#features",
  },
  {
    label: "How It Works",
    href: "#how-it-works",
  },
  {
    label: "Roles",
    href: "#roles",
  },
    {
    label: "Demo Preview",
    href: "#demo",
    },
];

const ACCESS_LINKS = [
  {
    label: "Sign In",
    path: "/login",
  },
  {
    label: "Request Shop Access",
    path: "/register-shop",
  },
  {
    label: "Forgot Password",
    path: "/forgot-password",
  },
];

function LandingFooter() {
  const currentYear =
    new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="inventory-landing-footer">
      <div className="container">
        <div className="inventory-landing-footer-main">
          <div className="inventory-landing-footer-brand-column">
            <Link
              to="/"
              className="inventory-landing-footer-brand"
              aria-label="InventoryFlow home"
            >
              <span
                className="inventory-landing-footer-brand-icon"
                aria-hidden="true"
              >
                <i className="bi bi-box-seam-fill"></i>
              </span>

              <span>
                <strong>
                  InventoryFlow
                </strong>

                <small>
                  SMB Inventory Management
                </small>
              </span>
            </Link>

            <p>
              A connected inventory workspace
              for products, suppliers, stock,
              sales, invoices and operational
              reports.
            </p>

            <div className="inventory-landing-footer-product-status">
              <i
                className="bi bi-check-circle-fill"
                aria-hidden="true"
              ></i>

              <span>
                Controlled portfolio and SMB
                product demonstration
              </span>
            </div>
          </div>

          <nav
            className="inventory-landing-footer-column"
            aria-labelledby="inventory-landing-footer-product-title"
          >
            <h2 id="inventory-landing-footer-product-title">
              Product
            </h2>

            <ul>
              {PRODUCT_LINKS.map(
                (item) => (
                  <li key={item.href}>
                    <a href={item.href}>
                      {item.label}
                    </a>
                  </li>
                )
              )}
            </ul>
          </nav>

          <nav
            className="inventory-landing-footer-column"
            aria-labelledby="inventory-landing-footer-access-title"
          >
            <h2 id="inventory-landing-footer-access-title">
              Access
            </h2>

            <ul>
              {ACCESS_LINKS.map(
                (item) => (
                  <li key={item.path}>
                    <Link to={item.path}>
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="inventory-landing-footer-column inventory-landing-footer-project-column">
            <h2>
              Project
            </h2>

            <p>
              Designed and developed by
              Muhammed Ibrahim U as a Java
              full-stack inventory product.
            </p>

            <div className="inventory-landing-footer-stack">
              <span>
                Java
              </span>

              <span>
                Spring Boot
              </span>

              <span>
                React
              </span>

              <span>
                MySQL
              </span>
            </div>
          </div>
        </div>

        <div className="inventory-landing-footer-disclosure">
          <div>
            <i
              className="bi bi-info-circle"
              aria-hidden="true"
            ></i>

            <p>
              The public demo uses fictional
              business information. It does not
              expose PLATFORM_ADMIN credentials,
              real customer data or production
              secrets.
            </p>
          </div>

          <button
            type="button"
            className="inventory-landing-footer-top-button"
            onClick={scrollToTop}
            aria-label="Return to the top of the page"
          >
            <i
              className="bi bi-arrow-up"
              aria-hidden="true"
            ></i>

            <span>
              Back to top
            </span>
          </button>
        </div>

        <div className="inventory-landing-footer-bottom">
          <p>
            © {currentYear} InventoryFlow.
            Portfolio and product demonstration.
          </p>

          <div>
            <span>
              Secure role-based access
            </span>

            <span aria-hidden="true">
              •
            </span>

            <span>
              Fictional demo data
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default LandingFooter;