import { Link } from "react-router-dom";

const ACCESS_STEPS = [
  {
    number: "01",
    title: "Submit Shop details",
    description:
      "Provide basic business and OWNER information through the public access-request form.",
  },
  {
    number: "02",
    title: "Platform review",
    description:
      "InventoryFlow reviews the submitted Shop information before creating platform access.",
  },
  {
    number: "03",
    title: "Secure OWNER invitation",
    description:
      "After approval, the OWNER receives a secure invitation to create a password and activate access.",
  },
];

function LandingFinalCta() {
  return (
    <section
      className="inventory-landing-final-cta-section"
      aria-labelledby="inventory-landing-final-cta-title"
    >
      <div className="container">
        <div className="inventory-landing-final-cta-shell">
          <div
            className="inventory-landing-final-cta-decoration inventory-landing-final-cta-decoration-one"
            aria-hidden="true"
          ></div>

          <div
            className="inventory-landing-final-cta-decoration inventory-landing-final-cta-decoration-two"
            aria-hidden="true"
          ></div>

          <div className="inventory-landing-final-cta-content">
            <div className="inventory-landing-final-cta-copy">
              <p className="inventory-landing-final-cta-eyebrow">
                Controlled Shop onboarding
              </p>

              <h2 id="inventory-landing-final-cta-title">
                Bring your inventory operations
                into one connected workspace
              </h2>

              <p className="inventory-landing-final-cta-description">
                Submit a Shop-access request to
                begin the InventoryFlow
                onboarding process. Each request
                is reviewed before an OWNER
                account and Shop workspace are
                activated.
              </p>

              <div className="inventory-landing-final-cta-actions">
                <Link
                  to="/register-shop"
                  className="btn btn-light inventory-landing-final-cta-primary"
                >
                  <i
                    className="bi bi-shop-window"
                    aria-hidden="true"
                  ></i>

                  Request Shop Access
                </Link>

                <a
                  href="#demo"
                  className="btn inventory-landing-final-cta-secondary"
                >
                  <i
                    className="bi bi-play-circle"
                    aria-hidden="true"
                  ></i>

                  Explore Demo
                </a>
              </div>

              <div className="inventory-landing-final-cta-notice">
                <i
                  className="bi bi-shield-check"
                  aria-hidden="true"
                ></i>

                <span>
                  Registration does not create
                  immediate access. InventoryFlow
                  verifies every Shop request
                  before activation.
                </span>
              </div>
            </div>

            <div className="inventory-landing-final-cta-process">
              <div className="inventory-landing-final-cta-process-heading">
                <span>
                  <i
                    className="bi bi-diagram-3-fill"
                    aria-hidden="true"
                  ></i>
                </span>

                <div>
                  <small>
                    Access process
                  </small>

                  <h3>
                    How Shop onboarding works
                  </h3>
                </div>
              </div>

              <div className="inventory-landing-final-cta-steps">
                {ACCESS_STEPS.map(
                  (step, index) => (
                    <article
                      key={step.number}
                      className="inventory-landing-final-cta-step"
                    >
                      <div className="inventory-landing-final-cta-step-marker">
                        <span>
                          {step.number}
                        </span>

                        {index <
                          ACCESS_STEPS.length -
                            1 && (
                          <div
                            aria-hidden="true"
                          ></div>
                        )}
                      </div>

                      <div>
                        <h4>
                          {step.title}
                        </h4>

                        <p>
                          {step.description}
                        </p>
                      </div>
                    </article>
                  )
                )}
              </div>

              <div className="inventory-landing-final-cta-login-note">
                <span>
                  Already have an InventoryFlow
                  account?
                </span>

                <Link to="/login">
                  Sign in securely

                  <i
                    className="bi bi-arrow-right"
                    aria-hidden="true"
                  ></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingFinalCta;