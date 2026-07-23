const ROLE_DETAILS = [
        {
        role: "OWNER",
        icon: "bi-shop-window",
        className:
            "inventory-landing-role-owner",
        title:
            "Shop and team oversight",
        description:
            "The OWNER manages the Shop account and controls access for ADMIN and STAFF team members.",
        capabilities: [
            "Review Shop information",
            "Manage team invitations",
            "Deactivate or reactivate team access",
            "Access the OWNER workspace",
        ],
        demoAvailable: true,
        },
        {
        role: "ADMIN",
        icon: "bi-person-gear",
        className:
            "inventory-landing-role-admin",
        title:
            "Inventory administration",
        description:
            "The ADMIN manages authorized product, supplier, stock and reporting operations.",
        capabilities: [
            "Manage categories and suppliers",
            "Create and update products",
            "Control permitted stock operations",
            "Review invoices and reports",
        ],
        demoAvailable: true,
        },
        {
        role: "STAFF",
        icon: "bi-person-badge",
        className:
            "inventory-landing-role-staff",
        title:
            "Daily operational access",
        description:
            "STAFF users perform permitted inventory and sales work without unrestricted administration access.",
        capabilities: [
            "View products and inventory",
            "Perform permitted stock operations",
            "Create customer sales",
            "Review authorized records",
        ],
        demoAvailable: true,
        },
];

function RoleAccessSection() {
  return (
    <section
      id="roles"
      className="inventory-landing-roles-section"
      aria-labelledby="inventory-landing-roles-title"
    >
      <div className="container">
        <div className="inventory-landing-section-heading inventory-landing-section-heading-centered">
          <p className="inventory-landing-section-eyebrow">
            Role-based product experience
          </p>

          <h2 id="inventory-landing-roles-title">
            The right access for every
            responsibility
          </h2>

          <p>
            InventoryFlow uses backend
            authorization to provide different
            capabilities for OWNER, ADMIN and
            STAFF users inside the same
            application.
          </p>
        </div>

        <div className="inventory-landing-role-grid">
          {ROLE_DETAILS.map((role) => (
            <article
              key={role.role}
              className={`inventory-landing-role-card ${role.className}`}
            >
              <div className="inventory-landing-role-card-header">
                <span className="inventory-landing-role-icon">
                  <i
                    className={`bi ${role.icon}`}
                    aria-hidden="true"
                  ></i>
                </span>

                <span className="inventory-landing-role-name">
                  {role.role}
                </span>
              </div>

              <h3>
                {role.title}
              </h3>

              <p className="inventory-landing-role-description">
                {role.description}
              </p>

              <ul className="inventory-landing-role-capabilities">
                {role.capabilities.map(
                  (capability) => (
                    <li key={capability}>
                      <i
                        className="bi bi-check-circle-fill"
                        aria-hidden="true"
                      ></i>

                      <span>
                        {capability}
                      </span>
                    </li>
                  )
                )}
              </ul>

              <div className="inventory-landing-role-demo-status">
                <i
                  className="bi bi-play-circle-fill"
                  aria-hidden="true"
                ></i>

                <span>
                  Public demo access planned
                </span>
              </div>
            </article>
          ))}
        </div>

        <aside className="inventory-landing-platform-admin-note">
          <div className="inventory-landing-platform-admin-icon">
            <i
              className="bi bi-shield-lock-fill"
              aria-hidden="true"
            ></i>
          </div>

          <div>
            <div className="inventory-landing-platform-admin-heading">
              <span>
                PLATFORM_ADMIN
              </span>

              <small>
                Restricted access
              </small>
            </div>

            <h3>
              Platform operations remain
              private
            </h3>

            <p>
              PLATFORM_ADMIN reviews Shop
              onboarding requests, manages
              owner invitations and controls
              platform-level Shop activation.
              This role is explained publicly,
              but its credentials and workspace
              are not exposed in the demo.
            </p>
          </div>

          <span className="inventory-landing-platform-admin-badge">
            No public credentials
          </span>
        </aside>
      </div>
    </section>
  );
}

export default RoleAccessSection;