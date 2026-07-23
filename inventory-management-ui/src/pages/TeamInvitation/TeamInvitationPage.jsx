import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import PasswordField from "../../components/auth/PasswordField";

import teamInvitationService from "../../services/teamInvitationService";

import {
  getTeamInvitationPasswordRequirements,
  validateTeamInvitationPassword,
} from "../../utils/passwordValidation";

import "../../styles/team-invitation.css";

const INITIAL_PAGE_STATE = {
  status: "loading",
  invitation: null,
  acceptedAccount: null,
  declinedInvitation: null,
  errorState: null,
  message: "",
};

const INITIAL_FORM = {
  newPassword: "",
  confirmNewPassword: "",
};

const INITIAL_FORM_ERRORS = {
  newPassword: "",
  confirmNewPassword: "",
  general: "",
};

const getResponseMessage = (error) => {
  const responseData =
    error?.response?.data;

  if (
    typeof responseData?.message === "string" &&
    responseData.message.trim()
  ) {
    return responseData.message.trim();
  }

  if (
    typeof responseData?.error === "string" &&
    responseData.error.trim()
  ) {
    return responseData.error.trim();
  }

  return "";
};

const getInvitationErrorState = (error) => {
  const status =
    error?.response?.status;

  const backendMessage =
    getResponseMessage(error);

  const normalizedMessage =
    backendMessage.toLowerCase();

  if (!error?.response) {
    return {
      kind: "network",
      title: "Unable to reach InventoryFlow",
      message:
        "We could not connect to the InventoryFlow server. Check your connection and try again.",
      helpText:
        "The invitation has not been accepted or declined. You can retry after the connection is restored.",
      iconClassName: "bi bi-wifi-off",
    };
  }

  if (
    status === 410 ||
    normalizedMessage.includes("expired")
  ) {
    return {
      kind: "expired",
      title: "This invitation has expired",
      message:
        backendMessage ||
        "This team invitation has expired.",
      helpText:
        "Ask the Shop OWNER or ADMIN to send a new invitation.",
      iconClassName: "bi bi-clock-history",
    };
  }

  if (
    status === 409 ||
    normalizedMessage.includes("already been used") ||
    normalizedMessage.includes("already created an account") ||
    normalizedMessage.includes("no longer available")
  ) {
    return {
      kind: "unavailable",
      title: "This invitation is no longer available",
      message:
        backendMessage ||
        "This team invitation has already been used or is no longer available.",
      helpText:
        "The backend does not expose whether it was accepted, declined, or cancelled. Ask the Shop OWNER or ADMIN to review the invitation status.",
      iconClassName: "bi bi-shield-x",
    };
  }

  if (status === 404) {
    return {
      kind: "not-found",
      title: "Invitation not found",
      message:
        backendMessage ||
        "This team invitation could not be found.",
      helpText:
        "Check that you opened the complete link from the latest invitation email.",
      iconClassName: "bi bi-search",
    };
  }

  if (status === 403) {
    return {
      kind: "forbidden",
      title: "This invitation cannot be accessed",
      message:
        backendMessage ||
        "This team invitation is not available for this action.",
      helpText:
        "Ask the Shop OWNER or ADMIN to verify the invitation.",
      iconClassName: "bi bi-shield-lock",
    };
  }

  if (status === 400) {
    return {
      kind: "invalid",
      title: "This invitation is invalid or expired",
      message:
        backendMessage ||
        "This team invitation is invalid or expired.",
      helpText:
        "Open the latest invitation email or ask the Shop OWNER or ADMIN to send a new invitation.",
      iconClassName: "bi bi-exclamation-triangle",
    };
  }

  return {
    kind: "server",
    title: "Unable to process this invitation",
    message:
      backendMessage ||
      "InventoryFlow could not process this team invitation.",
    helpText:
      "The invitation has not been changed. Try again later or contact the Shop OWNER or ADMIN.",
    iconClassName: "bi bi-exclamation-octagon",
  };
};

const extractErrorMessage = (error) => {
  return getInvitationErrorState(error).message;
};

const isTerminalInvitationError = (error) => {
  const status =
    error?.response?.status;

  return [400, 403, 404, 409, 410].includes(
    status
  );
};

const getBackendFieldErrors = (error) => {
  const responseData =
    error?.response?.data;

  const rawErrors =
    responseData?.fieldErrors ??
    responseData?.errors ??
    responseData?.validationErrors;

  if (
    !rawErrors ||
    typeof rawErrors !== "object" ||
    Array.isArray(rawErrors)
  ) {
    return {};
  }

  return rawErrors;
};

const mapAcceptanceErrors = (error) => {
  const backendErrors =
    getBackendFieldErrors(error);

  return {
    newPassword:
      backendErrors.newPassword ??
      backendErrors.password ??
      "",

    confirmNewPassword:
      backendErrors.confirmNewPassword ??
      backendErrors.confirmPassword ??
      "",

    general:
      extractErrorMessage(error),
  };
};

const formatRole = (role) => {
  if (!role) {
    return "Team member";
  }

  return String(role)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
};

const formatDateTime = (value) => {
  if (!value) {
    return "Not available";
  }

  const parsedDate =
    new Date(value);

  if (
    Number.isNaN(parsedDate.getTime())
  ) {
    return value;
  }

  return parsedDate.toLocaleString(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
};

const PASSWORD_REQUIREMENTS =
  getTeamInvitationPasswordRequirements();

function TeamInvitationPage() {
  const [searchParams] =
    useSearchParams();

  const token =
    searchParams.get("token")?.trim() ??
    "";

  const [
    pageState,
    setPageState,
  ] = useState(INITIAL_PAGE_STATE);

  const [
    form,
    setForm,
  ] = useState(INITIAL_FORM);

  const [
    formErrors,
    setFormErrors,
  ] = useState(INITIAL_FORM_ERRORS);

  const [
    showNewPassword,
    setShowNewPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

const [
  isAccepting,
  setIsAccepting,
] = useState(false);

const [
  isDeclining,
  setIsDeclining,
] = useState(false);

const [
  showDeclineConfirmation,
  setShowDeclineConfirmation,
] = useState(false);

  const pageStateRef =
    useRef(null);

  const declineConfirmationRef =
    useRef(null);

  const declineConfirmButtonRef =
    useRef(null);

  useEffect(() => {
    if (
      pageState.status === "loading"
    ) {
      return;
    }

    pageStateRef.current?.focus();
  }, [pageState.status]);

  useEffect(() => {
    if (!showDeclineConfirmation) {
      return;
    }

    declineConfirmButtonRef.current?.focus();
  }, [showDeclineConfirmation]);

  useEffect(() => {
    const firstInvalidField =
      formErrors.newPassword
        ? "teamNewPassword"
        : formErrors.confirmNewPassword
          ? "teamConfirmPassword"
          : "";

    if (!firstInvalidField) {
      return;
    }

    document
      .getElementById(firstInvalidField)
      ?.focus();
  }, [
    formErrors.newPassword,
    formErrors.confirmNewPassword,
  ]);

  useEffect(() => {
    let requestIsActive = true;

    const validateInvitation =
      async () => {
        if (!token) {
          setPageState({
            status: "error",
            invitation: null,
            acceptedAccount: null,
            declinedInvitation: null,
            errorState: {
              kind: "missing",
              title: "Invitation token is missing",
              message:
                "The team invitation token is missing.",
              helpText:
                "Open the complete link from the invitation email. The secure token must be present in the URL.",
              iconClassName: "bi bi-link-45deg",
            },
            message:
              "The team invitation token is missing.",
          });

          return;
        }

        setPageState({
          status: "loading",
          invitation: null,
          acceptedAccount: null,
          declinedInvitation: null,
          errorState: null,
          message: "",
        });

        try {
          const response =
            await teamInvitationService
              .validateInvitation(token);

          const invitation =
            response?.data;

          if (!requestIsActive) {
            return;
          }

          if (
            invitation?.valid !== true
          ) {
            setPageState({
              status: "error",
              invitation: null,
              acceptedAccount: null,
              declinedInvitation: null,
              errorState: {
                kind: "invalid",
                title:
                  "This invitation cannot be used",
                message:
                  invitation?.message ||
                  "This team invitation cannot be used.",
                helpText:
                  "Ask the Shop OWNER or ADMIN to send a new invitation.",
                iconClassName:
                  "bi bi-exclamation-triangle",
              },
              message:
                invitation?.message ||
                "This team invitation cannot be used.",
            });

            return;
          }

          setPageState({
            status: "valid",
            invitation,
            acceptedAccount: null,
            declinedInvitation: null,
            errorState: null,
            message:
              invitation.message ||
              "Team invitation is valid.",
          });
        } catch (error) {
          if (!requestIsActive) {
            return;
          }

          const errorState =
            getInvitationErrorState(
              error
            );

          setPageState({
            status: "error",
            invitation: null,
            acceptedAccount: null,
            declinedInvitation: null,
            errorState,
            message:
              errorState.message,
          });
        }
      };

    validateInvitation();

    return () => {
      requestIsActive = false;
    };
  }, [token]);

  const handleInputChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

    setFormErrors(
      (currentErrors) => ({
        ...currentErrors,
        [name]: "",
        general: "",
      })
    );
  };

  const validateForm = () => {
    const nextErrors = {
      newPassword:
        validateTeamInvitationPassword(
          form.newPassword,
          "New password"
        ),

      confirmNewPassword: "",
      general: "",
    };

    if (!form.confirmNewPassword) {
      nextErrors.confirmNewPassword =
        "Password confirmation is required.";
    } else if (
      form.newPassword !==
      form.confirmNewPassword
    ) {
      nextErrors.confirmNewPassword =
        "Passwords do not match.";
    }

    setFormErrors(nextErrors);

    return !(
      nextErrors.newPassword ||
      nextErrors.confirmNewPassword
    );
  };

  const handleAcceptInvitation =
    async (event) => {
      event.preventDefault();

if (
  isAccepting ||
  isDeclining ||
  pageState.status !== "valid"
) {
  return;
}

      if (!validateForm()) {
        return;
      }

      setIsAccepting(true);

      setFormErrors(
        INITIAL_FORM_ERRORS
      );

      try {
        const response =
          await teamInvitationService
            .acceptInvitation({
              token,
              newPassword:
                form.newPassword,
              confirmNewPassword:
                form.confirmNewPassword,
            });

        const acceptedAccount =
          response?.data;

        setForm(INITIAL_FORM);

        setShowNewPassword(false);
        setShowConfirmPassword(false);

        setPageState({
          status: "accepted",
          invitation:
            pageState.invitation,
          acceptedAccount,
          declinedInvitation: null,
          errorState: null,
          message:
            acceptedAccount?.message ||
            "Team invitation accepted successfully.",
        });
      } catch (error) {
        const backendFieldErrors =
          getBackendFieldErrors(error);

        const hasFieldErrors =
          Object.keys(
            backendFieldErrors
          ).length > 0;

        if (
          !hasFieldErrors &&
          isTerminalInvitationError(
            error
          )
        ) {
          const errorState =
            getInvitationErrorState(
              error
            );

          setPageState({
            status: "error",
            invitation: null,
            acceptedAccount: null,
            declinedInvitation: null,
            errorState,
            message:
              errorState.message,
          });
        } else {
          setFormErrors(
            mapAcceptanceErrors(error)
          );
        }
      } finally {
        setIsAccepting(false);
      }
    };

    const handleOpenDeclineConfirmation =
  () => {
    if (
      isAccepting ||
      isDeclining ||
      pageState.status !== "valid"
    ) {
      return;
    }

    setFormErrors(
      INITIAL_FORM_ERRORS
    );

    setShowDeclineConfirmation(true);
  };

const handleCancelDecline =
  () => {
    if (isDeclining) {
      return;
    }

    setShowDeclineConfirmation(false);
  };

const handleDeclineInvitation =
  async () => {
    if (
      isAccepting ||
      isDeclining ||
      pageState.status !== "valid"
    ) {
      return;
    }

    setIsDeclining(true);

    setFormErrors(
      INITIAL_FORM_ERRORS
    );

    try {
      const response =
        await teamInvitationService
          .declineInvitation(token);

      const declinedInvitation =
        response?.data;

      setShowDeclineConfirmation(false);

      setForm(INITIAL_FORM);

      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setPageState({
        status: "declined",
        invitation:
          pageState.invitation,
        acceptedAccount: null,
        declinedInvitation,
        errorState: null,
        message:
          declinedInvitation?.message ||
          "Team invitation declined successfully.",
      });
    } catch (error) {
      setShowDeclineConfirmation(false);

      if (
        isTerminalInvitationError(
          error
        )
      ) {
        const errorState =
          getInvitationErrorState(
            error
          );

        setPageState({
          status: "error",
          invitation: null,
          acceptedAccount: null,
          declinedInvitation: null,
          errorState,
          message:
            errorState.message,
        });
      } else {
        setFormErrors({
          ...INITIAL_FORM_ERRORS,
          general:
            extractErrorMessage(error),
        });
      }
    } finally {
      setIsDeclining(false);
    }
  };

  if (
    pageState.status === "loading"
  ) {
    return (
      <main className="team-invitation-page">
        <section
          ref={pageStateRef}
          className="team-invitation-card team-invitation-state-card"
          tabIndex={-1}
          aria-live="polite"
          aria-busy="true"
        >
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Validating team invitation"
          />

          <h1>
            Verifying your invitation
          </h1>

          <p>
            Please wait while InventoryFlow
            verifies this secure team
            invitation.
          </p>
        </section>
      </main>
    );
  }

  if (
    pageState.status === "error"
  ) {
    return (
      <main className="team-invitation-page">
        <section
          ref={pageStateRef}
          className="team-invitation-card team-invitation-state-card"
          tabIndex={-1}
          role="alert"
        >
          <div
            className={`team-invitation-error-icon team-invitation-error-${pageState.errorState?.kind ?? "generic"}`}
          >
            <i
              className={
                pageState.errorState?.iconClassName ??
                "bi bi-exclamation-triangle"
              }
              aria-hidden="true"
            />
          </div>

          <h1>
            {pageState.errorState?.title ??
              "This invitation cannot be used"}
          </h1>

          <p className="team-invitation-state-description">
            {pageState.message}
          </p>

          <p className="team-invitation-help-text">
            {pageState.errorState?.helpText ??
              "Ask the Shop OWNER or ADMIN to send a new invitation."}
          </p>

          <Link
            to="/login"
            className="btn btn-outline-primary"
          >
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  if (
    pageState.status === "accepted"
  ) {
    const acceptedAccount =
      pageState.acceptedAccount ?? {};

    const requiresActivation =
      acceptedAccount.userStatus ===
      "PENDING_ACTIVATION";

    return (
      <main className="team-invitation-page">
        <section
          ref={pageStateRef}
          className="team-invitation-card team-invitation-state-card team-invitation-accepted-card"
          tabIndex={-1}
          role="status"
          aria-live="polite"
        >
          <div className="team-invitation-accepted-icon">
            <i
              className="bi bi-check-circle-fill"
              aria-hidden="true"
            />
          </div>

          <p className="team-invitation-eyebrow">
            Invitation accepted
          </p>

          <h1>
            Your InventoryFlow account has
            been created
          </h1>

          <p className="team-invitation-state-description">
            {pageState.message}
          </p>

          <dl className="team-invitation-acceptance-summary">
            <div>
              <dt>
                Name
              </dt>

              <dd>
                {acceptedAccount.name ??
                  "Not available"}
              </dd>
            </div>

            <div>
              <dt>
                Email
              </dt>

              <dd>
                {acceptedAccount.email ??
                  "Not available"}
              </dd>
            </div>

            <div>
              <dt>
                Role
              </dt>

              <dd>
                {formatRole(
                  acceptedAccount.role
                )}
              </dd>
            </div>

            <div>
              <dt>
                Shop
              </dt>

              <dd>
                {acceptedAccount.shopName ??
                  "Not available"}
              </dd>
            </div>

            <div>
              <dt>
                Account status
              </dt>

              <dd>
                {formatRole(
                  acceptedAccount.userStatus
                )}
              </dd>
            </div>

            <div>
              <dt>
                Accepted at
              </dt>

              <dd>
                {formatDateTime(
                  acceptedAccount.acceptedAt
                )}
              </dd>
            </div>
          </dl>

          {requiresActivation ? (
            <div className="team-invitation-activation-notice">
              <i
                className="bi bi-hourglass-split"
                aria-hidden="true"
              />

              <div>
                <strong>
                  Activation is still required
                </strong>

                <p>
                  Your password has been
                  created, but your account is
                  waiting for the Shop OWNER
                  or ADMIN to activate it.
                  Login will remain blocked
                  until activation is
                  completed.
                </p>
              </div>
            </div>
          ) : (
            <div className="team-invitation-active-notice">
              <i
                className="bi bi-shield-check"
                aria-hidden="true"
              />

              <p>
                Your account is ready. You may
                continue to the login page.
              </p>
            </div>
          )}

          <Link
            to="/login"
            className="btn btn-primary"
          >
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  if (
  pageState.status === "declined"
) {
  const declinedInvitation =
    pageState.declinedInvitation ?? {};

  return (
    <main className="team-invitation-page">
      <section
        ref={pageStateRef}
        className="team-invitation-card team-invitation-state-card team-invitation-declined-card"
        tabIndex={-1}
        role="status"
        aria-live="polite"
      >
        <div className="team-invitation-declined-icon">
          <i
            className="bi bi-x-circle-fill"
            aria-hidden="true"
          />
        </div>

        <p className="team-invitation-eyebrow">
          Invitation declined
        </p>

        <h1>
          You declined this team invitation
        </h1>

        <p className="team-invitation-state-description">
          {pageState.message}
        </p>

        <dl className="team-invitation-acceptance-summary">
          <div>
            <dt>
              Invited name
            </dt>

            <dd>
              {declinedInvitation.invitedName ??
                pageState.invitation?.invitedName ??
                "Not available"}
            </dd>
          </div>

          <div>
            <dt>
              Email
            </dt>

            <dd>
              {declinedInvitation.invitedEmail ??
                pageState.invitation?.invitedEmail ??
                "Not available"}
            </dd>
          </div>

          <div>
            <dt>
              Role
            </dt>

            <dd>
              {formatRole(
                declinedInvitation.invitedRole ??
                pageState.invitation?.invitedRole
              )}
            </dd>
          </div>

          <div>
            <dt>
              Shop
            </dt>

            <dd>
              {declinedInvitation.shopName ??
                pageState.invitation?.shopName ??
                "Not available"}
            </dd>
          </div>

          <div>
            <dt>
              Invitation status
            </dt>

            <dd>
              {formatRole(
                declinedInvitation.status ??
                "DECLINED"
              )}
            </dd>
          </div>

          <div>
            <dt>
              Declined at
            </dt>

            <dd>
              {formatDateTime(
                declinedInvitation.declinedAt
              )}
            </dd>
          </div>
        </dl>

        <div className="team-invitation-declined-notice">
          <i
            className="bi bi-info-circle"
            aria-hidden="true"
          />

          <p>
            No InventoryFlow account was
            created from this invitation.
            Contact the Shop OWNER or ADMIN
            when you need another invitation.
          </p>
        </div>

        <Link
          to="/login"
          className="btn btn-outline-primary"
        >
          Go to login
        </Link>
      </section>
    </main>
  );
}

  const invitation =
    pageState.invitation;

  return (
    <main className="team-invitation-page">
      <section
        ref={pageStateRef}
        className="team-invitation-card"
        tabIndex={-1}
        aria-labelledby="teamInvitationHeading"
      >
        <header className="team-invitation-header">
          <div className="team-invitation-brand">
            <i
              className="bi bi-box-seam-fill"
              aria-hidden="true"
            />

            <span>
              InventoryFlow
            </span>
          </div>

          <span className="team-invitation-valid-badge">
            <i
              className="bi bi-shield-check"
              aria-hidden="true"
            />

            Invitation verified
          </span>
        </header>

        <div className="team-invitation-details-panel">
          <div className="team-invitation-role-icon">
            <i
              className="bi bi-person-check"
              aria-hidden="true"
            />
          </div>

          <p className="team-invitation-eyebrow">
            Secure team invitation
          </p>

          <h1 id="teamInvitationHeading">
            Welcome,{" "}
            {invitation.invitedName}
          </h1>

          <p className="team-invitation-introduction">
            You have been invited to join{" "}
            <strong>
              {invitation.shopName}
            </strong>{" "}
            as an{" "}
            <strong>
              {formatRole(
                invitation.invitedRole
              )}
            </strong>
            .
          </p>

          <dl className="team-invitation-summary">
            <div>
              <dt>
                Invited email
              </dt>

              <dd>
                {
                  invitation.invitedEmail
                }
              </dd>
            </div>

            <div>
              <dt>
                Role
              </dt>

              <dd>
                {formatRole(
                  invitation.invitedRole
                )}
              </dd>
            </div>

            <div>
              <dt>
                Shop
              </dt>

              <dd>
                {invitation.shopName}
              </dd>
            </div>

            <div>
              <dt>
                Invited by
              </dt>

              <dd>
                {invitation.invitedByName}
              </dd>
            </div>

            <div>
              <dt>
                Invitation status
              </dt>

              <dd>
                {formatRole(
                  invitation.status
                )}
              </dd>
            </div>

            <div>
              <dt>
                Expires
              </dt>

              <dd>
                {formatDateTime(
                  invitation.expiresAt
                )}
              </dd>
            </div>
          </dl>

          <section className="team-invitation-password-section">
            <div className="team-invitation-section-heading">
              <div>
                <p className="team-invitation-eyebrow">
                  Account security
                </p>

                <h2>
                  Create your password
                </h2>
              </div>

              <i
                className="bi bi-key"
                aria-hidden="true"
              />
            </div>

            <p className="team-invitation-password-introduction">
              Create a secure password to
              accept this invitation and
              create your InventoryFlow
              account.
            </p>

            {formErrors.general && (
              <div
                className="alert alert-danger"
                role="alert"
                aria-live="assertive"
              >
                {formErrors.general}
              </div>
            )}

            <form
              onSubmit={
                handleAcceptInvitation
              }
              noValidate
              aria-busy={
              isAccepting ||
              isDeclining
              }
            >
              <PasswordField
                id="teamNewPassword"
                label="New password"
                name="newPassword"
                value={form.newPassword}
                onChange={
                  handleInputChange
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
                  formErrors.newPassword
                }
                disabled={
                  isAccepting ||
                  isDeclining
                }
                placeholder="Create a secure password"
                autoComplete="new-password"
                wrapperClassName="team-invitation-form-field"
                labelClassName="team-invitation-form-label"
                inputGroupClassName="team-invitation-input-group"
                toggleClassName="team-invitation-password-toggle"
              />

              <PasswordField
                id="teamConfirmPassword"
                label="Confirm new password"
                name="confirmNewPassword"
                value={
                  form.confirmNewPassword
                }
                onChange={
                  handleInputChange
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
                  formErrors.confirmNewPassword
                }
                disabled={
                  isAccepting ||
                  isDeclining
                }
                placeholder="Enter the password again"
                autoComplete="new-password"
                wrapperClassName="team-invitation-form-field"
                labelClassName="team-invitation-form-label"
                inputGroupClassName="team-invitation-input-group"
                toggleClassName="team-invitation-password-toggle"
              />

              <div className="team-invitation-password-requirements">
                <strong>
                  Password requirements
                </strong>

                <ul>
                  {PASSWORD_REQUIREMENTS.map(
                    (requirement) => (
                      <li key={requirement}>
                        <i
                          className="bi bi-check2"
                          aria-hidden="true"
                        />

                        <span>
                          {requirement}
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="team-invitation-accept-notice">
                <i
                  className="bi bi-info-circle"
                  aria-hidden="true"
                />

                <p>
                  Accepting creates your{" "}
                  {formatRole(
                    invitation.invitedRole
                  )}{" "}
                  account for{" "}
                  {invitation.shopName}. Your
                  role and Shop are determined
                  securely by this invitation.
                </p>
              </div>

              <div className="team-invitation-action-buttons">
  <button
    type="submit"
    className="btn btn-primary team-invitation-submit-button"
    disabled={
      isAccepting ||
      isDeclining
    }
  >
    {isAccepting ? (
      <>
        <span
          className="spinner-border spinner-border-sm"
          aria-hidden="true"
        />

        Accepting invitation…
      </>
    ) : (
      <>
        <i
          className="bi bi-person-check"
          aria-hidden="true"
        />

        Accept invitation
      </>
    )}
  </button>

  <button
    type="button"
    className="btn btn-outline-danger team-invitation-decline-button"
    onClick={
      handleOpenDeclineConfirmation
    }
    aria-expanded={
      showDeclineConfirmation
    }
    aria-controls="teamDeclineConfirmation"
    disabled={
      isAccepting ||
      isDeclining
    }
  >
    <i
      className="bi bi-x-circle"
      aria-hidden="true"
    />

    Decline invitation
  </button>
</div>

{showDeclineConfirmation && (
  <div
    id="teamDeclineConfirmation"
    ref={declineConfirmationRef}
    className="team-invitation-decline-confirmation"
    role="alertdialog"
    aria-modal="false"
    aria-labelledby="teamDeclineTitle"
    aria-describedby="teamDeclineDescription"
    onKeyDown={(event) => {
      if (
        event.key === "Escape" &&
        !isDeclining
      ) {
        event.preventDefault();
        handleCancelDecline();
      }
    }}
  >
    <div className="team-invitation-decline-confirmation-header">
      <div>
        <p className="team-invitation-eyebrow">
          Confirm decision
        </p>

        <h3 id="teamDeclineTitle">
          Decline this invitation?
        </h3>
      </div>

      <i
        className="bi bi-exclamation-triangle"
        aria-hidden="true"
      />
    </div>

    <p id="teamDeclineDescription">
      You will not join{" "}
      <strong>
        {invitation.shopName}
      </strong>{" "}
      through this invitation. This secure
      invitation link cannot be used again
      after it is declined.
    </p>

    <div className="team-invitation-decline-confirmation-actions">
      <button
        type="button"
        className="btn btn-light"
        onClick={
          handleCancelDecline
        }
        disabled={isDeclining}
      >
        Keep invitation
      </button>

      <button
        ref={declineConfirmButtonRef}
        type="button"
        className="btn btn-danger"
        onClick={
          handleDeclineInvitation
        }
        disabled={isDeclining}
      >
        {isDeclining ? (
          <>
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />

            Declining…
          </>
        ) : (
          <>
            <i
              className="bi bi-x-circle"
              aria-hidden="true"
            />

            Yes, decline invitation
          </>
        )}
      </button>
    </div>
  </div>
)}
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}

export default TeamInvitationPage;