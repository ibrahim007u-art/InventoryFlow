import { useEffect, useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import authService from "../../services/authService";

import {
  getRoleHomePath,
  getSafePostLoginPath,
  LOGIN_ALLOWED_ROLES,
  normalizeRole,
  isAuthenticated,
  removeAuthData,
  saveAuthData,
  saveUser,
} from "../../utils/authUtil";

import "../../styles/auth.css";

const REMEMBERED_EMAIL_KEY =
  "inventoryflow_remembered_email";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(() => {
    return (
      localStorage.getItem(
        REMEMBERED_EMAIL_KEY
      ) || ""
    );
  });

  const [password, setPassword] =
    useState("");

  const [
    rememberEmail,
    setRememberEmail,
  ] = useState(() => {
    return Boolean(
      localStorage.getItem(
        REMEMBERED_EMAIL_KEY
      )
    );
  });

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [
    checkingSession,
    setCheckingSession,
  ] = useState(true);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    general: "",
  });

  /*
   * Verify an existing local authentication session.
   *
   * The backend remains the source of truth:
   *
   * GET /api/users/me
   *
   * Successful users are redirected according to role:
   *
   * PLATFORM_ADMIN → /platform/onboarding
   * OWNER          → /owner
   * ADMIN          → /dashboard
   * STAFF          → /dashboard
   */
  useEffect(() => {
    let componentIsActive = true;

    const verifyExistingSession =
      async () => {
        if (!isAuthenticated()) {
          if (componentIsActive) {
            setCheckingSession(false);
          }

          return;
        }

        try {
          const response =
            await authService
              .getCurrentUser();

          const currentUser =
            response.data;

          const normalizedRole =
            normalizeRole(
              currentUser?.role
            );

          if (
            !LOGIN_ALLOWED_ROLES.includes(
              normalizedRole
            )
          ) {
            removeAuthData();

            if (componentIsActive) {
              setCheckingSession(false);
            }

            return;
          }

          saveUser({
            ...currentUser,
            role: normalizedRole,
          });

          if (componentIsActive) {
            navigate(
              getRoleHomePath(
                normalizedRole
              ),
              {
                replace: true,
              }
            );
          }
        } catch {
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

  const validateForm = (
    normalizedEmail
  ) => {
    const validationErrors = {
      email: "",
      password: "",
      general: "",
    };

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (normalizedEmail === "") {
      validationErrors.email =
        "Email address is required.";
    } else if (
      !emailPattern.test(
        normalizedEmail
      )
    ) {
      validationErrors.email =
        "Enter a valid email address.";
    } else if (
      normalizedEmail.length > 150
    ) {
      validationErrors.email =
        "Email address must not exceed 150 characters.";
    }

    /*
     * Passwords must not be trimmed.
     * Spaces may legally be part of a password.
     */
    if (password === "") {
      validationErrors.password =
        "Password is required.";
    } else if (
      password.length > 72
    ) {
      validationErrors.password =
        "Password must not exceed 72 characters.";
    }

    setErrors(validationErrors);

    return (
      validationErrors.email === "" &&
      validationErrors.password === ""
    );
  };

  const handleEmailChange = (
    event
  ) => {
    setEmail(event.target.value);

    setErrors(
      (currentErrors) => ({
        ...currentErrors,
        email: "",
        general: "",
      })
    );
  };

  const handlePasswordChange = (
    event
  ) => {
    setPassword(
      event.target.value
    );

    setErrors(
      (currentErrors) => ({
        ...currentErrors,
        password: "",
        general: "",
      })
    );
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (
      loading ||
      checkingSession
    ) {
      return;
    }

    const normalizedEmail =
      email
        .trim()
        .toLowerCase();

    if (
      !validateForm(
        normalizedEmail
      )
    ) {
      return;
    }

    try {
      setLoading(true);

      setErrors({
        email: "",
        password: "",
        general: "",
      });

      const response =
        await authService.login({
          email: normalizedEmail,
          password,
        });

      const authData =
        response.data;

      if (
        !authData?.accessToken
      ) {
        setErrors(
          (currentErrors) => ({
            ...currentErrors,
            general:
              "Login succeeded, but an authentication token was not received.",
          })
        );

        return;
      }

      const normalizedRole =
        normalizeRole(
          authData.role
        );

      if (
        !LOGIN_ALLOWED_ROLES.includes(
          normalizedRole
        )
      ) {
        removeAuthData();

        setErrors(
          (currentErrors) => ({
            ...currentErrors,
            general:
              "Your account role is not supported by InventoryFlow.",
          })
        );

        return;
      }

      if (rememberEmail) {
        localStorage.setItem(
          REMEMBERED_EMAIL_KEY,
          normalizedEmail
        );
      } else {
        localStorage.removeItem(
          REMEMBERED_EMAIL_KEY
        );
      }

      const authSaved =
        saveAuthData({
          ...authData,
          email:
            authData.email ||
            normalizedEmail,
          role:
            normalizedRole,
        });

      if (!authSaved) {
        removeAuthData();

        setErrors(
          (currentErrors) => ({
            ...currentErrors,
            general:
              "Authentication information could not be stored.",
          })
        );

        return;
      }

      /*
       * Return the user to the originally requested page only
       * when that path belongs to the authenticated role.
       * Otherwise, use the role's normal home page.
       */
      const requestedPath =
        location.state?.from;

      navigate(
        getSafePostLoginPath(
          normalizedRole,
          requestedPath
        ),
        {
          replace: true,
        }
      );
    } catch (error) {
      const status =
        error.response?.status;

      let errorMessage =
        error.response?.data
          ?.message ||
        "Unable to sign in. Please try again.";

      if (status === 400) {
        errorMessage =
          error.response?.data
            ?.message ||
          "Check the entered email and password.";
      } else if (
        status === 401
      ) {
        errorMessage =
          "Invalid email or password, or this account is not currently available.";
      } else if (
        status === 403
      ) {
        errorMessage =
          error.response?.data
            ?.message ||
          "Your account is not currently allowed to sign in.";
      } else if (
        status === 409
      ) {
        errorMessage =
          error.response?.data
            ?.message ||
          "Your account or Shop is not ready for access.";
      } else if (
        !error.response
      ) {
        errorMessage =
          "Unable to connect to the server. Confirm that the backend is running.";
      }

      setErrors(
        (currentErrors) => ({
          ...currentErrors,
          general:
            errorMessage,
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inventory-auth-page">
      <div
        className="inventory-auth-decoration inventory-auth-decoration-one"
        aria-hidden="true"
      ></div>

      <div
        className="inventory-auth-decoration inventory-auth-decoration-two"
        aria-hidden="true"
      ></div>

      <main className="inventory-auth-shell">
        <section className="inventory-auth-brand-panel d-none d-lg-flex">
          <div className="inventory-auth-brand-content">
            <div className="inventory-auth-logo-box">
              <i className="bi bi-box-seam-fill"></i>
            </div>

            <p className="inventory-auth-eyebrow">
              SMB Inventory Management
            </p>

            <h1>
              Run your inventory with confidence.
            </h1>

            <p className="inventory-auth-brand-description">
              Manage products, inventory,
              suppliers, sales and invoices
              from one secure business
              workspace.
            </p>

            <div className="inventory-auth-feature-list">
              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-boxes"></i>
                </span>

                <div>
                  <strong>
                    Inventory Control
                  </strong>

                  <small>
                    Track available,
                    low-stock and
                    out-of-stock products.
                  </small>
                </div>
              </div>

              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-receipt-cutoff"></i>
                </span>

                <div>
                  <strong>
                    Sales and Billing
                  </strong>

                  <small>
                    Process sales and
                    maintain organized
                    invoice records.
                  </small>
                </div>
              </div>

              <div className="inventory-auth-feature">
                <span className="inventory-auth-feature-icon">
                  <i className="bi bi-shield-check"></i>
                </span>

                <div>
                  <strong>
                    Secure Role Access
                  </strong>

                  <small>
                    Protected access for
                    platform administrators,
                    owners, admins and staff.
                  </small>
                </div>
              </div>
            </div>

            <div className="inventory-auth-brand-footer">
              <i className="bi bi-check-circle-fill"></i>

              <span>
                Secure inventory operations
                for small and medium
                businesses
              </span>
            </div>
          </div>
        </section>

        <section className="inventory-auth-form-panel">
          <div className="inventory-auth-mobile-brand d-flex d-lg-none">
            <span className="inventory-auth-mobile-icon">
              <i className="bi bi-box-seam-fill"></i>
            </span>

            <div>
              <strong>
                InventoryFlow
              </strong>

              <small>
                SMB Inventory Management
              </small>
            </div>
          </div>

          <div className="inventory-auth-form-content">
            <div className="inventory-auth-form-heading">
              <p className="inventory-auth-eyebrow text-primary">
                Welcome back
              </p>

              <h2>
                Sign in to InventoryFlow
              </h2>

              <p>
                Access your secure
                InventoryFlow workspace.
              </p>
            </div>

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

                <span>
                  Checking your existing
                  session...
                </span>
              </div>
            )}

            {errors.general && (
              <div
                className="alert alert-danger inventory-auth-alert"
                role="alert"
                aria-live="assertive"
              >
                <i className="bi bi-exclamation-circle-fill"></i>

                <span>
                  {errors.general}
                </span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
            >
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
                      errors.email
                        ? "is-invalid"
                        : ""
                    }`}
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={
                      handleEmailChange
                    }
                    disabled={
                      loading ||
                      checkingSession
                    }
                    autoComplete="username"
                    inputMode="email"
                    maxLength={150}
                    autoFocus
                    aria-invalid={
                      Boolean(
                        errors.email
                      )
                    }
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

              <div className="mb-3">
                <div className="inventory-auth-password-heading">
                  <label
                    htmlFor="loginPassword"
                    className="form-label inventory-auth-label"
                  >
                    Password
                  </label>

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
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    className={`form-control ${
                      errors.password
                        ? "is-invalid"
                        : ""
                    }`}
                    placeholder="Enter your password"
                    value={password}
                    onChange={
                      handlePasswordChange
                    }
                    disabled={
                      loading ||
                      checkingSession
                    }
                    autoComplete="current-password"
                    maxLength={72}
                    aria-invalid={
                      Boolean(
                        errors.password
                      )
                    }
                    aria-describedby={
                      errors.password
                        ? "loginPasswordError"
                        : undefined
                    }
                  />

                  <button
                    type="button"
                    className="btn inventory-password-toggle"
                    onClick={() => {
                      setShowPassword(
                        (currentValue) =>
                          !currentValue
                      );
                    }}
                    disabled={
                      loading ||
                      checkingSession
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={
                      showPassword
                    }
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

              <div className="form-check inventory-auth-remember-row">
                <input
                  id="rememberEmail"
                  type="checkbox"
                  className="form-check-input"
                  checked={
                    rememberEmail
                  }
                  onChange={(
                    event
                  ) => {
                    setRememberEmail(
                      event.target
                        .checked
                    );
                  }}
                  disabled={
                    loading ||
                    checkingSession
                  }
                />

                <label
                  htmlFor="rememberEmail"
                  className="form-check-label"
                >
                  Remember my email
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary inventory-auth-submit-button"
                disabled={
                  loading ||
                  checkingSession
                }
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      aria-hidden="true"
                    ></span>

                    <span>
                      Signing in...
                    </span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right"></i>

                    <span>
                      Sign In
                    </span>
                  </>
                )}
              </button>
            </form>

            <div className="inventory-auth-support-box">
              <div className="inventory-auth-support-item">
                <span className="inventory-auth-support-icon">
                  <i className="bi bi-key-fill"></i>
                </span>

                <div>
                  <strong>
                    Forgot your password?
                  </strong>

                  <p>
                    Request a secure
                    password-reset link
                    using your registered
                    email.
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
                  <i className="bi bi-shop"></i>
                </span>

                <div>
                  <strong>
                    Register your business
                  </strong>

                  <p>
                    Shop owners can request
                    a secure InventoryFlow
                    workspace.
                  </p>

                 <Link
                    to="/register-shop"
                    className="inventory-auth-support-link"
                    >
                    Register your Shop

                     <i className="bi bi-arrow-right"></i>
                     </Link>
                </div>
              </div>
            </div>

            <p className="inventory-auth-security-note">
              <i className="bi bi-shield-lock-fill"></i>

              <span>
                Your password is securely
                transmitted and is never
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