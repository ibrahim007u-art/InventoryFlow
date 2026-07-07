// React hooks for component state and page lifecycle.
import { useEffect, useState } from "react";

// React Router tools for navigation and authentication links.
import { Link, useNavigate } from "react-router-dom";

// Existing InventoryFlow authentication API service.
import authService from "../../services/authService";

// Existing InventoryFlow token and user-storage utilities.
import {
  isAuthenticated,
  removeAuthData,
  saveAuthData,
  saveUser,
} from "../../utils/authUtil";

// Authentication-page styling.
import "../../styles/auth.css";

/*
 * This localStorage key stores only the remembered email.
 * The user's password is never saved.
 */
const REMEMBERED_EMAIL_KEY = "inventoryflow_remembered_email";

/*
 * Current InventoryFlow application roles.
 */
const ALLOWED_LOGIN_ROLES = ["ADMIN", "STAFF"];

function LoginPage() {
  const navigate = useNavigate();

  /*
   * Load the previously remembered email when the page opens.
   */
  const [email, setEmail] = useState(() => {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || "";
  });

  /*
   * Password always starts empty for security.
   */
  const [password, setPassword] = useState("");

  /*
   * Automatically enable the checkbox when an email was remembered.
   */
  const [rememberEmail, setRememberEmail] = useState(() => {
    return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
  });

  /*
   * Controls password visibility.
   */
  const [showPassword, setShowPassword] = useState(false);

  /*
   * Controls the login request loading state.
   */
  const [loading, setLoading] = useState(false);

  /*
   * Controls the existing-session verification state.
   */
  const [checkingSession, setCheckingSession] = useState(true);

  /*
   * Separate validation and API error messages.
   */
  const [errors, setErrors] = useState({
    email: "",
    password: "",
    general: "",
  });

  /*
   * Check whether a valid authenticated session already exists.
   *
   * Flow:
   * 1. Check whether a token exists.
   * 2. Call GET /api/users/me.
   * 3. Confirm that the role is ADMIN or STAFF.
   * 4. Redirect valid users to /dashboard.
   * 5. Remove invalid or expired authentication data.
   */
  useEffect(() => {
    let componentIsActive = true;

    const verifyExistingSession = async () => {
      if (!isAuthenticated()) {
        if (componentIsActive) {
          setCheckingSession(false);
        }

        return;
      }

      try {
        const response = await authService.getCurrentUser();

        const currentUser = response.data;

        const normalizedRole = String(currentUser?.role ?? "")
          .trim()
          .toUpperCase();

        if (!ALLOWED_LOGIN_ROLES.includes(normalizedRole)) {
          removeAuthData();

          if (componentIsActive) {
            setCheckingSession(false);
          }

          return;
        }

        /*
         * Refresh the locally stored user information.
         */
        saveUser({
          ...currentUser,
          role: normalizedRole,
        });

        if (componentIsActive) {
          navigate("/dashboard", {
            replace: true,
          });
        }
      } catch {
        /*
         * Remove expired, malformed or invalid authentication data.
         */
        removeAuthData();

        if (componentIsActive) {
          setCheckingSession(false);
        }
      }
    };

    verifyExistingSession();

    return () => {
      componentIsActive = false;
    };
  }, [navigate]);

  /*
   * Validate email and password before calling the backend.
   */
  const validateForm = (normalizedEmail) => {
    const validationErrors = {
      email: "",
      password: "",
      general: "",
    };

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (normalizedEmail === "") {
      validationErrors.email = "Email address is required.";
    } else if (!emailPattern.test(normalizedEmail)) {
      validationErrors.email = "Enter a valid email address.";
    } else if (normalizedEmail.length > 150) {
      validationErrors.email =
        "Email address must not exceed 150 characters.";
    }

    /*
     * Do not trim passwords.
     * Spaces may legally be part of a password.
     */
    if (password === "") {
      validationErrors.password = "Password is required.";
    } else if (password.length > 72) {
      validationErrors.password =
        "Password must not exceed 72 characters.";
    }

    setErrors(validationErrors);

    return (
      validationErrors.email === "" &&
      validationErrors.password === ""
    );
  };

  /*
   * Update the email and clear old email/API errors.
   */
  const handleEmailChange = (event) => {
    setEmail(event.target.value);

    setErrors((currentErrors) => ({
      ...currentErrors,
      email: "",
      general: "",
    }));
  };

  /*
   * Update the password and clear old password/API errors.
   */
  const handlePasswordChange = (event) => {
    setPassword(event.target.value);

    setErrors((currentErrors) => ({
      ...currentErrors,
      password: "",
      general: "",
    }));
  };

  /*
   * Submit the login form.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    /*
     * Prevent duplicate requests.
     */
    if (loading || checkingSession) {
      return;
    }

    /*
     * Normalize the email before validation and submission.
     */
    const normalizedEmail = email.trim().toLowerCase();

    if (!validateForm(normalizedEmail)) {
      return;
    }

    try {
      setLoading(true);

      setErrors({
        email: "",
        password: "",
        general: "",
      });

      /*
       * Calls:
       * POST /api/auth/login
       */
      const response = await authService.login({
        email: normalizedEmail,
        password,
      });

      const authData = response.data;

      /*
       * Confirm that the backend returned a JWT.
       */
      if (!authData?.token) {
        setErrors((currentErrors) => ({
          ...currentErrors,
          general:
            "Login succeeded, but an authentication token was not received.",
        }));

        return;
      }

      const normalizedRole = String(authData.role ?? "")
        .trim()
        .toUpperCase();

      /*
       * Only ADMIN and STAFF can currently access InventoryFlow.
       */
      if (!ALLOWED_LOGIN_ROLES.includes(normalizedRole)) {
        removeAuthData();

        setErrors((currentErrors) => ({
          ...currentErrors,
          general:
            "Your account does not have permission to access InventoryFlow.",
        }));

        return;
      }

      /*
       * Remember only the email when the checkbox is enabled.
       */
      if (rememberEmail) {
        localStorage.setItem(
          REMEMBERED_EMAIL_KEY,
          normalizedEmail
        );
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      /*
       * Save:
       * - JWT
       * - Token type
       * - Current user
       *
       * Uses your existing authentication utility.
       */
      saveAuthData({
        ...authData,
        email: normalizedEmail,
        role: normalizedRole,
      });

      /*
       * Redirect successful ADMIN and STAFF users.
       */
      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      const status = error.response?.status;

      let errorMessage =
        error.response?.data?.message ||
        "Unable to sign in. Please try again.";

      if (status === 400) {
        errorMessage =
          error.response?.data?.message ||
          "Check the entered email and password.";
      } else if (status === 401) {
        errorMessage =
          "Invalid email or password. Please check your credentials.";
      } else if (status === 403) {
        errorMessage =
          "Your account does not have permission to access InventoryFlow.";
      } else if (!error.response) {
        errorMessage =
          "Unable to connect to the server. Confirm that the backend is running.";
      }

      setErrors((currentErrors) => ({
        ...currentErrors,
        general: errorMessage,
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inventory-auth-page">
      {/* Decorative background shapes */}
      <div
        className="inventory-auth-decoration inventory-auth-decoration-one"
        aria-hidden="true"
      ></div>

      <div
        className="inventory-auth-decoration inventory-auth-decoration-two"
        aria-hidden="true"
      ></div>

      <main className="inventory-auth-shell">
        {/* Desktop branding and product-information panel */}
        <section className="inventory-auth-brand-panel d-none d-lg-flex">
          <div className="inventory-auth-brand-content">
            {/* InventoryFlow logo */}
            <div className="inventory-auth-logo-box">
              <i className="bi bi-box-seam-fill"></i>
            </div>

            <p className="inventory-auth-eyebrow">
              SMB Inventory Management
            </p>

            <h1>Run your inventory with confidence.</h1>

            <p className="inventory-auth-brand-description">
              Manage products, inventory, suppliers, sales and invoices
              from one secure business workspace.
            </p>

            {/* Main application features */}
            <div className="inventory-auth-feature-list">
              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-boxes"></i>
                </span>

                <div>
                  <strong>Inventory Control</strong>

                  <small>
                    Track available, low-stock and out-of-stock products.
                  </small>
                </div>
              </div>

              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-receipt-cutoff"></i>
                </span>

                <div>
                  <strong>Sales and Billing</strong>

                  <small>
                    Process sales and maintain organized invoice records.
                  </small>
                </div>
              </div>

              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-shield-check"></i>
                </span>

                <div>
                  <strong>Secure Role Access</strong>

                  <small>
                    Protected business access for ADMIN and STAFF users.
                  </small>
                </div>
              </div>
            </div>

            <div className="inventory-auth-brand-footer">
              <i className="bi bi-check-circle-fill"></i>

              <span>
                Secure inventory operations for small and medium
                businesses
              </span>
            </div>
          </div>
        </section>

        {/* Login form section */}
        <section className="inventory-auth-form-panel">
          {/* Branding shown on tablet and mobile */}
          <div className="inventory-auth-mobile-brand d-flex d-lg-none">
            <span className="inventory-auth-mobile-icon">
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <div>
              <strong>InventoryFlow</strong>
              <small>SMB Inventory Management</small>
            </div>
          </div>

          <div className="inventory-auth-form-content">
            {/* Login heading */}
            <div className="inventory-auth-form-heading">
              <p className="inventory-auth-eyebrow text-primary">
                Welcome back
              </p>

              <h2>Sign in to InventoryFlow</h2>

              <p>
                Sign in to manage inventory, stock and sales.
              </p>
            </div>

            {/* Existing JWT verification message */}
            {checkingSession && (
              <div
                className="inventory-auth-session-check"
                role="status"
                aria-live="polite"
              >
                <span
                  className="spinner-border spinner-border-sm text-primary"
                  aria-hidden="true"
                ></span>

                <span>Checking your existing session...</span>
              </div>
            )}

            {/* Backend or login error */}
            {errors.general && (
              <div
                className="alert alert-danger inventory-auth-alert"
                role="alert"
                aria-live="assertive"
              >
                <i className="bi bi-exclamation-circle-fill"></i>

                <span>{errors.general}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Email field */}
              <div className="mb-3">
                <label
                  htmlFor="loginEmail"
                  className="form-label inventory-auth-label"
                >
                  Email address
                </label>

                <div className="input-group inventory-auth-input-group">
                  <span className="input-group-text">
                    <i className="bi bi-envelope"></i>
                  </span>

                  <input
                    id="loginEmail"
                    type="email"
                    className={`form-control ${
                      errors.email ? "is-invalid" : ""
                    }`}
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={handleEmailChange}
                    disabled={loading || checkingSession}
                    autoComplete="username"
                    inputMode="email"
                    maxLength={150}
                    autoFocus
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email
                        ? "loginEmailError"
                        : undefined
                    }
                  />
                </div>

                {errors.email && (
                  <div
                    id="loginEmailError"
                    className="invalid-feedback d-block"
                  >
                    {errors.email}
                  </div>
                )}
              </div>

              {/* Password field */}
              <div className="mb-3">
                <div className="inventory-auth-password-heading">
                  <label
                    htmlFor="loginPassword"
                    className="form-label inventory-auth-label"
                  >
                    Password
                  </label>

                  {/*
                   * The forgot-password page will be implemented in
                   * the next authentication stage.
                   */}
                  <Link
                    to="/forgot-password"
                    className="inventory-auth-forgot-link"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="input-group inventory-auth-input-group">
                  <span className="input-group-text">
                    <i className="bi bi-lock"></i>
                  </span>

                  <input
                    id="loginPassword"
                    type={showPassword ? "text" : "password"}
                    className={`form-control ${
                      errors.password ? "is-invalid" : ""
                    }`}
                    placeholder="Enter your password"
                    value={password}
                    onChange={handlePasswordChange}
                    disabled={loading || checkingSession}
                    autoComplete="current-password"
                    maxLength={72}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password
                        ? "loginPasswordError"
                        : undefined
                    }
                  />

                  {/* Show or hide password */}
                  <button
                    type="button"
                    className="btn inventory-password-toggle"
                    onClick={() => {
                      setShowPassword((currentValue) => !currentValue);
                    }}
                    disabled={loading || checkingSession}
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    title={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    <i
                      className={
                        showPassword
                          ? "bi bi-eye-slash"
                          : "bi bi-eye"
                      }
                    ></i>
                  </button>
                </div>

                {errors.password && (
                  <div
                    id="loginPasswordError"
                    className="invalid-feedback d-block"
                  >
                    {errors.password}
                  </div>
                )}
              </div>

              {/* Remember email option */}
              <div className="form-check inventory-auth-remember-row">
                <input
                  id="rememberEmail"
                  type="checkbox"
                  className="form-check-input"
                  checked={rememberEmail}
                  onChange={(event) => {
                    setRememberEmail(event.target.checked);
                  }}
                  disabled={loading || checkingSession}
                />

                <label
                  htmlFor="rememberEmail"
                  className="form-check-label"
                >
                  Remember my email
                </label>
              </div>

              {/* Login button */}
              <button
                type="submit"
                className="btn btn-primary inventory-auth-submit-button"
                disabled={loading || checkingSession}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      aria-hidden="true"
                    ></span>

                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right"></i>

                    <span>Sign In</span>
                  </>
                )}
              </button>
            </form>

            {/* No public user-registration link */}
            {/* Authentication support information */}
<div className="inventory-auth-support-box">
  <div className="inventory-auth-support-item">
    <span className="inventory-auth-support-icon">
      <i className="bi bi-key-fill"></i>
    </span>

    <div>
      <strong>Forgot your password?</strong>

      <p>
        Request a secure password-reset link using your registered email.
      </p>

      <Link
        to="/forgot-password"
        className="inventory-auth-support-link"
      >
        Reset account password
        <i className="bi bi-arrow-right"></i>
      </Link>
    </div>
  </div>

  <div className="inventory-auth-support-divider"></div>

  <div className="inventory-auth-support-item">
    <span className="inventory-auth-support-icon">
      <i className="bi bi-person-plus-fill"></i>
    </span>

    <div>
      <strong>Need an InventoryFlow account?</strong>

      <p>
        User accounts are created securely by an InventoryFlow ADMIN.
      </p>

      <span className="inventory-auth-support-note">
        Contact your administrator for access.
      </span>
    </div>
  </div>
</div>

            {/* Security information */}
            <p className="inventory-auth-security-note">
              <i className="bi bi-shield-lock-fill"></i>

              <span>
                Your password is securely transmitted and is never
                stored in this browser.
              </span>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginPage;