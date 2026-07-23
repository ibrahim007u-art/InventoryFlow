import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";

import platformOnboardingService from "../../services/platformOnboardingService";

import PlatformRequestDetailsModal from "../../components/platform/PlatformRequestDetailsModal";

import PlatformInvitationWorkspace from "../../components/platform/PlatformInvitationWorkspace";

import "../../styles/role-workspace.css";

const STATUS_FILTERS = [
  {
    value: "ALL",
    label: "All requests",
    icon: "bi-grid",
  },
  {
    value: "PENDING",
    label: "Pending",
    icon: "bi-hourglass-split",
  },
  {
    value: "APPROVED",
    label: "Approved",
    icon: "bi-check-circle",
  },
  {
    value: "REJECTED",
    label: "Rejected",
    icon: "bi-x-circle",
  },
];

function PlatformOnboardingPage() {
  const [requests, setRequests] =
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

  const [lastUpdatedAt, setLastUpdatedAt] =
    useState(null);

  const [
  selectedRequestId,
  setSelectedRequestId,
] = useState(null);

const [
  requestDetailsOpen,
  setRequestDetailsOpen,
] = useState(false);  

const [
  activeWorkspace,
  setActiveWorkspace,
] = useState("REQUESTS");

  const loadRequests = useCallback(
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
          await platformOnboardingService
            .getRequests(
              selectedStatus === "ALL"
                ? ""
                : selectedStatus
            );

        const responseData =
          Array.isArray(response.data)
            ? response.data
            : [];

        setRequests(responseData);
        setLastUpdatedAt(new Date());
      } catch (requestError) {
        const status =
          requestError.response?.status;

        const responseMessage =
          requestError.response?.data
            ?.message;

        let message =
          responseMessage ||
          "Unable to load owner onboarding requests.";

        if (status === 401) {
          message =
            "Your session is no longer valid. Please sign in again.";
        } else if (status === 403) {
          message =
            "Only PLATFORM_ADMIN users can view onboarding requests.";
        } else if (
          !requestError.response
        ) {
          message =
            "Unable to connect to the backend. Confirm that the server is running.";
        }

        setError(message);
        setRequests([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedStatus]
  );

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

 /*
 * Defers expensive list filtering while the user is typing.
 * This keeps the input responsive even when request data grows.
 */
 const deferredSearchText =
  useDeferredValue(searchText);

 const normalizedSearchText =
  deferredSearchText
    .trim()
    .toLowerCase();

 const searchIsUpdating =
  searchText !== deferredSearchText;

  const filteredRequests =
    useMemo(() => {
      if (!normalizedSearchText) {
        return requests;
      }

      return requests.filter(
        (request) => {
          const searchableValues = [
            request.requestReference,
            request.shopName,
            request.ownerName,
            request.ownerEmail,
            request.phone,
            request.businessType,
            request.address,
            request.registrationSource,
            request.status,
          ];

          return searchableValues.some(
            (value) =>
              String(value ?? "")
                .toLowerCase()
                .includes(
                  normalizedSearchText
                )
          );
        }
      );
    }, [
      requests,
      normalizedSearchText,
    ]);

  const summary = useMemo(() => {
    const allRequests = requests.length;

    const pending = requests.filter(
      (request) =>
        request.status === "PENDING"
    ).length;

    const approved = requests.filter(
      (request) =>
        request.status === "APPROVED"
    ).length;

    const rejected = requests.filter(
      (request) =>
        request.status === "REJECTED"
    ).length;

    return {
      allRequests,
      pending,
      approved,
      rejected,
    };
  }, [requests]);

  const formatDateTime = (value) => {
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

  const getStatusClass = (status) => {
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "PENDING":
        return "bi-hourglass-split";

      case "APPROVED":
        return "bi-check-circle-fill";

      case "REJECTED":
        return "bi-x-circle-fill";

      default:
        return "bi-circle";
    }
  };

  const clearFilters = () => {
    setSelectedStatus("ALL");
    setSearchText("");
  };

  const openRequestDetails = (
  requestId
) => {
  setSelectedRequestId(
    requestId
  );

  setRequestDetailsOpen(true);
};

const closeRequestDetails =
  useCallback(() => {
    setRequestDetailsOpen(false);
    setSelectedRequestId(null);
  }, []);

const handleRequestUpdated =
  async () => {
    await loadRequests({
      showRefreshState: true,
    });
  };

  return (
    <section className="role-workspace-page">
      <div className="role-workspace-container">
        <div className="role-workspace-hero role-workspace-hero-platform platform-onboarding-hero">
          <div className="role-workspace-hero-content">
            <div className="role-workspace-eyebrow">
              <span className="role-workspace-eyebrow-icon">
                <i className="bi bi-shield-check"></i>
              </span>

              <span>
                Platform Administration
              </span>
            </div>

            <h1>
              Owner onboarding requests
            </h1>

            <p>
              Review business registration
              requests, verify Shop and OWNER
              details, and manage each request
              through the onboarding lifecycle.
            </p>

            <div className="platform-hero-meta">
              <span>
                <i className="bi bi-shield-lock-fill"></i>
                PLATFORM_ADMIN access
              </span>

              {lastUpdatedAt && (
                <span>
                  <i className="bi bi-clock"></i>
                  Updated{" "}
                  {lastUpdatedAt.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          <div
            className="role-workspace-hero-illustration"
            aria-hidden="true"
          >
            <div className="role-workspace-hero-icon">
              <i className="bi bi-clipboard-data-fill"></i>
            </div>
          </div>



        </div>


        <div
          className="platform-workspace-tabs"
          role="tablist"
          aria-label="Platform onboarding workspaces"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeWorkspace === "REQUESTS"}
            className={`platform-workspace-tab ${
              activeWorkspace === "REQUESTS" ? "active" : ""
            }`}
            onClick={() => setActiveWorkspace("REQUESTS")}
          >
            <span className="platform-workspace-tab-icon">
              <i className="bi bi-clipboard-check"></i>
            </span>

            <span>
              <strong>Registration requests</strong>
              <small>Review, approve, or reject</small>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeWorkspace === "INVITATIONS"}
            className={`platform-workspace-tab ${
              activeWorkspace === "INVITATIONS" ? "active" : ""
            }`}
            onClick={() => setActiveWorkspace("INVITATIONS")}
          >
            <span className="platform-workspace-tab-icon">
              <i className="bi bi-envelope-paper"></i>
            </span>

            <span>
              <strong>OWNER invitations</strong>
              <small>Resend, cancel, and track</small>
            </span>
          </button>
        </div>

        {activeWorkspace === "REQUESTS" && (
          <>
            <div className="platform-summary-grid">
          <article className="platform-summary-card">
            <div className="platform-summary-icon platform-summary-icon-all">
              <i className="bi bi-collection-fill"></i>
            </div>

            <div>
              <span>Total requests</span>

              <strong>
                {summary.allRequests}
              </strong>
            </div>
          </article>

          <article className="platform-summary-card">
            <div className="platform-summary-icon platform-summary-icon-pending">
              <i className="bi bi-hourglass-split"></i>
            </div>

            <div>
              <span>Pending review</span>

              <strong>
                {summary.pending}
              </strong>
            </div>
          </article>

          <article className="platform-summary-card">
            <div className="platform-summary-icon platform-summary-icon-approved">
              <i className="bi bi-check-circle-fill"></i>
            </div>

            <div>
              <span>Approved</span>

              <strong>
                {summary.approved}
              </strong>
            </div>
          </article>

          <article className="platform-summary-card">
            <div className="platform-summary-icon platform-summary-icon-rejected">
              <i className="bi bi-x-circle-fill"></i>
            </div>

            <div>
              <span>Rejected</span>

              <strong>
                {summary.rejected}
              </strong>
            </div>
          </article>
        </div>

        <section className="platform-request-panel">
          <div className="platform-request-panel-header">
            <div>
              <p className="role-workspace-card-label">
                Registration review
              </p>

              <h2>
                Shop registration requests
              </h2>

              <p>
                Search, filter, and open a request
                before approving or rejecting it.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary platform-refresh-button"
              onClick={() =>
                loadRequests({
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
    htmlFor="platformRequestSearch"
    className="platform-search-label"
  >
    Search requests
  </label>

  <div
    className={`platform-search-group ${
      searchText
        ? "platform-search-has-value"
        : ""
    }`}
  >
    <span
      className="platform-search-icon"
      aria-hidden="true"
    >
      <i className="bi bi-search"></i>
    </span>

    <input
      id="platformRequestSearch"
      type="text"
      className="form-control"
      placeholder="Reference, Shop, owner, email or phone"
      value={searchText}
      onChange={(event) =>
        setSearchText(
          event.target.value
        )
      }
      autoComplete="off"
      spellCheck="false"
      aria-label="Search onboarding requests"
    />

    <div className="platform-search-actions">
      {searchIsUpdating && (
        <span
          className="platform-search-progress"
          role="status"
          aria-label="Updating search results"
        >
          <span
            className="spinner-border spinner-border-sm"
            aria-hidden="true"
          ></span>
        </span>
      )}

      {searchText && (
        <button
          type="button"
          className="platform-search-clear"
          onClick={() =>
            setSearchText("")
          }
          aria-label="Clear request search"
          title="Clear search"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      )}
    </div>
  </div>

          <div className="platform-search-meta">
            <span>
              Search by request reference, Shop,
              owner, email, phone, or business type.
            </span>

            {searchText && (
              <strong>
                {filteredRequests.length} result
                {filteredRequests.length === 1
                  ? ""
                  : "s"}
              </strong>
            )}
          </div>
        </div>

            <div
              className="platform-status-filters"
              role="group"
              aria-label="Filter onboarding requests by status"
            >
              {STATUS_FILTERS.map(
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
            <div
              className="alert alert-danger platform-request-alert"
              role="alert"
            >
              <div>
                <i className="bi bi-exclamation-triangle-fill"></i>
              </div>

              <div>
                <strong>
                  Request loading failed
                </strong>

                <p>{error}</p>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() =>
                    loadRequests()
                  }
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {loading && (
            <div className="platform-request-loading">
              <span
                className="spinner-border text-primary"
                aria-hidden="true"
              ></span>

              <strong>
                Loading onboarding requests
              </strong>

              <p>
                Fetching the latest registration
                data from InventoryFlow.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            filteredRequests.length ===
              0 && (
              <div className="platform-request-empty">
                <div>
                  <i className="bi bi-inbox"></i>
                </div>

                <h3>
                  No requests found
                </h3>

                <p>
                  {searchText ||
                  selectedStatus !== "ALL"
                    ? "No onboarding requests match the current search and status filters."
                    : "No Shop registration requests have been submitted yet."}
                </p>

                {(searchText ||
                  selectedStatus !==
                    "ALL") && (
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

          {!loading &&
            !error &&
            filteredRequests.length >
              0 && (
              <>
                <div className="platform-request-result-count">
                  Showing{" "}
                  <strong>
                    {
                      filteredRequests.length
                    }
                  </strong>{" "}
                  request
                  {filteredRequests.length ===
                  1
                    ? ""
                    : "s"}
                </div>

                <div className="platform-request-desktop-table">
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Request</th>
                          <th>Shop</th>
                          <th>OWNER</th>
                          <th>Business</th>
                          <th>Status</th>
                          <th>Submitted</th>
                          <th className="text-end">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredRequests.map(
                          (request) => (
                            <tr
                              key={
                                request.requestId
                              }
                            >
                              <td>
                                <div className="platform-request-reference">
                                  <strong>
                                    {
                                      request.requestReference
                                    }
                                  </strong>

                                  <span>
                                    ID #
                                    {
                                      request.requestId
                                    }
                                  </span>
                                </div>
                              </td>

                              <td>
                                <div className="platform-table-primary">
                                  <strong>
                                    {
                                      request.shopName
                                    }
                                  </strong>

                                  <span>
                                    {
                                      request.registrationSource
                                    }
                                  </span>
                                </div>
                              </td>

                              <td>
                                <div className="platform-table-primary">
                                  <strong>
                                    {
                                      request.ownerName
                                    }
                                  </strong>

                                  <span className="text-break">
                                    {
                                      request.ownerEmail
                                    }
                                  </span>
                                </div>
                              </td>

                              <td>
                                <div className="platform-table-primary">
                                  <strong>
                                    {
                                      request.businessType
                                    }
                                  </strong>

                                  <span>
                                    {
                                      request.phone
                                    }
                                  </span>
                                </div>
                              </td>

                              <td>
                                <span
                                  className={`platform-status-badge ${getStatusClass(
                                    request.status
                                  )}`}
                                >
                                  <i
                                    className={`bi ${getStatusIcon(
                                      request.status
                                    )}`}
                                  ></i>

                                  {
                                    request.status
                                  }
                                </span>
                              </td>

                              <td>
                                <span className="platform-date-text">
                                  {formatDateTime(
                                    request.createdAt
                                  )}
                                </span>
                              </td>

                              <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary platform-view-request-button"
                              onClick={() =>
                                openRequestDetails(
                                  request.requestId
                                  )
                                }
                              >
                                <i className="bi bi-eye me-1"></i>

                                View details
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
                  {filteredRequests.map(
                    (request) => (
                      <article
                        key={
                          request.requestId
                        }
                        className="platform-request-mobile-card"
                      >
                        <div className="platform-mobile-card-header">
                          <div>
                            <span>
                              {
                                request.requestReference
                              }
                            </span>

                            <h3>
                              {
                                request.shopName
                              }
                            </h3>
                          </div>

                          <span
                            className={`platform-status-badge ${getStatusClass(
                              request.status
                            )}`}
                          >
                            <i
                              className={`bi ${getStatusIcon(
                                request.status
                              )}`}
                            ></i>

                            {request.status}
                          </span>
                        </div>

                        <div className="platform-mobile-card-details">
                          <div>
                            <span>
                              OWNER
                            </span>

                            <strong>
                              {
                                request.ownerName
                              }
                            </strong>

                            <small>
                              {
                                request.ownerEmail
                              }
                            </small>
                          </div>

                          <div>
                            <span>
                              Business
                            </span>

                            <strong>
                              {
                                request.businessType
                              }
                            </strong>

                            <small>
                              {
                                request.phone
                              }
                            </small>
                          </div>

                          <div>
                            <span>
                              Submitted
                            </span>

                            <strong>
                              {formatDateTime(
                                request.createdAt
                              )}
                            </strong>
                          </div>
                        </div>

                         <button
                            type="button"
                            className="btn btn-outline-primary w-100 platform-view-request-button"
                            onClick={() =>
                              openRequestDetails(
                                request.requestId
                              )
                            }
                          >
                            <i className="bi bi-eye me-2"></i>

                            View request details
                          </button>
                      </article>
                    )
                  )}
                </div>
              </>
            )}
        </section>

            <PlatformRequestDetailsModal
              requestId={selectedRequestId}
              isOpen={requestDetailsOpen}
              onClose={closeRequestDetails}
              onRequestUpdated={handleRequestUpdated}
            />
          </>
        )}

        {activeWorkspace === "INVITATIONS" && (
          <PlatformInvitationWorkspace />
        )}
      </div>
    </section>
  );
}

export default PlatformOnboardingPage;