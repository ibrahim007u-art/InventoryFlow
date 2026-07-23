import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

const LANDING_NAVIGATION = [
  {
    label: "Features",
    target: "#features",
  },
  {
    label: "How It Works",
    target: "#how-it-works",
  },
  {
    label: "Roles",
    target: "#roles",
  },
  {
    label: "Demo",
    target: "#demo",
  },

];

function LandingNavbar() {
  const location = useLocation();

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle(
      "inventory-landing-mobile-menu-open",
      mobileMenuOpen
    );

    return () => {
      document.body.classList.remove(
        "inventory-landing-mobile-menu-open"
      );
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <header className="inventory-landing-navbar">
      <div className="container">
        <div className="inventory-landing-navbar-content">
          <Link
            to="/"
            className="inventory-landing-brand"
            aria-label="InventoryFlow home"
            onClick={closeMobileMenu}
          >
            <span
              className="inventory-landing-brand-icon"
              aria-hidden="true"
            >
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <span className="inventory-landing-brand-copy">
              <strong>
                InventoryFlow
              </strong>

              <small>
                SMB Inventory Management
              </small>
            </span>
          </Link>

          <nav
            className="inventory-landing-desktop-navigation"
            aria-label="Public navigation"
          >
            {LANDING_NAVIGATION.map(
              (item) => (
                <a
                  key={item.target}
                  href={item.target}
                  className="inventory-landing-navigation-link"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="inventory-landing-navbar-actions">
            <Link
              to="/login"
              className="btn btn-link inventory-landing-sign-in-link"
            >
              Sign In
            </Link>

            <Link
              to="/register-shop"
              className="btn btn-primary inventory-landing-navbar-primary"
            >
              Request Access
            </Link>

            <button
              type="button"
              className="inventory-landing-menu-button"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-controls="inventory-landing-mobile-navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen(
                  (currentValue) =>
                    !currentValue
                );
              }}
            >
              <i
                className={`bi ${
                  mobileMenuOpen
                    ? "bi-x-lg"
                    : "bi-list"
                }`}
                aria-hidden="true"
              ></i>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <button
            type="button"
            className="inventory-landing-menu-backdrop"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
          ></button>

          <nav
            id="inventory-landing-mobile-navigation"
            className="inventory-landing-mobile-navigation"
            aria-label="Mobile public navigation"
          >
            <div className="container">
              <div className="inventory-landing-mobile-navigation-content">
                {LANDING_NAVIGATION.map(
                  (item) => (
                    <a
                      key={item.target}
                      href={item.target}
                      className="inventory-landing-mobile-link"
                      onClick={closeMobileMenu}
                    >
                      <span>
                        {item.label}
                      </span>

                      <i
                        className="bi bi-arrow-right"
                        aria-hidden="true"
                      ></i>
                    </a>
                  )
                )}

                <div className="inventory-landing-mobile-actions">
                  <Link
                    to="/login"
                    className="btn btn-outline-primary"
                    onClick={closeMobileMenu}
                  >
                    Sign In
                  </Link>

                  <Link
                    to="/register-shop"
                    className="btn btn-primary"
                    onClick={closeMobileMenu}
                  >
                    Request Shop Access
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}

export default LandingNavbar;