import { Link } from "react-router-dom";

import { getUser } from "../../utils/authUtil";

import "../../styles/role-workspace.css";

function OwnerHomePage() {
  const user = getUser();

  return (
    <section className="role-workspace-page">
      <div className="role-workspace-container">
        {/* Responsive owner hero */}
        <div className="role-workspace-hero role-workspace-hero-owner">
          <div className="role-workspace-hero-content">
            <div className="role-workspace-eyebrow">
              <span className="role-workspace-eyebrow-icon">
                <i className="bi bi-person-badge-fill"></i>
              </span>

              <span>Shop Owner Workspace</span>
            </div>

            <h1>
              Welcome
              {user?.name ? `, ${user.name}` : ""}
            </h1>

            <p>
              Your InventoryFlow OWNER account is active. This
              workspace will become the control center for Shop
              users, invitations, account access, and business
              administration.
            </p>
          </div>

          <div
            className="role-workspace-hero-illustration"
            aria-hidden="true"
          >
            <div className="role-workspace-hero-icon">
              <i className="bi bi-shop-window"></i>
            </div>
          </div>
        </div>

        <div
          className="alert alert-success role-workspace-alert"
          role="status"
        >
          <div className="role-workspace-alert-icon">
            <i className="bi bi-check-circle-fill"></i>
          </div>

          <div>
            <strong>Your OWNER account is active.</strong>

            <p className="mb-0">
              Inventory business pages remain limited to ADMIN and
              STAFF until the final OWNER permission model and tenant
              isolation are completed.
            </p>
          </div>
        </div>

        {/* Responsive summary cards */}
        <div className="row g-3 g-lg-4">
          <div className="col-12 col-sm-6 col-xl-3">
            <article className="role-workspace-stat-card h-100">
              <div className="role-workspace-stat-icon">
                <i className="bi bi-person-gear"></i>
              </div>

              <div>
                <span>Role</span>
                <strong>{user?.role || "OWNER"}</strong>
              </div>
            </article>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <article className="role-workspace-stat-card h-100">
              <div className="role-workspace-stat-icon">
                <i className="bi bi-shield-check"></i>
              </div>

              <div>
                <span>Account access</span>
                <strong>Active</strong>
              </div>
            </article>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <article className="role-workspace-stat-card h-100">
              <div className="role-workspace-stat-icon">
                <i className="bi bi-people"></i>
              </div>

              <div>
                <span>User management</span>
                <strong>Module 34</strong>
              </div>
            </article>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <article className="role-workspace-stat-card h-100">
              <div className="role-workspace-stat-icon">
                <i className="bi bi-diagram-3"></i>
              </div>

              <div>
                <span>Tenant isolation</span>
                <strong>Module 36</strong>
              </div>
            </article>
          </div>
        </div>

        {/* Owner responsibility cards */}
        <div className="row g-3 g-lg-4 mt-1">
          <div className="col-12 col-lg-6">
            <article className="role-workspace-card h-100">
              <div className="role-workspace-card-icon">
                <i className="bi bi-person-plus-fill"></i>
              </div>

              <div className="role-workspace-card-body">
                <span className="role-workspace-card-label">
                  Module 34
                </span>

                <h2>Invite Shop users</h2>

                <p>
                  Invite ADMIN and STAFF users, resend or cancel
                  invitations, and monitor invitation status.
                </p>
              </div>

              <div className="role-workspace-card-footer">
                <span className="badge text-bg-warning">
                  Planned
                </span>
              </div>
            </article>
          </div>

          <div className="col-12 col-lg-6">
            <article className="role-workspace-card h-100">
              <div className="role-workspace-card-icon">
                <i className="bi bi-person-lock"></i>
              </div>

              <div className="role-workspace-card-body">
                <span className="role-workspace-card-label">
                  User lifecycle
                </span>

                <h2>Manage access</h2>

                <p>
                  View Shop users, deactivate accounts, reactivate
                  users, and revoke existing authentication sessions.
                </p>
              </div>

              <div className="role-workspace-card-footer">
                <span className="badge text-bg-warning">
                  Planned
                </span>
              </div>
            </article>
          </div>
        </div>

        {/* Account details */}
        <div className="role-workspace-panel mt-4">
          <div className="role-workspace-panel-heading">
            <div>
              <span className="role-workspace-card-label">
                Current account
              </span>

              <h2>OWNER profile</h2>
            </div>

            <span className="badge text-bg-warning">
              OWNER
            </span>
          </div>

          <dl className="role-workspace-details">
            <div>
              <dt>Name</dt>
              <dd>{user?.name || "Not available"}</dd>
            </div>

            <div>
              <dt>Email</dt>
              <dd className="text-break">
                {user?.email || "Not available"}
              </dd>
            </div>

            <div>
              <dt>Role</dt>
              <dd>{user?.role || "OWNER"}</dd>
            </div>

            <div>
              <dt>Authentication</dt>
              <dd>JWT and refresh session enabled</dd>
            </div>
          </dl>
        </div>

        <div className="role-workspace-actions">
          <Link
            to="/owner"
            className="btn btn-primary"
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh workspace
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OwnerHomePage;