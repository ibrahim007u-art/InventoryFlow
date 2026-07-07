// React state hook for handling form values and request status.
import { useState } from "react";

// React Router link for returning to the login page.
import { Link } from "react-router-dom";

// Existing InventoryFlow authentication API service.
import authService from "../../services/authService";

// Reuse the existing authentication design.
import "../../styles/auth.css";

function ForgotPasswordPage() {
  // Email entered by the user.
  const [email, setEmail] = useState("");

  // Prevents duplicate submissions and displays the spinner.
  const [loading, setLoading] = useState(false);

  // Field-level validation message.
  const [emailError, setEmailError] = useState("");

  // General API or connection error.
  const [error, setError] = useState("");

  // Generic security-safe success message.
  const [successMessage, setSuccessMessage] = useState("");

  /*
   * Validates the email before calling the backend.
   */
  const validateEmail = (normalizedEmail) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (normalizedEmail === "") {
      return "Email address is required.";
    }

    if (!emailPattern.test(normalizedEmail)) {
      return "Enter a valid email address.";
    }

    if (normalizedEmail.length > 150) {
      return "Email address must not exceed 150 characters.";
    }

    return "";
  };

  /*
   * Updates the email field and removes old messages.
   */
  const handleEmailChange = (event) => {
    setEmail(event.target.value);
    setEmailError("");
    setError("");
    setSuccessMessage("");
  };

  /*
   * Sends the forgot-password request.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Prevent repeated clicks while the request is running.
    if (loading) {
      return;
    }

    // Normalize email exactly like the login page.
    const normalizedEmail = email.trim().toLowerCase();

    const validationMessage = validateEmail(normalizedEmail);

    if (validationMessage) {
      setEmailError(validationMessage);
      return;
    }

    try {
      setLoading(true);
      setEmailError("");
      setError("");
      setSuccessMessage("");

      /*
       * Backend request:
       *
       * POST /api/auth/forgot-password
       *
       * {
       *   "email": "user@example.com"
       * }
       */
      await authService.forgotPassword({
        email: normalizedEmail,
      });

      /*
       * Do not reveal whether the email exists.
       * Always show a generic success response.
       */
      setSuccessMessage(
        "If an account exists for this email, password-reset instructions have been sent."
      );
    } catch (requestError) {
      const status = requestError.response?.status;

      /*
       * Unknown emails must not be exposed.
       *
       * If the backend returns 404 for an unknown email,
       * the frontend still displays the generic success message.
       */
      if (status === 404) {
        setSuccessMessage(
          "If an account exists for this email, password-reset instructions have been sent."
        );

        return;
      }

      if (status === 400) {
        setError(
          requestError.response?.data?.message ||
            "Check the email address and try again."
        );
      } else if (!requestError.response) {
        setError(
          "Unable to connect to the server. Confirm that the backend is running."
        );
      } else {
        setError(
          "Unable to process the password-reset request. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inventory-auth-page">
      {/* Decorative background circles */}
      <div
        className="inventory-auth-decoration inventory-auth-decoration-one"
        aria-hidden="true"
      ></div>

      <div
        className="inventory-auth-decoration inventory-auth-decoration-two"
        aria-hidden="true"
      ></div>

      <main className="inventory-auth-shell inventory-auth-shell-single">
        {/* InventoryFlow authentication form */}
        <section className="inventory-auth-form-panel inventory-auth-form-panel-single">
          {/* InventoryFlow branding */}
          <div className="inventory-auth-mobile-brand d-flex">
            <span className="inventory-auth-mobile-icon">
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <div>
              <strong>InventoryFlow</strong>
              <small>SMB Inventory Management</small>
            </div>
          </div>

          <div className="inventory-auth-form-content">
            {/* Page icon */}
            <div className="inventory-auth-page-icon">
              <i className="bi bi-key-fill"></i>
            </div>

            {/* Page heading */}
            <div className="inventory-auth-form-heading">
              <p className="inventory-auth-eyebrow text-primary">
                Password recovery
              </p>

              <h2>Forgot your password?</h2>

              <p>
                Enter your registered email address. We will send
                password-reset instructions when an account is available.
              </p>
            </div>

            {/* Generic success message */}
            {successMessage && (
              <div
                className="alert alert-success inventory-auth-alert"
                role="status"
                aria-live="polite"
              >
                <i className="bi bi-check-circle-fill"></i>

                <span>{successMessage}</span>
              </div>
            )}

            {/* API or connection error */}
            {error && (
              <div
                className="alert alert-danger inventory-auth-alert"
                role="alert"
                aria-live="assertive"
              >
                <i className="bi bi-exclamation-circle-fill"></i>

                <span>{error}</span>
              </div>
            )}

            {/* Hide the form after successful submission */}
            {!successMessage && (
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-4">
                  <label
                    htmlFor="forgotPasswordEmail"
                    className="form-label inventory-auth-label"
                  >
                    Email address
                  </label>

                  <div className="input-group inventory-auth-input-group">
                    <span className="input-group-text">
                      <i className="bi bi-envelope"></i>
                    </span>

                    <input
                      id="forgotPasswordEmail"
                      type="email"
                      className={`form-control ${
                        emailError ? "is-invalid" : ""
                      }`}
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={handleEmailChange}
                      disabled={loading}
                      autoComplete="email"
                      inputMode="email"
                      maxLength={150}
                      autoFocus
                      aria-invalid={Boolean(emailError)}
                      aria-describedby={
                        emailError
                          ? "forgotPasswordEmailError"
                          : undefined
                      }
                    />
                  </div>

                  {emailError && (
                    <div
                      id="forgotPasswordEmailError"
                      className="invalid-feedback d-block"
                    >
                      {emailError}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary inventory-auth-submit-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      ></span>

                      <span>Sending instructions...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill"></i>

                      <span>Send Reset Link</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Shown after successful request */}
            {successMessage && (
              <button
                type="button"
                className="btn btn-outline-primary w-100 inventory-auth-secondary-button"
                onClick={() => {
                  setSuccessMessage("");
                  setEmail("");
                }}
              >
                <i className="bi bi-arrow-repeat"></i>
                Try another email
              </button>
            )}

            {/* Return to login */}
            <div className="inventory-auth-back-link">
              <Link to="/login">
                <i className="bi bi-arrow-left"></i>
                Back to Login
              </Link>
            </div>

            {/* Security information */}
            <div className="inventory-auth-help">
              <i className="bi bi-shield-check"></i>

              <p>
                For security, InventoryFlow does not reveal whether an
                email address is registered.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ForgotPasswordPage;