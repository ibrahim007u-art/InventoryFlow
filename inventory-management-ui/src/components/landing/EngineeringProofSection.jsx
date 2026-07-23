const ENGINEERING_LAYERS = [
  {
    label: "Frontend",
    icon: "bi-window-stack",
    technologies: [
      "React",
      "Vite",
      "React Router",
      "Axios",
      "Bootstrap",
    ],
    description:
      "Responsive pages, protected routes, API integration, validation and role-aware interfaces.",
  },
  {
    label: "Backend",
    icon: "bi-cpu-fill",
    technologies: [
      "Java 21",
      "Spring Boot",
      "REST APIs",
      "Validation",
      "Spring Data JPA",
    ],
    description:
      "Business services, transaction handling, API validation, data relationships and professional errors.",
  },
  {
    label: "Security",
    icon: "bi-shield-lock-fill",
    technologies: [
      "Spring Security",
      "JWT",
      "BCrypt",
      "Role Authorization",
      "Session Revocation",
    ],
    description:
      "Authentication and authorization enforced through backend security policies.",
  },
  {
    label: "Database",
    icon: "bi-database-fill-gear",
    technologies: [
      "MySQL",
      "Flyway",
      "Foreign Keys",
      "Relational Mapping",
      "Audit Records",
    ],
    description:
      "Structured relational data with version-controlled schema evolution and connected business entities.",
  },
];

const PROJECT_PROOF = [
  {
    value: "4",
    label:
      "Application roles",
  },
  {
    value: "9+",
    label:
      "Business modules",
  },
  {
    value: "REST",
    label:
      "API architecture",
  },
  {
    value: "E2E",
    label:
      "Full-stack workflow",
  },
];

function EngineeringProofSection() {
  return (
    <section
      id="technology"
      className="inventory-landing-engineering-section"
      aria-labelledby="inventory-landing-engineering-title"
    >
      <div className="container">
        <div className="inventory-landing-engineering-heading">
          <div>
            <p className="inventory-landing-section-eyebrow">
              Engineering proof
            </p>

            <h2 id="inventory-landing-engineering-title">
              Built as an end-to-end Java
              full-stack product
            </h2>
          </div>

          <p>
            InventoryFlow demonstrates how a
            responsive React frontend,
            secured Spring Boot backend and
            relational MySQL database work
            together in one complete business
            application.
          </p>
        </div>

        <div className="inventory-landing-engineering-proof-grid">
          {PROJECT_PROOF.map(
            (item) => (
              <div
                key={item.label}
                className="inventory-landing-engineering-proof-item"
              >
                <strong>
                  {item.value}
                </strong>

                <span>
                  {item.label}
                </span>
              </div>
            )
          )}
        </div>

        <div className="inventory-landing-engineering-layer-grid">
          {ENGINEERING_LAYERS.map(
            (layer) => (
              <article
                key={layer.label}
                className="inventory-landing-engineering-card"
              >
                <div className="inventory-landing-engineering-card-header">
                  <span>
                    <i
                      className={`bi ${layer.icon}`}
                      aria-hidden="true"
                    ></i>
                  </span>

                  <h3>
                    {layer.label}
                  </h3>
                </div>

                <p>
                  {layer.description}
                </p>

                <div className="inventory-landing-engineering-technologies">
                  {layer.technologies.map(
                    (technology) => (
                      <span key={technology}>
                        {technology}
                      </span>
                    )
                  )}
                </div>
              </article>
            )
          )}
        </div>

        <div className="inventory-landing-project-story">
          <div className="inventory-landing-project-story-icon">
            <i
              className="bi bi-code-square"
              aria-hidden="true"
            ></i>
          </div>

          <div>
            <p className="inventory-landing-project-story-eyebrow">
              Portfolio and interview project
            </p>

            <h3>
              Designed and developed by
              Muhammed Ibrahim U
            </h3>

            <p>
              InventoryFlow was built to solve
              a practical SMB inventory
              problem while demonstrating
              frontend development, backend
              API design, relational database
              modelling, security,
              authorization and deployment
              preparation.
            </p>
          </div>

          <a
            href="#demo"
            className="btn btn-primary"
          >
            Explore the demo

            <i
              className="bi bi-arrow-right"
              aria-hidden="true"
            ></i>
          </a>
        </div>
      </div>
    </section>
  );
}

export default EngineeringProofSection;