// Import Link for returning to the dashboard.
import { Link } from "react-router-dom";

// Import the current authenticated-user helper.
import { getUser } from "../../utils/authUtil";

function AccessDeniedPage() {
  // Read the current authenticated user from local storage.
  const user = getUser();

  return (
    <div className="container-fluid px-0">
      {/* Display a professional permission-denied card. */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4 p-md-5 text-center">
          {/* Display the permission-denied icon. */}
          <div className="access-denied-icon mx-auto mb-4">
            <i className="bi bi-shield-x"></i>
          </div>

          {/* Display the page heading. */}
          <h2 className="fw-bold mb-2">
            Access Denied
          </h2>

          {/* Explain why this page cannot be opened. */}
          <p className="text-muted mb-4">
            This page requires ADMIN permission.
          </p>

          {/* Display the currently authenticated account. */}
          <div className="access-denied-user mx-auto mb-4">
            <small className="text-muted d-block">
              Current user
            </small>

            <strong className="d-block">
              {user?.name || user?.email || "Authenticated user"}
            </strong>

            <span className="badge text-bg-success mt-2">
              {user?.role || "UNKNOWN"}
            </span>
          </div>

          {/* Return the user to an allowed page. */}
          <Link
            to="/dashboard"
            className="btn btn-primary"
          >
            <i className="bi bi-speedometer2 me-2"></i>
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AccessDeniedPage;