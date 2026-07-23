import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  getRoleHomePath,
  getUserRole,
  hasAnyRole,
  isAuthenticated,
  normalizeRole,
  removeAuthData,
} from "../utils/authUtil";

/*
 * Protects authenticated frontend routes.
 *
 * Without role restriction:
 *
 * <Route element={<ProtectedRoute />}>
 *   ...
 * </Route>
 *
 * With role restriction:
 *
 * <Route
 *   element={
 *     <ProtectedRoute
 *       allowedRoles={["ADMIN", "STAFF"]}
 *     />
 *   }
 * >
 *   ...
 * </Route>
 */
function ProtectedRoute({
  allowedRoles = [],
}) {
  const location = useLocation();

  /*
   * No access token:
   * redirect to login.
   */
  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
        }}
      />
    );
  }

  const currentRole =
    getUserRole();

  /*
   * Token exists, but locally stored role information
   * is missing or malformed.
   */
  if (!currentRole) {
    removeAuthData();

    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
        }}
      />
    );
  }

  const normalizedAllowedRoles =
    Array.isArray(allowedRoles)
      ? allowedRoles
          .map(normalizeRole)
          .filter(Boolean)
      : [];

  /*
   * No allowedRoles supplied:
   * any authenticated InventoryFlow role may access.
   */
  if (normalizedAllowedRoles.length === 0) {
    return <Outlet />;
  }

  /*
   * Authenticated user has the wrong role.
   *
   * Redirect to that role's correct home page.
   */
  if (!hasAnyRole(normalizedAllowedRoles)) {
    return (
      <Navigate
        to={getRoleHomePath(currentRole)}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;