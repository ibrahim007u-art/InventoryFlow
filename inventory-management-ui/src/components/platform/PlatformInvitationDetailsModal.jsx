import {
  useCallback,
  useEffect,
  useState,
} from "react";

import platformInvitationService from "../../services/platformInvitationService";

const INITIAL_ACTION_STATE = {
  type: "",
  loading: false,
  error: "",
  success: "",
};

function PlatformInvitationDetailsModal({
  invitationId,
  isOpen,
  onClose,
  onInvitationUpdated,
}) {
  const [invitation, setInvitation] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [actionState, setActionState] =
    useState(INITIAL_ACTION_STATE);

  const [
    confirmationAction,
    setConfirmationAction,
  ] = useState("");

  const [
    activationResult,
    setActivationResult,
  ] = useState(null);

  const loadInvitation =
    useCallback(async () => {
      if (!invitationId) {
        return;
      }

      try {
        setLoading(true);
        setLoadError("");
        setInvitation(null);
        setActivationResult(null);
        setActionState(
          INITIAL_ACTION_STATE
        );
        setConfirmationAction("");

        const response =
          await platformInvitationService
            .getInvitationById(
              invitationId
            );

        setInvitation(response.data);
      } catch (error) {
        const status =
          error.response?.status;

        let message =
          error.response?.data
            ?.message ||
          "Unable to load this OWNER invitation.";

        if (status === 401) {
          message =
            "Your session has expired. Sign in again.";
        } else if (
          status === 403
        ) {
          message =
            "Only PLATFORM_ADMIN users can manage OWNER invitations.";
        } else if (
          status === 404
        ) {
          message =
            "The selected OWNER invitation could not be found.";
        } else if (
          !error.response
        ) {
          message =
            "Unable to connect to the backend server.";
        }

        setLoadError(message);
      } finally {
        setLoading(false);
      }
    }, [invitationId]);

  useEffect(() => {
    if (isOpen && invitationId) {
      loadInvitation();
    }
  }, [
    isOpen,
    invitationId,
    loadInvitation,
  ]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    const handleEscape = (
      event
    ) => {
      if (
        event.key === "Escape" &&
        !actionState.loading
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    isOpen,
    actionState.loading,
    onClose,
  ]);

  if (!isOpen) {
    return null;
  }

  const formatDateTime = (
    value
  ) => {
    if (!value) {
      return "Not available";
    }

    const date = new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return String(value);
    }

    return date.toLocaleString();
  };

  const getStatusClass = (
    status
  ) => {
    switch (status) {
      case "PENDING":
        return "platform-invitation-pending";

      case "ACCEPTED":
        return "platform-invitation-accepted";

      case "EXPIRED":
        return "platform-invitation-expired";

      case "CANCELLED":
        return "platform-invitation-cancelled";

      case "DECLINED":
        return "platform-invitation-declined";

      default:
        return "platform-invitation-default";
    }
  };

  const getActionErrorMessage = (
    error,
    fallback
  ) => {
    const status =
      error.response?.status;

    const backendMessage =
      error.response?.data
        ?.message;

    if (backendMessage) {
      return backendMessage;
    }

    if (status === 400) {
      return "The requested invitation action could not be completed.";
    }

    if (status === 401) {
      return "Your session has expired. Sign in again.";
    }

    if (status === 403) {
      return "Only PLATFORM_ADMIN users can perform this action.";
    }

    if (status === 404) {
      return "The OWNER invitation could not be found.";
    }

    if (status === 409) {
      return "This action is not allowed for the invitation's current lifecycle status.";
    }

    if (status === 410) {
      return "This OWNER invitation has expired.";
    }

    if (!error.response) {
      return "Unable to connect to the backend server.";
    }

    return fallback;
  };

  const handleResend =
    async () => {
      if (
        !invitation ||
        actionState.loading
      ) {
        return;
      }

      try {
        setActionState({
          type: "RESEND",
          loading: true,
          error: "",
          success: "",
        });

        const response =
          await platformInvitationService
            .resendInvitation(
              invitation.invitationId
            );

        const result =
          response.data;

        setInvitation(
          (currentInvitation) => ({
            ...currentInvitation,
            invitationStatus:
              result.status ||
              "PENDING",
            expiresAt:
              result.expiresAt ||
              currentInvitation
                .expiresAt,
            cancelledAt:
              result.cancelledAt ||
              null,
            updatedAt:
              new Date().toISOString(),
          })
        );

        setConfirmationAction("");

        setActionState({
          type: "RESEND",
          loading: false,
          error: "",
          success:
            result.message ||
            "A new OWNER invitation email was sent successfully.",
        });

        onInvitationUpdated?.({
          action: "RESENT",
          invitationId:
            invitation.invitationId,
          response: result,
        });
      } catch (error) {
        setActionState({
          type: "RESEND",
          loading: false,
          error:
            getActionErrorMessage(
              error,
              "Unable to resend the OWNER invitation."
            ),
          success: "",
        });
      }
    };

  const handleCancel =
    async () => {
      if (
        !invitation ||
        actionState.loading
      ) {
        return;
      }

      try {
        setActionState({
          type: "CANCEL",
          loading: true,
          error: "",
          success: "",
        });

        const response =
          await platformInvitationService
            .cancelInvitation(
              invitation.invitationId
            );

        const result =
          response.data;

        setInvitation(
          (currentInvitation) => ({
            ...currentInvitation,
            invitationStatus:
              result.status ||
              "CANCELLED",
            cancelledAt:
              result.cancelledAt ||
              new Date().toISOString(),
            updatedAt:
              new Date().toISOString(),
          })
        );

        setConfirmationAction("");

        setActionState({
          type: "CANCEL",
          loading: false,
          error: "",
          success:
            result.message ||
            "OWNER invitation cancelled successfully.",
        });

        onInvitationUpdated?.({
          action: "CANCELLED",
          invitationId:
            invitation.invitationId,
          response: result,
        });
      } catch (error) {
        setActionState({
          type: "CANCEL",
          loading: false,
          error:
            getActionErrorMessage(
              error,
              "Unable to cancel the OWNER invitation."
            ),
          success: "",
        });
      }
    };

  const handleActivate =
    async () => {
      if (
        !invitation ||
        invitation.invitationStatus !==
          "ACCEPTED" ||
        actionState.loading
      ) {
        return;
      }

      try {
        setActionState({
          type: "ACTIVATE",
          loading: true,
          error: "",
          success: "",
        });

        const response =
          await platformInvitationService
            .activateOwnerAndShop(
              invitation.invitationId
            );

        const result =
          response.data;

        setActivationResult(
          result
        );

        setInvitation(
          (currentInvitation) => ({
            ...currentInvitation,
            invitationStatus:
              result.invitationStatus ||
              currentInvitation
                .invitationStatus,
            shopId:
              result.shopId ||
              currentInvitation.shopId,
            shopName:
              result.shopName ||
              currentInvitation.shopName,
            shopStatus:
              result.shopStatus ||
              "TRIAL",
            ownerUserId:
              result.ownerUserId ||
              currentInvitation
                .ownerUserId,
            ownerName:
              result.ownerName ||
              currentInvitation
                .ownerName,
            ownerEmail:
              result.ownerEmail ||
              currentInvitation
                .ownerEmail,
            ownerStatus:
              result.ownerStatus ||
              "ACTIVE",
            updatedAt:
              result.activatedAt ||
              new Date().toISOString(),
          })
        );

        setConfirmationAction("");

        setActionState({
          type: "ACTIVATE",
          loading: false,
          error: "",
          success:
            result.message ||
            "OWNER account and Shop activated successfully.",
        });

        onInvitationUpdated?.({
          action: "ACTIVATED",
          invitationId:
            invitation.invitationId,
          response: result,
        });

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      } catch (error) {
        setActionState({
          type: "ACTIVATE",
          loading: false,
          error:
            getActionErrorMessage(
              error,
              "Unable to activate the OWNER account and Shop."
            ),
          success: "",
        });
      }
    };

  const invitationStatus =
    invitation?.invitationStatus;

  const canResend =
    invitationStatus === "PENDING" ||
    invitationStatus === "EXPIRED";

  const canCancel =
    invitationStatus === "PENDING";

  const canActivate =
    invitationStatus ===
      "ACCEPTED" &&
    invitation?.ownerStatus ===
      "PENDING_ACTIVATION" &&
    invitation?.shopStatus ===
      "PENDING_ACTIVATION";

  const alreadyActivated =
    invitationStatus ===
      "ACCEPTED" &&
    invitation?.ownerStatus ===
      "ACTIVE" &&
    (
      invitation?.shopStatus ===
        "TRIAL" ||
      invitation?.shopStatus ===
        "ACTIVE"
    );

  return (
    <div
      className="platform-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !actionState.loading
        ) {
          onClose();
        }
      }}
    >
      <section
        className="platform-request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="platformInvitationModalTitle"
      >
        <header className="platform-request-modal-header">
          <div className="platform-modal-title-group">
            <div className="platform-modal-title-icon platform-invitation-modal-icon">
              <i className="bi bi-envelope-paper-fill"></i>
            </div>

            <div>
              <span>
                OWNER invitation
              </span>

              <h2 id="platformInvitationModalTitle">
                {invitation
                  ? `Invitation #${invitation.invitationId}`
                  : "Invitation details"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="platform-modal-close"
            onClick={onClose}
            disabled={
              actionState.loading
            }
            aria-label="Close invitation details"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </header>

        <div className="platform-request-modal-body">
          {loading && (
            <div className="platform-modal-loading">
              <span
                className="spinner-border text-primary"
                aria-hidden="true"
              ></span>

              <strong>
                Loading invitation details
              </strong>

              <p>
                Retrieving the OWNER,
                Shop, and invitation
                lifecycle information.
              </p>
            </div>
          )}

          {!loading &&
            loadError && (
              <div
                className="alert alert-danger"
                role="alert"
              >
                <i className="bi bi-exclamation-triangle-fill me-2"></i>

                {loadError}
              </div>
            )}

          {!loading &&
            !loadError &&
            invitation && (
              <>
                <div className="platform-modal-request-summary">
                  <div>
                    <span>
                      Request reference
                    </span>

                    <strong>
                      {
                        invitation.requestReference
                      }
                    </strong>
                  </div>

                  <span
                    className={`platform-invitation-status ${getStatusClass(
                      invitationStatus
                    )}`}
                  >
                    {
                      invitationStatus
                    }
                  </span>
                </div>

                {actionState.error && (
                  <div
                    className="alert alert-danger platform-action-alert"
                    role="alert"
                  >
                    <i className="bi bi-exclamation-circle-fill"></i>

                    <span>
                      {
                        actionState.error
                      }
                    </span>
                  </div>
                )}

                {actionState.success && (
                  <div
                    className="alert alert-success platform-action-alert"
                    role="status"
                  >
                    <i className="bi bi-check-circle-fill"></i>

                    <span>
                      {
                        actionState.success
                      }
                    </span>
                  </div>
                )}

                {activationResult && (
                  <section className="platform-activation-success">
                    <div className="platform-activation-success-icon">
                      <i className="bi bi-check-lg"></i>
                    </div>

                    <div className="platform-activation-success-content">
                      <p className="role-workspace-card-label">
                        Activation complete
                      </p>

                      <h3>
                        OWNER and Shop are now active
                      </h3>

                      <p>
                        The OWNER can now sign in
                        using the password created
                        during invitation acceptance.
                      </p>

                      <div className="platform-activation-result-grid">
                        <div>
                          <span>
                            OWNER
                          </span>

                          <strong>
                            {
                              activationResult.ownerName
                            }
                          </strong>
                        </div>

                        <div>
                          <span>
                            OWNER status
                          </span>

                          <strong>
                            {
                              activationResult.ownerStatus
                            }
                          </strong>
                        </div>

                        <div>
                          <span>
                            Shop
                          </span>

                          <strong>
                            {
                              activationResult.shopName
                            }
                          </strong>
                        </div>

                        <div>
                          <span>
                            Shop status
                          </span>

                          <strong>
                            {
                              activationResult.shopStatus
                            }
                          </strong>
                        </div>

                        <div className="platform-activation-result-full">
                          <span>
                            Activated at
                          </span>

                          <strong>
                            {formatDateTime(
                              activationResult.activatedAt
                            )}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                <div className="platform-detail-section">
                  <div className="platform-detail-section-heading">
                    <i className="bi bi-shop-window"></i>

                    <div>
                      <span>
                        Shop information
                      </span>

                      <h3>
                        {
                          invitation.shopName
                        }
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>Shop ID</dt>

                      <dd>
                        #
                        {
                          invitation.shopId
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Shop status
                      </dt>

                      <dd>
                        <span className={`platform-entity-status ${
                          invitation.shopStatus ===
                            "TRIAL" ||
                          invitation.shopStatus ===
                            "ACTIVE"
                            ? "platform-entity-status-active"
                            : "platform-entity-status-pending"
                        }`}>
                          {
                            invitation.shopStatus
                          }
                        </span>
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Request status
                      </dt>

                      <dd>
                        {
                          invitation.requestStatus
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Request reference
                      </dt>

                      <dd>
                        {
                          invitation.requestReference
                        }
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="platform-detail-section">
                  <div className="platform-detail-section-heading">
                    <i className="bi bi-person-badge-fill"></i>

                    <div>
                      <span>
                        OWNER information
                      </span>

                      <h3>
                        {
                          invitation.ownerName
                        }
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>
                        OWNER user ID
                      </dt>

                      <dd>
                        #
                        {
                          invitation.ownerUserId
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>
                        OWNER status
                      </dt>

                      <dd>
                        <span className={`platform-entity-status ${
                          invitation.ownerStatus ===
                          "ACTIVE"
                            ? "platform-entity-status-active"
                            : "platform-entity-status-pending"
                        }`}>
                          {
                            invitation.ownerStatus
                          }
                        </span>
                      </dd>
                    </div>

                    <div>
                      <dt>
                        OWNER name
                      </dt>

                      <dd>
                        {
                          invitation.ownerName
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>Email</dt>

                      <dd className="text-break">
                        {
                          invitation.ownerEmail
                        }
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="platform-detail-section">
                  <div className="platform-detail-section-heading">
                    <i className="bi bi-clock-history"></i>

                    <div>
                      <span>
                        Invitation lifecycle
                      </span>

                      <h3>
                        Status history
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>Created at</dt>

                      <dd>
                        {formatDateTime(
                          invitation.createdAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Expires at</dt>

                      <dd>
                        {formatDateTime(
                          invitation.expiresAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Accepted at</dt>

                      <dd>
                        {formatDateTime(
                          invitation.acceptedAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Declined at</dt>

                      <dd>
                        {formatDateTime(
                          invitation.declinedAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Cancelled at</dt>

                      <dd>
                        {formatDateTime(
                          invitation.cancelledAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Last updated</dt>

                      <dd>
                        {formatDateTime(
                          invitation.updatedAt
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="platform-detail-section">
                  <div className="platform-detail-section-heading">
                    <i className="bi bi-shield-lock-fill"></i>

                    <div>
                      <span>
                        Created by
                      </span>

                      <h3>
                        Platform reviewer
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>User</dt>

                      <dd>
                        {invitation.createdByName ||
                          "Not available"}
                      </dd>
                    </div>

                    <div>
                      <dt>Email</dt>

                      <dd className="text-break">
                        {invitation.createdByEmail ||
                          "Not available"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {confirmationAction ===
                  "RESEND" && (
                  <div className="platform-confirmation-panel platform-confirmation-resend">
                    <div>
                      <i className="bi bi-send-fill"></i>
                    </div>

                    <div>
                      <h3>
                        Send a new invitation?
                      </h3>

                      <p>
                        The previous token will
                        become invalid and a
                        new invitation email
                        will be sent to{" "}
                        <strong>
                          {
                            invitation.ownerEmail
                          }
                        </strong>
                        .
                      </p>

                      <div className="platform-confirmation-actions">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() =>
                            setConfirmationAction(
                              ""
                            )
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          Keep current invitation
                        </button>

                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={
                            handleResend
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          {actionState.loading &&
                          actionState.type ===
                            "RESEND" ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                aria-hidden="true"
                              ></span>

                              Sending...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-send me-2"></i>

                              Confirm resend
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {confirmationAction ===
                  "CANCEL" && (
                  <div className="platform-confirmation-panel platform-confirmation-cancel">
                    <div>
                      <i className="bi bi-x-octagon-fill"></i>
                    </div>

                    <div>
                      <h3>
                        Cancel this invitation?
                      </h3>

                      <p>
                        The OWNER will no longer
                        be able to create a
                        password using the
                        current invitation link.
                      </p>

                      <div className="platform-confirmation-actions">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() =>
                            setConfirmationAction(
                              ""
                            )
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          Keep invitation
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={
                            handleCancel
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          {actionState.loading &&
                          actionState.type ===
                            "CANCEL" ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                aria-hidden="true"
                              ></span>

                              Cancelling...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-x-lg me-2"></i>

                              Confirm cancellation
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {confirmationAction ===
                  "ACTIVATE" && (
                  <div className="platform-confirmation-panel platform-confirmation-activate">
                    <div>
                      <i className="bi bi-lightning-charge-fill"></i>
                    </div>

                    <div>
                      <h3>
                        Activate this OWNER and Shop?
                      </h3>

                      <p>
                        This grants login access
                        to{" "}
                        <strong>
                          {
                            invitation.ownerEmail
                          }
                        </strong>{" "}
                        and moves{" "}
                        <strong>
                          {
                            invitation.shopName
                          }
                        </strong>{" "}
                        into its TRIAL lifecycle.
                      </p>

                      <div className="platform-activation-checklist">
                        <div>
                          <i className="bi bi-check-circle-fill"></i>

                          <span>
                            Invitation has been accepted
                          </span>
                        </div>

                        <div>
                          <i className="bi bi-check-circle-fill"></i>

                          <span>
                            OWNER password has been created
                          </span>
                        </div>

                        <div>
                          <i className="bi bi-check-circle-fill"></i>

                          <span>
                            OWNER account will become ACTIVE
                          </span>
                        </div>

                        <div>
                          <i className="bi bi-check-circle-fill"></i>

                          <span>
                            Shop will move to TRIAL
                          </span>
                        </div>
                      </div>

                      <div className="platform-confirmation-actions">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() =>
                            setConfirmationAction(
                              ""
                            )
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          Not now
                        </button>

                        <button
                          type="button"
                          className="btn btn-success"
                          onClick={
                            handleActivate
                          }
                          disabled={
                            actionState.loading
                          }
                        >
                          {actionState.loading &&
                          actionState.type ===
                            "ACTIVATE" ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                aria-hidden="true"
                              ></span>

                              Activating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-lightning-charge-fill me-2"></i>

                              Confirm activation
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {canActivate &&
                  !confirmationAction && (
                  <div className="platform-activation-preview">
                    <i className="bi bi-check2-circle"></i>

                    <div>
                      <strong>
                        Ready for final activation
                      </strong>

                      <p>
                        The OWNER accepted this
                        invitation and created a
                        password. Confirm
                        activation to enable
                        login access.
                      </p>
                    </div>
                  </div>
                )}

                {alreadyActivated && (
                  <div className="platform-already-active">
                    <i className="bi bi-patch-check-fill"></i>

                    <div>
                      <strong>
                        OWNER and Shop already activated
                      </strong>

                      <p>
                        This OWNER has login
                        access and the Shop is
                        currently in the{" "}
                        {
                          invitation.shopStatus
                        }{" "}
                        lifecycle.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
        </div>

        <footer className="platform-request-modal-footer">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={
              actionState.loading
            }
          >
            Close
          </button>

          {invitation &&
            !confirmationAction &&
            !activationResult && (
              <div className="platform-review-actions">
                {canCancel && (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => {
                      setActionState(
                        INITIAL_ACTION_STATE
                      );

                      setConfirmationAction(
                        "CANCEL"
                      );
                    }}
                  >
                    <i className="bi bi-x-octagon me-2"></i>

                    Cancel invitation
                  </button>
                )}

                {canResend && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setActionState(
                        INITIAL_ACTION_STATE
                      );

                      setConfirmationAction(
                        "RESEND"
                      );
                    }}
                  >
                    <i className="bi bi-send me-2"></i>

                    Resend invitation
                  </button>
                )}

                {canActivate && (
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => {
                      setActionState(
                        INITIAL_ACTION_STATE
                      );

                      setConfirmationAction(
                        "ACTIVATE"
                      );
                    }}
                  >
                    <i className="bi bi-lightning-charge-fill me-2"></i>

                    Activate OWNER
                  </button>
                )}
              </div>
            )}
        </footer>
      </section>
    </div>
  );
}

export default PlatformInvitationDetailsModal;