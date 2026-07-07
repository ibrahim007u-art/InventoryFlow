/*
 * InventoryFlow authentication storage keys.
 *
 * These keys must remain unchanged because the existing frontend
 * already uses them for JWT authentication.
 */
const TOKEN_KEY = "inventoryflow_token";
const TOKEN_TYPE_KEY = "inventoryflow_token_type";
const USER_KEY = "inventoryflow_user";

/*
 * Convert a value into a clean string.
 */
const normalizeText = (value) => {
  return String(value ?? "").trim();
};

/*
 * Normalize emails before storing them.
 */
const normalizeEmail = (email) => {
  return normalizeText(email).toLowerCase();
};

/*
 * Normalize backend roles.
 *
 * Example:
 * "admin" → "ADMIN"
 * " staff " → "STAFF"
 */
const normalizeRole = (role) => {
  return normalizeText(role).toUpperCase();
};

/*
 * Normalize the token type.
 *
 * The backend normally returns "Bearer".
 */
const normalizeTokenType = (tokenType) => {
  const normalizedType = normalizeText(tokenType);

  return normalizedType || "Bearer";
};

/*
 * Remove JWT, token type and current-user information.
 *
 * The remembered login email is intentionally not removed here.
 */
export const removeAuthData = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_TYPE_KEY);
  localStorage.removeItem(USER_KEY);
};

/*
 * Read the stored JWT.
 */
export const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token || token.trim() === "") {
    return null;
  }

  return token;
};

/*
 * Read the stored token type.
 */
export const getTokenType = () => {
  const tokenType = localStorage.getItem(TOKEN_TYPE_KEY);

  return normalizeTokenType(tokenType);
};

/*
 * Create the Authorization header value.
 *
 * Result:
 * Bearer eyJhbGciOiJIUzI1Ni...
 */
export const getAuthorizationHeader = () => {
  const token = getToken();

  if (!token) {
    return null;
  }

  return `${getTokenType()} ${token}`;
};

/*
 * Read and parse the current logged-in user.
 */
export const getUser = () => {
  const userData = localStorage.getItem(USER_KEY);

  if (!userData) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(userData);

    if (!parsedUser || typeof parsedUser !== "object") {
      removeAuthData();
      return null;
    }

    return {
      id: parsedUser.id ?? null,
      name: normalizeText(parsedUser.name),
      email: normalizeEmail(parsedUser.email),
      role: normalizeRole(parsedUser.role),
    };
  } catch {
    /*
     * Remove corrupted authentication data.
     */
    removeAuthData();
    return null;
  }
};

/*
 * Save login response data.
 *
 * Expected backend response:
 * {
 *   token,
 *   type,
 *   id,
 *   name,
 *   email,
 *   role
 * }
 */
export const saveAuthData = (authData) => {
  const token = normalizeText(authData?.token);

  /*
   * Do not store incomplete authentication responses.
   */
  if (!token) {
    return false;
  }

  const tokenType = normalizeTokenType(authData?.type);

  const user = {
    id: authData?.id ?? null,
    name: normalizeText(authData?.name),
    email: normalizeEmail(authData?.email),
    role: normalizeRole(authData?.role),
  };

  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_TYPE_KEY, tokenType);
  localStorage.setItem(USER_KEY, JSON.stringify(user));

  return true;
};

/*
 * Update only current-user information.
 *
 * This is useful after calling:
 * GET /api/users/me
 *
 * Existing values are preserved when the backend response does not
 * contain every user property.
 */
export const saveUser = (user) => {
  if (!user || typeof user !== "object") {
    return false;
  }

  const existingUser = getUser();

  const normalizedUser = {
    id: user.id ?? existingUser?.id ?? null,

    name:
      normalizeText(user.name) ||
      existingUser?.name ||
      "",

    email:
      normalizeEmail(user.email) ||
      existingUser?.email ||
      "",

    role:
      normalizeRole(user.role) ||
      existingUser?.role ||
      "",
  };

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(normalizedUser)
  );

  return true;
};

/*
 * Return the current stored role.
 */
export const getUserRole = () => {
  const user = getUser();

  return normalizeRole(user?.role) || null;
};

/*
 * Basic frontend authentication check.
 *
 * This checks only whether a JWT exists.
 * LoginPage or ProtectedRoute can verify the token with the backend.
 */
export const isAuthenticated = () => {
  return Boolean(getToken());
};

/*
 * Check whether the current user is ADMIN.
 */
export const isAdmin = () => {
  return getUserRole() === "ADMIN";
};

/*
 * Check whether the current user is STAFF.
 */
export const isStaff = () => {
  return getUserRole() === "STAFF";
};

/*
 * Check whether the current role is supported by InventoryFlow.
 */
export const hasAllowedInventoryRole = () => {
  const role = getUserRole();

  return role === "ADMIN" || role === "STAFF";
};