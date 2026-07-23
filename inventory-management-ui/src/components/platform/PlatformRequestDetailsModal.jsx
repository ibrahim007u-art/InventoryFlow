import {
  useEffect,
  useState,
} from "react";

import platformOnboardingService from "../../services/platformOnboardingService";

const INITIAL_ACTION_STATE = {
  type: "",
  loading: false,
  error: "",
  success: "",
};

function PlatformRequestDetailsModal({
  requestId,
  isOpen,
  onClose,
  onRequestUpdated,
}) {
  const [request, setRequest] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [actionState, setActionState] =
    useState(INITIAL_ACTION_STATE);

  const [
    rejectionReason,
    setRejectionReason,
  ] = useState("");

  const [
    rejectionReasonError,
    setRejectionReasonError,
  ] = useState("");

  const [
    showRejectForm,
    setShowRejectForm,
  ] = useState(false);

  const [
    showApproveConfirmation,
    setShowApproveConfirmation,
  ] = useState(false);

  useEffect(() => {
    if (!isOpen || !requestId) {
      return;
    }

    let componentActive = true;

    const loadRequestDetails =
      async () => {
        try {
          setLoading(true);
          setLoadError("");
          setRequest(null);
          setActionState(
            INITIAL_ACTION_STATE
          );
          setShowRejectForm(false);
          setShowApproveConfirmation(
            false
          );
          setRejectionReason("");
          setRejectionReasonError("");

          const response =
            await platformOnboardingService
              .getRequestById(
                requestId
              );

          if (componentActive) {
            setRequest(response.data);
          }
        } catch (error) {
          if (!componentActive) {
            return;
          }

          const status =
            error.response?.status;

          let message =
            error.response?.data
              ?.message ||
            "Unable to load this onboarding request.";

          if (status === 401) {
            message =
              "Your session has expired. Sign in again.";
          } else if (
            status === 403
          ) {
            message =
              "Only PLATFORM_ADMIN users can review onboarding requests.";
          } else if (
            status === 404
          ) {
            message =
              "The selected onboarding request could not be found.";
          } else if (
            !error.response
          ) {
            message =
              "Unable to connect to the backend server.";
          }

          setLoadError(message);
        } finally {
          if (componentActive) {
            setLoading(false);
          }
        }
      };

    loadRequestDetails();

    return () => {
      componentActive = false;
    };
  }, [isOpen, requestId]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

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

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        previousOverflow;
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
      Number.isNaN(date.getTime())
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
        return "platform-status-pending";

      case "APPROVED":
        return "platform-status-approved";

      case "REJECTED":
        return "platform-status-rejected";

      default:
        return "platform-status-default";
    }
  };

  const getErrorMessage = (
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
      return "Review the submitted information and try again.";
    }

    if (status === 401) {
      return "Your session has expired. Sign in again.";
    }

    if (status === 403) {
      return "Only PLATFORM_ADMIN users can perform this action.";
    }

    if (status === 404) {
      return "The onboarding request could not be found.";
    }

    if (status === 409) {
      return "This request has already been reviewed and cannot be changed.";
    }

    if (!error.response) {
      return "Unable to connect to the backend server.";
    }

    return fallback;
  };

  const handleApprove =
    async () => {
      if (
        !request ||
        request.status !==
          "PENDING" ||
        actionState.loading
      ) {
        return;
      }

      try {
        setActionState({
          type: "APPROVE",
          loading: true,
          error: "",
          success: "",
        });

        const response =
          await platformOnboardingService
            .approveRequest(
              request.requestId
            );

        const approval =
          response.data;

        setRequest(
          (currentRequest) => ({
            ...currentRequest,
            status:
              approval.requestStatus ||
              "APPROVED",
            updatedAt:
              new Date().toISOString(),
          })
        );

        setShowApproveConfirmation(
          false
        );

        setActionState({
          type: "APPROVE",
          loading: false,
          error: "",
          success:
            approval.message ||
            "Registration request approved and OWNER invitation sent.",
        });

        onRequestUpdated?.({
          action: "APPROVED",
          requestId:
            request.requestId,
          response: approval,
        });
      } catch (error) {
        setActionState({
          type: "APPROVE",
          loading: false,
          error: getErrorMessage(
            error,
            "Unable to approve this onboarding request."
          ),
          success: "",
        });
      }
    };

  const validateRejectionReason =
    () => {
      const reason =
        rejectionReason.trim();

      if (!reason) {
        setRejectionReasonError(
          "Rejection reason is required."
        );

        return false;
      }

      if (reason.length < 5) {
        setRejectionReasonError(
          "Rejection reason must contain at least 5 characters."
        );

        return false;
      }

      if (reason.length > 500) {
        setRejectionReasonError(
          "Rejection reason must not exceed 500 characters."
        );

        return false;
      }

      setRejectionReasonError("");

      return true;
    };

  const handleReject =
    async (event) => {
      event.preventDefault();

      if (
        !request ||
        request.status !==
          "PENDING" ||
        actionState.loading
      ) {
        return;
      }

      if (
        !validateRejectionReason()
      ) {
        return;
      }

      try {
        setActionState({
          type: "REJECT",
          loading: true,
          error: "",
          success: "",
        });

        const response =
          await platformOnboardingService
            .rejectRequest(
              request.requestId,
              rejectionReason
            );

        const rejectedRequest =
          response.data;

        setRequest(
          rejectedRequest
        );

        setShowRejectForm(false);

        setActionState({
          type: "REJECT",
          loading: false,
          error: "",
          success:
            "Registration request rejected successfully.",
        });

        onRequestUpdated?.({
          action: "REJECTED",
          requestId:
            request.requestId,
          response:
            rejectedRequest,
        });
      } catch (error) {
        const backendErrors =
          error.response?.data
            ?.errors;

        if (
          backendErrors
            ?.rejectionReason
        ) {
          setRejectionReasonError(
            String(
              backendErrors
                .rejectionReason
            )
          );
        }

        setActionState({
          type: "REJECT",
          loading: false,
          error: getErrorMessage(
            error,
            "Unable to reject this onboarding request."
          ),
          success: "",
        });
      }
    };

  const canReview =
    request?.status ===
    "PENDING";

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
        aria-labelledby="platformRequestModalTitle"
      >
        <header className="platform-request-modal-header">
          <div className="platform-modal-title-group">
            <div className="platform-modal-title-icon">
              <i className="bi bi-file-earmark-text-fill"></i>
            </div>

            <div>
              <span>
                Registration review
              </span>

              <h2 id="platformRequestModalTitle">
                {request?.requestReference ||
                  "Request details"}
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
            aria-label="Close request details"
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
                Loading request details
              </strong>

              <p>
                Retrieving the submitted
                business information.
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
            request && (
              <>
                <div className="platform-modal-request-summary">
                  <div>
                    <span>
                      Request reference
                    </span>

                    <strong>
                      {
                        request.requestReference
                      }
                    </strong>
                  </div>

                  <span
                    className={`platform-status-badge ${getStatusClass(
                      request.status
                    )}`}
                  >
                    {request.status}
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

                <div className="platform-detail-section">
                  <div className="platform-detail-section-heading">
                    <i className="bi bi-shop"></i>

                    <div>
                      <span>
                        Business information
                      </span>

                      <h3>
                        {
                          request.shopName
                        }
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>Shop name</dt>

                      <dd>
                        {
                          request.shopName
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Business type
                      </dt>

                      <dd>
                        {
                          request.businessType
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Registration source
                      </dt>

                      <dd>
                        {request.registrationSource ||
                          "Not specified"}
                      </dd>
                    </div>

                    <div className="platform-detail-grid-full">
                      <dt>Address</dt>

                      <dd>
                        {
                          request.address
                        }
                      </dd>
                    </div>

                    <div className="platform-detail-grid-full">
                      <dt>
                        Registration message
                      </dt>

                      <dd>
                        {request.message ||
                          "No additional message was submitted."}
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
                          request.ownerName
                        }
                      </h3>
                    </div>
                  </div>

                  <dl className="platform-detail-grid">
                    <div>
                      <dt>OWNER name</dt>

                      <dd>
                        {
                          request.ownerName
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>Email</dt>

                      <dd className="text-break">
                        {
                          request.ownerEmail
                        }
                      </dd>
                    </div>

                    <div>
                      <dt>Phone</dt>

                      <dd>
                        {request.phone}
                      </dd>
                    </div>

                    <div>
                      <dt>Submitted at</dt>

                      <dd>
                        {formatDateTime(
                          request.createdAt
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                {request.status !==
                  "PENDING" && (
                  <div className="platform-detail-section">
                    <div className="platform-detail-section-heading">
                      <i className="bi bi-clipboard-check-fill"></i>

                      <div>
                        <span>
                          Review information
                        </span>

                        <h3>
                          Request decision
                        </h3>
                      </div>
                    </div>

                    <dl className="platform-detail-grid">
                      <div>
                        <dt>
                          Reviewed by
                        </dt>

                        <dd>
                          {request.reviewedByName ||
                            request.reviewedByEmail ||
                            "Not available"}
                        </dd>
                      </div>

                      <div>
                        <dt>
                          Reviewed at
                        </dt>

                        <dd>
                          {formatDateTime(
                            request.reviewedAt
                          )}
                        </dd>
                      </div>

                      {request.rejectionReason && (
                        <div className="platform-detail-grid-full">
                          <dt>
                            Rejection reason
                          </dt>

                          <dd>
                            {
                              request.rejectionReason
                            }
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

                {canReview &&
                  showApproveConfirmation && (
                    <div className="platform-confirmation-panel platform-confirmation-approve">
                      <div>
                        <i className="bi bi-check-circle-fill"></i>
                      </div>

                      <div>
                        <h3>
                          Approve this registration?
                        </h3>

                        <p>
                          Approval creates the
                          Shop, pending OWNER
                          account, and OWNER
                          invitation. An email
                          will be sent to{" "}
                          <strong>
                            {
                              request.ownerEmail
                            }
                          </strong>
                          .
                        </p>

                        <div className="platform-confirmation-actions">
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                              setShowApproveConfirmation(
                                false
                              )
                            }
                            disabled={
                              actionState.loading
                            }
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            className="btn btn-success"
                            onClick={
                              handleApprove
                            }
                            disabled={
                              actionState.loading
                            }
                          >
                            {actionState.loading &&
                            actionState.type ===
                              "APPROVE" ? (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-2"
                                  aria-hidden="true"
                                ></span>

                                Approving...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-check-lg me-2"></i>

                                Confirm approval
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                {canReview &&
                  showRejectForm && (
                    <form
                      className="platform-rejection-panel"
                      onSubmit={
                        handleReject
                      }
                      noValidate
                    >
                      <div className="platform-rejection-heading">
                        <div>
                          <i className="bi bi-x-circle-fill"></i>
                        </div>

                        <div>
                          <h3>
                            Reject registration
                          </h3>

                          <p>
                            Record a clear
                            reason for rejecting
                            this request.
                          </p>
                        </div>
                      </div>

                      <label
                        htmlFor="platformRejectionReason"
                        className="form-label"
                      >
                        Rejection reason
                      </label>

                      <textarea
                        id="platformRejectionReason"
                        className={`form-control ${
                          rejectionReasonError
                            ? "is-invalid"
                            : ""
                        }`}
                        rows={4}
                        value={
                          rejectionReason
                        }
                        onChange={(
                          event
                        ) => {
                          const value =
                            event.target
                              .value;

                          setRejectionReason(
                            value
                          );

                          setRejectionReasonError(
                            ""
                          );

                          setActionState(
                            (
                              currentState
                            ) => ({
                              ...currentState,
                              error: "",
                            })
                          );
                        }}
                        maxLength={500}
                        placeholder="Explain why this Shop registration cannot be approved..."
                        disabled={
                          actionState.loading
                        }
                      />

                      <div className="platform-rejection-meta">
                        <span
                          className={
                            rejectionReasonError
                              ? "text-danger"
                              : ""
                          }
                        >
                          {rejectionReasonError ||
                            "Required: 5 to 500 characters"}
                        </span>

                        <strong>
                          {
                            rejectionReason.length
                          }
                          /500
                        </strong>
                      </div>

                      <div className="platform-confirmation-actions">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => {
                            setShowRejectForm(
                              false
                            );
                            setRejectionReasonError(
                              ""
                            );
                          }}
                          disabled={
                            actionState.loading
                          }
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className="btn btn-danger"
                          disabled={
                            actionState.loading
                          }
                        >
                          {actionState.loading &&
                          actionState.type ===
                            "REJECT" ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                aria-hidden="true"
                              ></span>

                              Rejecting...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-x-lg me-2"></i>

                              Confirm rejection
                            </>
                          )}
                        </button>
                      </div>
                    </form>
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

          {request &&
            canReview &&
            !showApproveConfirmation &&
            !showRejectForm && (
              <div className="platform-review-actions">
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => {
                    setShowRejectForm(
                      true
                    );
                    setShowApproveConfirmation(
                      false
                    );
                    setActionState(
                      INITIAL_ACTION_STATE
                    );
                  }}
                >
                  <i className="bi bi-x-circle me-2"></i>

                  Reject
                </button>

                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => {
                    setShowApproveConfirmation(
                      true
                    );
                    setShowRejectForm(
                      false
                    );
                    setActionState(
                      INITIAL_ACTION_STATE
                    );
                  }}
                >
                  <i className="bi bi-check-circle me-2"></i>

                  Approve
                </button>
              </div>
            )}
        </footer>
      </section>
    </div>
  );
}

export default PlatformRequestDetailsModal;