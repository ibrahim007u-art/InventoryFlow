// React hooks for form state and redirect lifecycle.
import { useEffect, useState } from "react";

// Router tools for reading the token and navigating after success.
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

// Existing authentication API service.
import authService from "../../services/authService";

// Reusable password input.
import PasswordField from "../../components/auth/PasswordField";

// Common password validation.
import {
  getPasswordRequirements,
  validateStrongPassword,
} from "../../utils/passwordValidation";

// Existing authentication design.
import "../../styles/auth.css";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  /*
   * Reads:
   * /reset-password?token=...
   */
  const resetToken = String(
    searchParams.get("token") ?? ""
  ).trim();

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmNewPassword: "",
  });

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [errors, setErrors] = useState({
    newPassword: "",
    confirmNewPassword: "",
    general: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  /*
   * Redirect to login shortly after a successful password reset.
   */
  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const redirectTimer = window.setTimeout(() => {
      navigate("/login", {
        replace: true,
      });
    }, 3000);

    return () => {
      window.clearTimeout(redirectTimer);
    };
  }, [successMessage, navigate]);

  /*
   * Update form fields and clear previous validation errors.
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
      general: "",
    }));
  };

  /*
   * Validate both password fields.
   */
  const validateForm = () => {
    const validationErrors = {
      newPassword: "",
      confirmNewPassword: "",
      general: "",
    };

    validationErrors.newPassword =
      validateStrongPassword(
        formData.newPassword,
        "New password"
      );

    if (!formData.confirmNewPassword) {
      validationErrors.confirmNewPassword =
        "Confirm new password is required.";
    } else if (
      formData.newPassword !== formData.confirmNewPassword
    ) {
      validationErrors.confirmNewPassword =
        "Passwords do not match.";
    }

    setErrors(validationErrors);

    return (
      !validationErrors.newPassword &&
      !validationErrors.confirmNewPassword
    );
  };

  /*
   * Submit the reset-password request.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !resetToken) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setSuccessMessage("");

      setErrors({
        newPassword: "",
        confirmNewPassword: "",
        general: "",
      });

      /*
       * Exact backend request:
       *
       * POST /api/auth/reset-password
       *
       * {
       *   token,
       *   newPassword,
       *   confirmNewPassword
       * }
       */
      const response = await authService.resetPassword({
        token: resetToken,
        newPassword: formData.newPassword,
        confirmNewPassword:
          formData.confirmNewPassword,
      });

      setSuccessMessage(
        response.data?.message ||
          "Password reset successfully. You can now sign in."
      );

      /*
       * Remove password values from page state.
       */
      setFormData({
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (requestError) {
      const backendMessage =
        requestError.response?.data?.message || "";

      const normalizedMessage =
        backendMessage.toLowerCase();

      let errorMessage =
        backendMessage ||
        "Unable to reset your password. Please try again.";

      if (!requestError.response) {
        errorMessage =
          "Unable to connect to the server. Confirm that the backend is running.";
      } else if (normalizedMessage.includes("expired")) {
        errorMessage =
          "This password-reset link has expired. Request a new reset link.";
      } else if (
        normalizedMessage.includes("used") ||
        normalizedMessage.includes("already")
      ) {
        errorMessage =
          "This password-reset link has already been used. Request a new link.";
      } else if (
        normalizedMessage.includes("invalid") ||
        normalizedMessage.includes("token")
      ) {
        errorMessage =
          "This password-reset link is invalid. Request a new reset link.";
      } else if (
        normalizedMessage.includes("password")
      ) {
        errorMessage =
          backendMessage ||
          "The password does not meet the required security rules.";
      }

      setErrors((currentErrors) => ({
        ...currentErrors,
        general: errorMessage,
      }));
    } finally {
      setLoading(false);
    }
  };

  /*
   * Missing-token view.
   */
  if (!resetToken) {
    return (
      <div className="inventory-auth-page">
        <main className="inventory-auth-shell inventory-auth-shell-single">
          <section className="inventory-auth-form-panel inventory-auth-form-panel-single">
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
              <div className="inventory-auth-page-icon inventory-auth-page-icon-danger">
                <i className="bi bi-link-45deg"></i>
              </div>

              <div className="inventory-auth-form-heading">
                <p className="inventory-auth-eyebrow text-danger">
                  Invalid reset link
                </p>

                <h2>Reset token is missing</h2>

                <p>
                  This link cannot be used because it does not
                  contain a password-reset token.
                </p>
              </div>

              <div
                className="alert alert-danger inventory-auth-alert"
                role="alert"
              >
                <i className="bi bi-exclamation-circle-fill"></i>

                <span>
                  Request a new password-reset link and use the
                  complete link received in your email.
                </span>
              </div>

              <Link
                to="/forgot-password"
                className="btn btn-primary inventory-auth-submit-button"
              >
                <i className="bi bi-arrow-repeat"></i>
                Request New Link
              </Link>

              <div className="inventory-auth-back-link">
                <Link to="/login">
                  <i className="bi bi-arrow-left"></i>
                  Back to Login
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="inventory-auth-page">
      {/* Authentication background decorations */}
      <div
        className="inventory-auth-decoration inventory-auth-decoration-one"
        aria-hidden="true"
      ></div>

      <div
        className="inventory-auth-decoration inventory-auth-decoration-two"
        aria-hidden="true"
      ></div>

      <main className="inventory-auth-shell inventory-auth-shell-single">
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
            <div className="inventory-auth-page-icon">
              <i className="bi bi-shield-lock-fill"></i>
            </div>

            <div className="inventory-auth-form-heading">
              <p className="inventory-auth-eyebrow text-primary">
                Secure password reset
              </p>

              <h2>Create a new password</h2>

              <p>
                Enter and confirm a strong password for your
                InventoryFlow account.
              </p>
            </div>

            {/* Successful password reset */}
            {successMessage && (
              <>
                <div
                  className="alert alert-success inventory-auth-alert"
                  role="status"
                  aria-live="polite"
                >
                  <i className="bi bi-check-circle-fill"></i>
                  <span>{successMessage}</span>
                </div>

                <p className="inventory-auth-redirect-message">
                  Redirecting to login shortly...
                </p>

                <Link
                  to="/login"
                  className="btn btn-primary inventory-auth-submit-button"
                >
                  <i className="bi bi-box-arrow-in-right"></i>
                  Go to Login
                </Link>
              </>
            )}

            {/* API error */}
            {errors.general && !successMessage && (
              <div
                className="alert alert-danger inventory-auth-alert"
                role="alert"
                aria-live="assertive"
              >
                <i className="bi bi-exclamation-circle-fill"></i>
                <span>{errors.general}</span>
              </div>
            )}

            {!successMessage && (
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <PasswordField
                    id="resetNewPassword"
                    label="New password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    showPassword={showNewPassword}
                    onToggleVisibility={() => {
                      setShowNewPassword(
                        (currentValue) => !currentValue
                      );
                    }}
                    error={errors.newPassword}
                    disabled={loading}
                    placeholder="Enter your new password"
                  />
                </div>

                <div className="mb-3">
                  <PasswordField
                    id="resetConfirmPassword"
                    label="Confirm new password"
                    name="confirmNewPassword"
                    value={formData.confirmNewPassword}
                    onChange={handleInputChange}
                    showPassword={showConfirmPassword}
                    onToggleVisibility={() => {
                      setShowConfirmPassword(
                        (currentValue) => !currentValue
                      );
                    }}
                    error={errors.confirmNewPassword}
                    disabled={loading}
                    placeholder="Confirm your new password"
                  />
                </div>

                {/* Password security rules */}
                <div className="inventory-auth-requirements">
                  <strong>Password requirements</strong>

                  <ul>
                    {getPasswordRequirements().map(
                      (requirement) => (
                        <li key={requirement}>
                          {requirement}
                        </li>
                      )
                    )}
                  </ul>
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
                      Resetting password...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle"></i>
                      Reset Password
                    </>
                  )}
                </button>
              </form>
            )}

            {!successMessage && (
              <div className="inventory-auth-back-link">
                <Link to="/login">
                  <i className="bi bi-arrow-left"></i>
                  Back to Login
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default ResetPasswordPage;