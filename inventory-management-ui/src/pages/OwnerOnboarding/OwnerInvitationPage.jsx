import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import PasswordField from "../../components/auth/PasswordField";

import ownerOnboardingService from "../../services/ownerOnboardingService";

import {
  getOwnerInvitationPasswordRequirements,
  validateOwnerInvitationPassword,
} from "../../utils/passwordValidation";

import "../../styles/owner-onboarding.css";

const INITIAL_PASSWORD_FORM = {
  newPassword: "",
  confirmNewPassword: "",
};

const INITIAL_PASSWORD_ERRORS = {
  newPassword: "",
  confirmNewPassword: "",
  general: "",
};

const PASSWORD_REQUIREMENTS =
  getOwnerInvitationPasswordRequirements();

const getPublicRequestErrorMessage = (
  requestError,
  fallbackMessage
) => {
  const status =
    requestError.response?.status;

  const backendMessage =
    requestError.response?.data?.message;

  if (!requestError.response) {
    return "Unable to connect to the server. Confirm that the backend is running.";
  }

  if (backendMessage) {
    return backendMessage;
  }

  if (status === 400) {
    return "The submitted information is missing or malformed.";
  }

  if (status === 404) {
    return "This OWNER invitation could not be found.";
  }

  if (status === 409) {
    return "This OWNER invitation has already been used or cancelled.";
  }

  if (status === 410) {
    return "This OWNER invitation has expired.";
  }

  return fallbackMessage;
};

const mapBackendPasswordErrors = (
  backendErrors
) => {
  if (
    !backendErrors ||
    typeof backendErrors !== "object"
  ) {
    return null;
  }

  const mappedErrors = {
    ...INITIAL_PASSWORD_ERRORS,
  };

  let containsMappedError = false;

  if (backendErrors.newPassword) {
    mappedErrors.newPassword =
      String(
        backendErrors.newPassword
      );

    containsMappedError = true;
  }

  if (backendErrors.confirmNewPassword) {
    mappedErrors.confirmNewPassword =
      String(
        backendErrors.confirmNewPassword
      );

    containsMappedError = true;
  }

  if (backendErrors.token) {
    mappedErrors.general =
      String(
        backendErrors.token
      );

    containsMappedError = true;
  }

  return containsMappedError
    ? mappedErrors
    : null;
};

function OwnerInvitationPage() {
  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const token =
    searchParams
      .get("token")
      ?.trim() || "";

  const [loading, setLoading] =
    useState(true);

  const [
    invitation,
    setInvitation,
  ] = useState(null);

  const [
    validationError,
    setValidationError,
  ] = useState("");

  const [
    passwordForm,
    setPasswordForm,
  ] = useState(
    INITIAL_PASSWORD_FORM
  );

  const [
    passwordErrors,
    setPasswordErrors,
  ] = useState(
    INITIAL_PASSWORD_ERRORS
  );

  const [
    showNewPassword,
    setShowNewPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    acceptanceData,
    setAcceptanceData,
  ] = useState(null);

  useEffect(() => {
    let componentIsActive = true;

    const validateInvitation =
      async () => {
        if (!token) {
          if (componentIsActive) {
            setValidationError(
              "The invitation link does not contain a valid token."
            );

            setLoading(false);
          }

          return;
        }

        try {
          setLoading(true);
          setValidationError("");

          const response =
            await ownerOnboardingService
              .validateOwnerInvitation(
                token
              );

          if (!componentIsActive) {
            return;
          }

          const validationData =
            response.data;

          setInvitation(
            validationData
          );

          if (!validationData?.valid) {
            setValidationError(
              validationData?.message ||
                "This OWNER invitation is no longer valid."
            );
          }
        } catch (requestError) {
          if (!componentIsActive) {
            return;
          }

          setValidationError(
            getPublicRequestErrorMessage(
              requestError,
              "Unable to validate this OWNER invitation."
            )
          );
        } finally {
          if (componentIsActive) {
            setLoading(false);
          }
        }
      };

    validateInvitation();

    return () => {
      componentIsActive = false;
    };
  }, [token]);

  const formatDateTime = (
    value
  ) => {
    if (!value) {
      return "Not available";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return date.toLocaleString();
  };

  const updatePasswordField = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setPasswordForm(
      (currentForm) => ({
        ...currentForm,
        [name]: value,
      })
    );

    setPasswordErrors(
      (currentErrors) => ({
        ...currentErrors,
        [name]: "",
        general: "",
      })
    );
  };

  const validatePasswordForm =
    () => {
      const nextErrors = {
        ...INITIAL_PASSWORD_ERRORS,
      };

      nextErrors.newPassword =
        validateOwnerInvitationPassword(
          passwordForm.newPassword,
          "New password"
        );

      if (
        !passwordForm.confirmNewPassword
      ) {
        nextErrors.confirmNewPassword =
          "Confirm new password is required.";
      } else if (
        passwordForm
          .confirmNewPassword
          .length > 72
      ) {
        nextErrors.confirmNewPassword =
          "Confirm new password must not exceed 72 characters.";
      } else if (
        passwordForm.newPassword !==
        passwordForm.confirmNewPassword
      ) {
        nextErrors.confirmNewPassword =
          "Passwords do not match.";
      }

      setPasswordErrors(
        nextErrors
      );

      return (
        !nextErrors.newPassword &&
        !nextErrors.confirmNewPassword
      );
    };

  const handleAcceptInvitation =
    async (event) => {
      event.preventDefault();

      if (submitting) {
        return;
      }

      if (!validatePasswordForm()) {
        return;
      }

      try {
        setSubmitting(true);

        setPasswordErrors(
          INITIAL_PASSWORD_ERRORS
        );

        const response =
          await ownerOnboardingService
            .acceptOwnerInvitation({
              token,
              newPassword:
                passwordForm.newPassword,
              confirmNewPassword:
                passwordForm
                  .confirmNewPassword,
            });

        setAcceptanceData(
          response.data
        );

        setPasswordForm(
          INITIAL_PASSWORD_FORM
        );

        setShowNewPassword(
          false
        );

        setShowConfirmPassword(
          false
        );

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      } catch (requestError) {
        const mappedErrors =
          mapBackendPasswordErrors(
            requestError.response
              ?.data?.errors
          );

        if (mappedErrors) {
          setPasswordErrors(
            mappedErrors
          );

          return;
        }

        setPasswordErrors(
          (currentErrors) => ({
            ...currentErrors,
            general:
              getPublicRequestErrorMessage(
                requestError,
                "Unable to accept this OWNER invitation."
              ),
          })
        );
      } finally {
        setSubmitting(false);
      }
    };

  if (loading) {
    return (
      <div className="owner-onboarding-page">
        <main className="owner-invitation-shell">
          <section
            className="owner-invitation-state-card"
            aria-live="polite"
            aria-busy="true"
          >
            <div className="owner-invitation-loading-icon">
              <span
                className="spinner-border text-primary"
                aria-hidden="true"
              ></span>
            </div>

            <p className="owner-onboarding-eyebrow text-primary">
              Secure invitation
            </p>

            <h1>
              Validating your invitation
            </h1>

            <p>
              Please wait while InventoryFlow
              verifies this OWNER invitation.
            </p>
          </section>
        </main>
      </div>
    );
  }

  if (
    validationError ||
    !invitation?.valid
  ) {
    return (
      <div className="owner-onboarding-page">
        <main className="owner-invitation-shell">
          <section
            className="owner-invitation-state-card"
            aria-live="assertive"
          >
            <div className="owner-invitation-error-icon">
              <i
                className="bi bi-link-45deg"
                aria-hidden="true"
              ></i>
            </div>

            <p className="owner-onboarding-eyebrow text-danger">
              Invitation unavailable
            </p>

            <h1>
              This invitation cannot be used
            </h1>

            <p className="owner-invitation-state-description">
              {validationError ||
                invitation?.message ||
                "The invitation is invalid, expired, cancelled, or already accepted."}
            </p>

            <div className="owner-invitation-help-box">
              <i
                className="bi bi-info-circle-fill"
                aria-hidden="true"
              ></i>

              <p>
                Contact the InventoryFlow
                platform team if you believe
                this invitation should still
                be active.
              </p>
            </div>

            <div className="owner-invitation-actions">
              <Link
                to="/login"
                className="btn btn-primary"
              >
                Return to login
              </Link>

              <Link
                to="/register-shop"
                className="btn btn-outline-secondary"
              >
                Register another Shop
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (acceptanceData) {
    return (
      <div className="owner-onboarding-page">
        <main className="owner-invitation-shell">
          <section
            className="owner-invitation-state-card owner-invitation-accepted-card"
            aria-live="polite"
          >
            <div className="owner-invitation-accepted-icon">
              <i
                className="bi bi-check-lg"
                aria-hidden="true"
              ></i>
            </div>

            <p className="owner-onboarding-eyebrow text-success">
              Password created
            </p>

            <h1>
              Your OWNER invitation was accepted
            </h1>

            <p className="owner-invitation-state-description">
              Your password has been created.
              The InventoryFlow platform team
              must complete the final Shop and
              OWNER activation before you can
              sign in.
            </p>

            <div className="owner-invitation-acceptance-summary">
              <div>
                <span>OWNER</span>

                <strong>
                  {acceptanceData.ownerName ||
                    invitation.ownerName}
                </strong>
              </div>

              <div>
                <span>Email</span>

                <strong>
                  {acceptanceData.ownerEmail ||
                    invitation.ownerEmail}
                </strong>
              </div>

              <div>
                <span>Shop</span>

                <strong>
                  {acceptanceData.shopName ||
                    invitation.shopName}
                </strong>
              </div>

              <div>
                <span>Invitation status</span>

                <strong>
                  {acceptanceData
                    .invitationStatus ||
                    "ACCEPTED"}
                </strong>
              </div>

              <div>
                <span>OWNER status</span>

                <strong>
                  {acceptanceData.ownerStatus ||
                    "PENDING_ACTIVATION"}
                </strong>
              </div>

              <div>
                <span>Shop status</span>

                <strong>
                  {acceptanceData.shopStatus ||
                    "PENDING_ACTIVATION"}
                </strong>
              </div>

              <div>
                <span>Accepted at</span>

                <strong>
                  {formatDateTime(
                    acceptanceData.acceptedAt
                  )}
                </strong>
              </div>
            </div>

            {acceptanceData.message && (
              <div
                className="alert alert-success owner-invitation-message"
                role="status"
              >
                <i
                  className="bi bi-check-circle-fill"
                  aria-hidden="true"
                ></i>

                <span>
                  {acceptanceData.message}
                </span>
              </div>
            )}

            <div className="owner-invitation-pending-box">
              <i
                className="bi bi-hourglass-split"
                aria-hidden="true"
              ></i>

              <div>
                <strong>
                  Final activation pending
                </strong>

                <p>
                  You cannot sign in until the
                  InventoryFlow platform team
                  activates your OWNER account
                  and Shop.
                </p>
              </div>
            </div>

            <div className="owner-invitation-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  navigate(
                    "/login",
                    {
                      replace: true,
                    }
                  )
                }
              >
                Go to login
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="owner-onboarding-page">
      <main className="owner-invitation-shell owner-invitation-shell-valid">
        <section className="owner-invitation-brand-panel">
          <div className="owner-onboarding-brand">
            <span>
              <i
                className="bi bi-box-seam-fill"
                aria-hidden="true"
              ></i>
            </span>

            <div>
              <strong>
                InventoryFlow
              </strong>

              <small>
                OWNER account invitation
              </small>
            </div>
          </div>

          <div className="owner-invitation-brand-content">
            <div className="owner-invitation-brand-icon">
              <i
                className="bi bi-shield-lock-fill"
                aria-hidden="true"
              ></i>
            </div>

            <p className="owner-onboarding-eyebrow">
              Secure Shop onboarding
            </p>

            <h1>
              Create your OWNER password.
            </h1>

            <p>
              Your invitation has been
              verified. Create a strong
              password to accept your OWNER
              account invitation.
            </p>
          </div>

          <div className="owner-onboarding-security-note">
            <i
              className="bi bi-shield-check"
              aria-hidden="true"
            ></i>

            <span>
              Your password is transmitted
              securely and is never stored in
              the browser.
            </span>
          </div>
        </section>

        <section className="owner-invitation-details-panel">
          <div className="owner-onboarding-mobile-brand">
            <span>
              <i
                className="bi bi-box-seam-fill"
                aria-hidden="true"
              ></i>
            </span>

            <div>
              <strong>
                InventoryFlow
              </strong>

              <small>
                OWNER password setup
              </small>
            </div>
          </div>

          <p className="owner-onboarding-eyebrow text-success">
            Invitation verified
          </p>

          <h2>
            Welcome
            {invitation.ownerName
              ? `, ${invitation.ownerName}`
              : ""}
          </h2>

          <p className="owner-invitation-details-description">
            Create your OWNER account password
            for {invitation.shopName}.
          </p>

          <div className="owner-invitation-identity">
            <div>
              <span>OWNER email</span>

              <strong>
                {invitation.ownerEmail}
              </strong>
            </div>

            <div>
              <span>Shop</span>

              <strong>
                {invitation.shopName}
              </strong>
            </div>

            <div>
              <span>Invitation expiry</span>

              <strong>
                {formatDateTime(
                  invitation.expiresAt
                )}
              </strong>
            </div>
          </div>

          {passwordErrors.general && (
            <div
              className="alert alert-danger owner-onboarding-alert"
              role="alert"
              aria-live="assertive"
            >
              <i
                className="bi bi-exclamation-circle-fill"
                aria-hidden="true"
              ></i>

              <span>
                {passwordErrors.general}
              </span>
            </div>
          )}

          <form
            onSubmit={
              handleAcceptInvitation
            }
            noValidate
            aria-busy={submitting}
          >
            <PasswordField
              id="ownerNewPassword"
              label="New password"
              name="newPassword"
              value={
                passwordForm.newPassword
              }
              onChange={
                updatePasswordField
              }
              showPassword={
                showNewPassword
              }
              onToggleVisibility={() =>
                setShowNewPassword(
                  (currentValue) =>
                    !currentValue
                )
              }
              error={
                passwordErrors.newPassword
              }
              disabled={submitting}
              placeholder="Create a strong password"
              autoComplete="new-password"
              iconClassName="bi bi-lock"
              wrapperClassName="mb-3"
              labelClassName=""
              inputGroupClassName="owner-invitation-password-group"
              toggleClassName="owner-invitation-password-toggle"
            />

            <PasswordField
              id="ownerConfirmPassword"
              label="Confirm new password"
              name="confirmNewPassword"
              value={
                passwordForm
                  .confirmNewPassword
              }
              onChange={
                updatePasswordField
              }
              showPassword={
                showConfirmPassword
              }
              onToggleVisibility={() =>
                setShowConfirmPassword(
                  (currentValue) =>
                    !currentValue
                )
              }
              error={
                passwordErrors
                  .confirmNewPassword
              }
              disabled={submitting}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              iconClassName="bi bi-lock-fill"
              wrapperClassName="mb-3"
              labelClassName=""
              inputGroupClassName="owner-invitation-password-group"
              toggleClassName="owner-invitation-password-toggle"
            />

            <div className="owner-invitation-password-requirements">
              <strong>
                Password requirements
              </strong>

              <ul>
                {PASSWORD_REQUIREMENTS.map(
                  (requirement) => (
                    <li key={requirement}>
                      {requirement}
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="owner-invitation-accept-notice">
              <i
                className="bi bi-info-circle-fill"
                aria-hidden="true"
              ></i>

              <p>
                Creating your password accepts
                this invitation. Login access
                starts only after the
                InventoryFlow platform team
                activates your account and
                Shop.
              </p>
            </div>

            <div className="owner-invitation-actions">
              <Link
                to="/login"
                className="btn btn-outline-secondary"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    ></span>

                    Creating password...
                  </>
                ) : (
                  <>
                    Create OWNER password

                    <i
                      className="bi bi-arrow-right ms-2"
                      aria-hidden="true"
                    ></i>
                  </>
                )}
              </button>
            </div>

            <div
              className="visually-hidden"
              role="status"
              aria-live="polite"
            >
              {submitting
                ? "OWNER invitation acceptance is being submitted."
                : ""}
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default OwnerInvitationPage;