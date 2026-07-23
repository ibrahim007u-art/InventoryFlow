const SECURITY_FEATURES = [
  {
    icon: "bi-person-lock",
    title:
      "Secure authentication",
    description:
      "Users sign in through protected authentication APIs using encoded passwords and controlled account states.",
  },
  {
    icon: "bi-key-fill",
    title:
      "JWT access control",
    description:
      "Protected APIs require valid authentication tokens before business data can be accessed.",
  },
  {
    icon: "bi-people-fill",
    title:
      "Backend role authorization",
    description:
      "OWNER, ADMIN, STAFF and PLATFORM_ADMIN permissions are validated by the backend, not only hidden in the frontend.",
  },
  {
    icon: "bi-envelope-check-fill",
    title:
      "Invitation-only onboarding",
    description:
      "Shop owners and team members receive controlled invitations instead of unrestricted public account creation.",
  },
  {
    icon: "bi-arrow-repeat",
    title:
      "Session revocation",
    description:
      "Logout, account lifecycle changes and Shop access changes can invalidate active authentication sessions.",
  },
  {
    icon: "bi-database-lock",
    title:
      "Migration-controlled database",
    description:
      "Flyway preserves a versioned and repeatable history of database schema changes.",
  },
];

function SecuritySection() {
  return (
    <section
      className="inventory-landing-security-section"
      aria-labelledby="inventory-landing-security-title"
    >
      <div className="container">
        <div className="inventory-landing-security-shell">
          <div className="inventory-landing-security-intro">
            <p className="inventory-landing-section-eyebrow inventory-landing-section-eyebrow-light">
              Security architecture
            </p>

                <h2 id="inventory-landing-security-title">
                Secure access for every InventoryFlow role
                </h2>

                <p>
                InventoryFlow protects Shop access
                through secure login, role-based
                permissions, controlled invitations
                and session management.
                </p> 

            <div className="inventory-landing-security-principle">
              <span>
                <i
                  className="bi bi-shield-check"
                  aria-hidden="true"
                ></i>
              </span>

              <div>
                <strong>
                  Backend remains authoritative
                </strong>

                <p>
                  Frontend buttons improve the
                  user experience, but the
                  Spring Boot backend makes the
                  final authorization decision.
                </p>
              </div>
            </div>
          </div>

          <div className="inventory-landing-security-grid">
            {SECURITY_FEATURES.map(
              (feature) => (
                <article
                  key={feature.title}
                  className="inventory-landing-security-card"
                >
                  <span className="inventory-landing-security-card-icon">
                    <i
                      className={`bi ${feature.icon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <div>
                    <h3>
                      {feature.title}
                    </h3>

                    <p>
                      {feature.description}
                    </p>
                  </div>
                </article>
              )
            )}
          </div>
        </div>

                <div className="inventory-landing-security-disclosure">
        <i
            className="bi bi-info-circle-fill"
            aria-hidden="true"
        ></i>

        <p>
            InventoryFlow currently provides
            authenticated and role-based access.
            Complete row-level tenant isolation
            across every business entity remains
            part of the dedicated tenant-isolation
            module.
        </p>
        </div>
      </div>
    </section>
  );
}

export default SecuritySection;