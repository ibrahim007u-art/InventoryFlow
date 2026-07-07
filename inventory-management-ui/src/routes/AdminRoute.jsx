// Import React Router components for nested route protection.
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

// Import authentication and role helpers.
import {
  isAdmin,
  isAuthenticated,
} from "../utils/authUtil";

function AdminRoute() {
  // Read the current route so login can remember the requested page.
  const location = useLocation();

  // Send unauthenticated users to the login page.
  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Send authenticated non-ADMIN users to the access-denied page.
  if (!isAdmin()) {
    return (
      <Navigate
        to="/access-denied"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Render the protected child route for ADMIN users.
  return <Outlet />;
}

export default AdminRoute;