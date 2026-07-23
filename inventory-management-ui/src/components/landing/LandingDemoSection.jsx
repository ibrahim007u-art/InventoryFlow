import {
  useMemo,
  useState,
} from "react";

const DEMO_SHOPS = [
  {
    code: "NOVA_RETAIL",
    name: "Nova Retail Mart",
    type: "Grocery and retail",
    icon: "bi-shop-window",
    description:
      "Explore products, suppliers, inventory, sales and reports for a fictional retail Shop.",
    categories: [
      "Grocery",
      "Beverages",
      "Personal Care",
    ],
    summary: {
      products: 15,
      suppliers: 3,
      invoices: 5,
    },
  },
  {
    code: "METRO_MOBILE",
    name: "Metro Mobile Store",
    type: "Mobile and accessories",
    icon: "bi-phone",
    description:
      "Review a fictional electronics inventory containing smartphones, chargers and accessories.",
    categories: [
      "Smartphones",
      "Chargers",
      "Accessories",
    ],
    summary: {
      products: 12,
      suppliers: 3,
      invoices: 4,
    },
  },
  {
    code: "GREENCARE_WELLNESS",
    name: "GreenCare Wellness Store",
    type: "Wellness and personal care",
    icon: "bi-heart-pulse",
    description:
      "Test inventory and sales operations using safe fictional wellness-store data.",
    categories: [
      "First Aid",
      "Wellness",
      "Personal Care",
    ],
    summary: {
      products: 12,
      suppliers: 3,
      invoices: 4,
    },
  },
];

const DEMO_ROLES = [
  {
    value: "OWNER",
    label: "OWNER",
    icon: "bi-shop-window",
    description:
      "Review Shop oversight, team access and business operations.",
    capabilities: [
      "View Shop information",
      "Review team members",
      "Monitor inventory activity",
      "View sales and reports",
    ],
  },
  {
    value: "ADMIN",
    label: "ADMIN",
    icon: "bi-person-gear",
    description:
      "Manage permitted inventory and administration operations.",
    capabilities: [
      "Manage products",
      "Manage categories and suppliers",
      "Update inventory",
      "Review invoices and reports",
    ],
  },
  {
    value: "STAFF",
    label: "STAFF",
    icon: "bi-person-badge",
    description:
      "Perform authorized daily inventory and sales work.",
    capabilities: [
      "View products",
      "Check stock",
      "Create sales",
      "View permitted records",
    ],
  },
];

function LandingDemoSection() {
  const [
    selectedShopCode,
    setSelectedShopCode,
  ] = useState(
    DEMO_SHOPS[0].code
  );

  const [
    selectedRole,
    setSelectedRole,
  ] = useState(
    DEMO_ROLES[0].value
  );

  const [
    demoMessage,
    setDemoMessage,
  ] = useState("");

  const selectedShop =
    useMemo(
      () =>
        DEMO_SHOPS.find(
          (shop) =>
            shop.code ===
            selectedShopCode
        ) ?? DEMO_SHOPS[0],
      [selectedShopCode]
    );

  const selectedRoleDetails =
    useMemo(
      () =>
        DEMO_ROLES.find(
          (role) =>
            role.value ===
            selectedRole
        ) ?? DEMO_ROLES[0],
      [selectedRole]
    );

  const handleShopSelect = (
    shopCode
  ) => {
    setSelectedShopCode(
      shopCode
    );

    setDemoMessage("");
  };

  const handleRoleSelect = (
    role
  ) => {
    setSelectedRole(role);
    setDemoMessage("");
  };

  const handleStartDemo = () => {
        setDemoMessage(
        `${selectedShop.name} and the ${selectedRoleDetails.label} role are selected. This is currently a frontend preview; isolated demo authentication will be connected during the demo-backend module.`
        );
  };

  return (
    <section
      id="demo"
      className="inventory-landing-demo-section"
      aria-labelledby="inventory-landing-demo-title"
    >
      <div className="container">
        <div className="inventory-landing-demo-shell">
          <div className="inventory-landing-demo-heading">
            <div>
              <p className="inventory-landing-section-eyebrow">
                Public product demonstration
              </p>

              <h2 id="inventory-landing-demo-title">
                Explore InventoryFlow using
                safe fictional business data
              </h2>
            </div>

            <p>
            Select a fictional Shop and role
            to preview how the planned public
            demonstration will work. Isolated
            temporary sessions will be connected
            during the dedicated demo-backend
            module.
            </p>
          </div>

          <div className="inventory-landing-demo-status-banner">
            <span>
              <i
                className="bi bi-shield-check"
                aria-hidden="true"
              ></i>
            </span>

            <div>
            <strong>
               Fictional demonstration data
            </strong>

            <p>
                The current selector is a frontend
                preview only. It does not expose
                PLATFORM_ADMIN access, real customer
                credentials or production business
                information.
            </p>
            </div>
          </div>

          <div className="inventory-landing-demo-content">
            <div className="inventory-landing-demo-selection-column">
              <div className="inventory-landing-demo-step-heading">
                <span>
                  1
                </span>

                <div>
                  <small>
                    Choose a business
                  </small>

                  <h3>
                    Select a demo Shop
                  </h3>
                </div>
              </div>

              <div className="inventory-landing-demo-shop-grid">
                {DEMO_SHOPS.map(
                  (shop) => {
                    const active =
                      selectedShopCode ===
                      shop.code;

                    return (
                      <button
                        key={shop.code}
                        type="button"
                        className={`inventory-landing-demo-shop-card ${
                          active
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          handleShopSelect(
                            shop.code
                          )
                        }
                        aria-pressed={
                          active
                        }
                      >
                        <span className="inventory-landing-demo-shop-icon">
                          <i
                            className={`bi ${shop.icon}`}
                            aria-hidden="true"
                          ></i>
                        </span>

                        <span className="inventory-landing-demo-shop-content">
                          <strong>
                            {shop.name}
                          </strong>

                          <small>
                            {shop.type}
                          </small>

                          <p>
                            {shop.description}
                          </p>
                        </span>

                        <span className="inventory-landing-demo-shop-select">
                          <i
                            className={`bi ${
                              active
                                ? "bi-check-circle-fill"
                                : "bi-circle"
                            }`}
                            aria-hidden="true"
                          ></i>
                        </span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="inventory-landing-demo-step-heading inventory-landing-demo-role-heading">
                <span>
                  2
                </span>

                <div>
                  <small>
                    Choose access level
                  </small>

                  <h3>
                    Select a role
                  </h3>
                </div>
              </div>

              <div className="inventory-landing-demo-role-grid">
                {DEMO_ROLES.map(
                  (role) => {
                    const active =
                      selectedRole ===
                      role.value;

                    return (
                      <button
                        key={role.value}
                        type="button"
                        className={`inventory-landing-demo-role-card ${
                          active
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          handleRoleSelect(
                            role.value
                          )
                        }
                        aria-pressed={
                          active
                        }
                      >
                        <span>
                          <i
                            className={`bi ${role.icon}`}
                            aria-hidden="true"
                          ></i>
                        </span>

                        <strong>
                          {role.label}
                        </strong>

                        <small>
                          {role.description}
                        </small>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <aside className="inventory-landing-demo-summary">
              <div className="inventory-landing-demo-summary-heading">
                <p>
                  Selected demo
                </p>

            <span>
              Demo interface preview
            </span>
              </div>

              <div className="inventory-landing-demo-selected-shop">
                <span>
                  <i
                    className={`bi ${selectedShop.icon}`}
                    aria-hidden="true"
                  ></i>
                </span>

                <div>
                  <small>
                    Demo Shop
                  </small>

                  <h3>
                    {selectedShop.name}
                  </h3>

                  <p>
                    {selectedShop.type}
                  </p>
                </div>
              </div>

              <div className="inventory-landing-demo-summary-stats">
                <div>
                  <strong>
                    {
                      selectedShop
                        .summary
                        .products
                    }
                  </strong>

                  <span>
                    Products
                  </span>
                </div>

                <div>
                  <strong>
                    {
                      selectedShop
                        .summary
                        .suppliers
                    }
                  </strong>

                  <span>
                    Suppliers
                  </span>
                </div>

                <div>
                  <strong>
                    {
                      selectedShop
                        .summary
                        .invoices
                    }
                  </strong>

                  <span>
                    Invoices
                  </span>
                </div>
              </div>

              <div className="inventory-landing-demo-categories">
                <small>
                  Included categories
                </small>

                <div>
                  {selectedShop
                    .categories
                    .map(
                      (category) => (
                        <span
                          key={
                            category
                          }
                        >
                          {category}
                        </span>
                      )
                    )}
                </div>
              </div>

              <div className="inventory-landing-demo-selected-role">
                <div className="inventory-landing-demo-selected-role-header">
                  <span>
                    <i
                      className={`bi ${selectedRoleDetails.icon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <div>
                    <small>
                      Selected role
                    </small>

                    <strong>
                      {
                        selectedRoleDetails.label
                      }
                    </strong>
                  </div>
                </div>

                <ul>
                  {selectedRoleDetails
                    .capabilities
                    .map(
                      (
                        capability
                      ) => (
                        <li
                          key={
                            capability
                          }
                        >
                          <i
                            className="bi bi-check-circle-fill"
                            aria-hidden="true"
                          ></i>

                          <span>
                            {
                              capability
                            }
                          </span>
                        </li>
                      )
                    )}
                </ul>
              </div>

              <button
                type="button"
                className="btn btn-primary inventory-landing-demo-start-button"
                onClick={
                  handleStartDemo
                }
              >
                <i
                  className="bi bi-play-circle-fill"
                  aria-hidden="true"
                ></i>

                Preview {selectedRoleDetails.label} Demo
              </button>

                <p className="inventory-landing-demo-session-note">
                <i
                    className="bi bi-clock-history"
                    aria-hidden="true"
                ></i>

                Planned isolated demo sessions will
                run for 45 minutes, followed by an
                automatic cleanup grace period.
                </p>

              {demoMessage && (
                <div
                  className="inventory-landing-demo-message"
                  role="status"
                  aria-live="polite"
                >
                  <i
                    className="bi bi-info-circle-fill"
                    aria-hidden="true"
                  ></i>

                  <span>
                    {demoMessage}
                  </span>
                </div>
              )}
            </aside>
          </div>

                    <div className="inventory-landing-demo-restrictions">
            <div>
                <i
                className="bi bi-check-circle-fill"
                aria-hidden="true"
                ></i>

                <span>
                Fictional Shop data
                </span>
            </div>

            <div>
                <i
                className="bi bi-check-circle-fill"
                aria-hidden="true"
                ></i>

                <span>
                OWNER, ADMIN and STAFF preview
                </span>
            </div>

            <div>
                <i
                className="bi bi-clock-history"
                aria-hidden="true"
                ></i>

                <span>
                Isolated sessions planned
                </span>
            </div>

            <div>
                <i
                className="bi bi-x-circle-fill"
                aria-hidden="true"
                ></i>

                <span>
                No PLATFORM_ADMIN access
                </span>
            </div>

            <div>
                <i
                className="bi bi-x-circle-fill"
                aria-hidden="true"
                ></i>

                <span>
                No real customer data
                </span>
            </div>
            </div>
        </div>
      </div>
    </section>
  );
}

export default LandingDemoSection;