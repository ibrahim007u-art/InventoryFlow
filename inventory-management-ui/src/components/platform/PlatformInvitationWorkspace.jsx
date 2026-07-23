import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";

import platformInvitationService from "../../services/platformInvitationService";

import PlatformInvitationDetailsModal from "./PlatformInvitationDetailsModal";

const INVITATION_FILTERS = [
  {
    value: "ALL",
    label: "All",
    icon: "bi-grid",
  },
  {
    value: "PENDING",
    label: "Pending",
    icon: "bi-hourglass-split",
  },
  {
    value: "ACCEPTED",
    label: "Accepted",
    icon: "bi-check-circle",
  },
  {
    value: "EXPIRED",
    label: "Expired",
    icon: "bi-clock-history",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    icon: "bi-x-octagon",
  },
  {
    value: "DECLINED",
    label: "Declined",
    icon: "bi-hand-thumbs-down",
  },
];

function PlatformInvitationWorkspace() {
  const [invitations, setInvitations] =
    useState([]);

  const [selectedStatus, setSelectedStatus] =
    useState("ALL");

  const [searchText, setSearchText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [
    selectedInvitationId,
    setSelectedInvitationId,
  ] = useState(null);

  const [modalOpen, setModalOpen] =
    useState(false);

  const deferredSearchText =
    useDeferredValue(searchText);

  const searchIsUpdating =
    searchText !== deferredSearchText;

  const loadInvitations =
    useCallback(
      async ({
        showRefreshState = false,
      } = {}) => {
        try {
          if (showRefreshState) {
            setRefreshing(true);
          } else {
            setLoading(true);
          }

          setError("");

          const response =
            await platformInvitationService
              .getInvitations(
                selectedStatus === "ALL"
                  ? ""
                  : selectedStatus
              );

          setInvitations(
            Array.isArray(response.data)
              ? response.data
              : []
          );
        } catch (requestError) {
          const status =
            requestError.response?.status;

          let message =
            requestError.response?.data
              ?.message ||
            "Unable to load OWNER invitations.";

          if (status === 401) {
            message =
              "Your session has expired. Sign in again.";
          } else if (
            status === 403
          ) {
            message =
              "Only PLATFORM_ADMIN users can view OWNER invitations.";
          } else if (
            !requestError.response
          ) {
            message =
              "Unable to connect to the backend server.";
          }

          setError(message);
          setInvitations([]);
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [selectedStatus]
    );

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const normalizedSearch =
    deferredSearchText
      .trim()
      .toLowerCase();

  const filteredInvitations =
    useMemo(() => {
      if (!normalizedSearch) {
        return invitations;
      }

      return invitations.filter(
        (invitation) => {
          const values = [
            invitation.invitationId,
            invitation.requestReference,
            invitation.shopName,
            invitation.ownerName,
            invitation.ownerEmail,
            invitation.invitationStatus,
            invitation.shopStatus,
            invitation.ownerStatus,
            invitation.createdByName,
            invitation.createdByEmail,
          ];

          return values.some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(
                normalizedSearch
              )
          );
        }
      );
    }, [
      invitations,
      normalizedSearch,
    ]);

  const summary = useMemo(
    () => ({
      total: invitations.length,

      pending: invitations.filter(
        (item) =>
          item.invitationStatus ===
          "PENDING"
      ).length,

      accepted: invitations.filter(
        (item) =>
          item.invitationStatus ===
          "ACCEPTED"
      ).length,

      expired: invitations.filter(
        (item) =>
          item.invitationStatus ===
          "EXPIRED"
      ).length,
    }),
    [invitations]
  );

  const formatDateTime = (value) => {
    if (!value) {
      return "Not available";
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString();
  };

  const getStatusClass = (status) => {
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

  const openInvitation = (
    invitationId
  ) => {
    setSelectedInvitationId(
      invitationId
    );

    setModalOpen(true);
  };

  const closeInvitation =
    useCallback(() => {
      setModalOpen(false);
      setSelectedInvitationId(
        null
      );
    }, []);

  return (
    <div className="platform-invitation-workspace">
      <div className="platform-summary-grid">
        <article className="platform-summary-card">
          <div className="platform-summary-icon platform-summary-icon-all">
            <i className="bi bi-envelope-paper-fill"></i>
          </div>

          <div>
            <span>Total invitations</span>
            <strong>{summary.total}</strong>
          </div>
        </article>

        <article className="platform-summary-card">
          <div className="platform-summary-icon platform-summary-icon-pending">
            <i className="bi bi-hourglass-split"></i>
          </div>

          <div>
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </div>
        </article>

        <article className="platform-summary-card">
          <div className="platform-summary-icon platform-summary-icon-approved">
            <i className="bi bi-check-circle-fill"></i>
          </div>

          <div>
            <span>Accepted</span>
            <strong>{summary.accepted}</strong>
          </div>
        </article>

        <article className="platform-summary-card">
          <div className="platform-summary-icon platform-summary-icon-rejected">
            <i className="bi bi-clock-history"></i>
          </div>

          <div>
            <span>Expired</span>
            <strong>{summary.expired}</strong>
          </div>
        </article>
      </div>

      <section className="platform-request-panel">
        <div className="platform-request-panel-header">
          <div>
            <p className="role-workspace-card-label">
              Invitation control
            </p>

            <h2>
              OWNER invitations
            </h2>

            <p>
              Track invitation delivery,
              acceptance, expiry,
              cancellation, and final
              activation readiness.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary platform-refresh-button"
            onClick={() =>
              loadInvitations({
                showRefreshState: true,
              })
            }
            disabled={
              loading || refreshing
            }
          >
            {refreshing ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  aria-hidden="true"
                ></span>
                Refreshing...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-clockwise"></i>
                Refresh
              </>
            )}
          </button>
        </div>

        <div className="platform-request-toolbar">
          <div className="platform-search-wrapper">
            <label
              htmlFor="platformInvitationSearch"
              className="platform-search-label"
            >
              Search invitations
            </label>

            <div className="platform-search-group">
              <span className="platform-search-icon">
                <i className="bi bi-search"></i>
              </span>

              <input
                id="platformInvitationSearch"
                type="text"
                className="form-control"
                value={searchText}
                onChange={(event) =>
                  setSearchText(
                    event.target.value
                  )
                }
                placeholder="Shop, OWNER, email or request reference"
                autoComplete="off"
              />

              <div className="platform-search-actions">
                {searchIsUpdating && (
                  <span className="platform-search-progress">
                    <span className="spinner-border spinner-border-sm"></span>
                  </span>
                )}

                {searchText && (
                  <button
                    type="button"
                    className="platform-search-clear"
                    onClick={() =>
                      setSearchText("")
                    }
                    aria-label="Clear invitation search"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
              </div>
            </div>

            <div className="platform-search-meta">
              <span>
                Search invitation, Shop,
                OWNER, email, or reference.
              </span>

              {searchText && (
                <strong>
                  {
                    filteredInvitations.length
                  }{" "}
                  result
                  {filteredInvitations.length ===
                  1
                    ? ""
                    : "s"}
                </strong>
              )}
            </div>
          </div>

          <div className="platform-status-filters">
            {INVITATION_FILTERS.map(
              (filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`platform-filter-button ${
                    selectedStatus ===
                    filter.value
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedStatus(
                      filter.value
                    )
                  }
                >
                  <i
                    className={`bi ${filter.icon}`}
                  ></i>

                  <span>
                    {filter.label}
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger platform-request-alert">
            <i className="bi bi-exclamation-triangle-fill"></i>

            <div>
              <strong>
                Invitation loading failed
              </strong>

              <p>{error}</p>

              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() =>
                  loadInvitations()
                }
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="platform-request-loading">
            <span className="spinner-border text-primary"></span>

            <strong>
              Loading OWNER invitations
            </strong>

            <p>
              Retrieving the latest
              invitation lifecycle data.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          filteredInvitations.length ===
            0 && (
            <div className="platform-request-empty">
              <div>
                <i className="bi bi-envelope-x"></i>
              </div>

              <h3>
                No invitations found
              </h3>

              <p>
                No OWNER invitations match
                the selected filters.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          filteredInvitations.length >
            0 && (
            <>
              <div className="platform-request-result-count">
                Showing{" "}
                <strong>
                  {
                    filteredInvitations.length
                  }
                </strong>{" "}
                invitation
                {filteredInvitations.length ===
                1
                  ? ""
                  : "s"}
              </div>

              <div className="platform-request-desktop-table">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Invitation</th>
                        <th>Shop</th>
                        <th>OWNER</th>
                        <th>Status</th>
                        <th>Expires</th>
                        <th>Created by</th>
                        <th className="text-end">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredInvitations.map(
                        (invitation) => (
                          <tr
                            key={
                              invitation.invitationId
                            }
                          >
                            <td>
                              <div className="platform-request-reference">
                                <strong>
                                  #
                                  {
                                    invitation.invitationId
                                  }
                                </strong>

                                <span>
                                  {
                                    invitation.requestReference
                                  }
                                </span>
                              </div>
                            </td>

                            <td>
                              <div className="platform-table-primary">
                                <strong>
                                  {
                                    invitation.shopName
                                  }
                                </strong>

                                <span>
                                  {
                                    invitation.shopStatus
                                  }
                                </span>
                              </div>
                            </td>

                            <td>
                              <div className="platform-table-primary">
                                <strong>
                                  {
                                    invitation.ownerName
                                  }
                                </strong>

                                <span className="text-break">
                                  {
                                    invitation.ownerEmail
                                  }
                                </span>
                              </div>
                            </td>

                            <td>
                              <span
                                className={`platform-invitation-status ${getStatusClass(
                                  invitation.invitationStatus
                                )}`}
                              >
                                {
                                  invitation.invitationStatus
                                }
                              </span>
                            </td>

                            <td>
                              <span className="platform-date-text">
                                {formatDateTime(
                                  invitation.expiresAt
                                )}
                              </span>
                            </td>

                            <td>
                              <div className="platform-table-primary">
                                <strong>
                                  {invitation.createdByName ||
                                    "Platform"}
                                </strong>

                                <span>
                                  {invitation.createdByEmail ||
                                    "Not available"}
                                </span>
                              </div>
                            </td>

                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() =>
                                  openInvitation(
                                    invitation.invitationId
                                  )
                                }
                              >
                                <i className="bi bi-eye me-1"></i>
                                View
                              </button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="platform-request-mobile-list">
                {filteredInvitations.map(
                  (invitation) => (
                    <article
                      key={
                        invitation.invitationId
                      }
                      className="platform-request-mobile-card"
                    >
                      <div className="platform-mobile-card-header">
                        <div>
                          <span>
                            {
                              invitation.requestReference
                            }
                          </span>

                          <h3>
                            {
                              invitation.shopName
                            }
                          </h3>
                        </div>

                        <span
                          className={`platform-invitation-status ${getStatusClass(
                            invitation.invitationStatus
                          )}`}
                        >
                          {
                            invitation.invitationStatus
                          }
                        </span>
                      </div>

                      <div className="platform-mobile-card-details">
                        <div>
                          <span>OWNER</span>
                          <strong>
                            {
                              invitation.ownerName
                            }
                          </strong>
                          <small>
                            {
                              invitation.ownerEmail
                            }
                          </small>
                        </div>

                        <div>
                          <span>Expires</span>
                          <strong>
                            {formatDateTime(
                              invitation.expiresAt
                            )}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-outline-primary w-100"
                        onClick={() =>
                          openInvitation(
                            invitation.invitationId
                          )
                        }
                      >
                        <i className="bi bi-eye me-2"></i>
                        View invitation
                      </button>
                    </article>
                  )
                )}
              </div>
            </>
          )}
      </section>

      <PlatformInvitationDetailsModal
        invitationId={
          selectedInvitationId
        }
        isOpen={modalOpen}
        onClose={closeInvitation}
        onInvitationUpdated={() =>
          loadInvitations({
            showRefreshState: true,
          })
        }
      />
    </div>
  );
}

export default PlatformInvitationWorkspace;