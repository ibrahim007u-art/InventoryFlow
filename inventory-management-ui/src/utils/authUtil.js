/*
 * InventoryFlow authentication storage keys.
 *
 * The access JWT and current user are stored locally.
 * The refresh token is never stored in JavaScript.
 * It remains inside the backend-issued HttpOnly cookie.
 */
const TOKEN_KEY = "inventoryflow_token";
const TOKEN_TYPE_KEY =
  "inventoryflow_token_type";
const USER_KEY = "inventoryflow_user";

/*
 * Supported InventoryFlow roles.
 */
export const INVENTORYFLOW_ROLES =
  Object.freeze({
    PLATFORM_ADMIN:
      "PLATFORM_ADMIN",

    OWNER:
      "OWNER",

    ADMIN:
      "ADMIN",

    STAFF:
      "STAFF",
  });

/*
 * Roles allowed to use normal
 * inventory-management pages.
 *
 * OWNER is intentionally excluded because
 * the current inventory APIs allow only
 * ADMIN and STAFF.
 */
export const INVENTORY_ACCESS_ROLES =
  Object.freeze([
    INVENTORYFLOW_ROLES.ADMIN,
    INVENTORYFLOW_ROLES.STAFF,
  ]);

/*
 * Roles allowed to use
 * platform-management pages.
 */
export const PLATFORM_ACCESS_ROLES =
  Object.freeze([
    INVENTORYFLOW_ROLES
      .PLATFORM_ADMIN,
  ]);

/*
 * Roles allowed to authenticate through
 * the main InventoryFlow login page.
 */
export const LOGIN_ALLOWED_ROLES =
  Object.freeze([
    INVENTORYFLOW_ROLES
      .PLATFORM_ADMIN,

    INVENTORYFLOW_ROLES.OWNER,
    INVENTORYFLOW_ROLES.ADMIN,
    INVENTORYFLOW_ROLES.STAFF,
  ]);

const normalizeText = (value) => {
  return String(value ?? "").trim();
};

const normalizeEmail = (email) => {
  return normalizeText(email)
    .toLowerCase();
};

export const normalizeRole = (
  role
) => {
  return normalizeText(role)
    .toUpperCase();
};

const normalizeTokenType = (
  tokenType
) => {
  const normalizedType =
    normalizeText(tokenType);

  return normalizedType || "Bearer";
};

/*
 * Remove only JavaScript-accessible
 * authentication data.
 *
 * This does not remove the HttpOnly
 * refresh-token cookie.
 */
export const removeAuthData = () => {
  localStorage.removeItem(
    TOKEN_KEY
  );

  localStorage.removeItem(
    TOKEN_TYPE_KEY
  );

  localStorage.removeItem(
    USER_KEY
  );
};

export const getToken = () => {
  const token =
    localStorage.getItem(
      TOKEN_KEY
    );

  if (
    !token ||
    token.trim() === ""
  ) {
    return null;
  }

  return token;
};

export const getTokenType = () => {
  const tokenType =
    localStorage.getItem(
      TOKEN_TYPE_KEY
    );

  return normalizeTokenType(
    tokenType
  );
};

export const getAuthorizationHeader =
  () => {
    const token = getToken();

    if (!token) {
      return null;
    }

    return `${getTokenType()} ${token}`;
  };

export const getUser = () => {
  const userData =
    localStorage.getItem(
      USER_KEY
    );

  if (!userData) {
    return null;
  }

  try {
    const parsedUser =
      JSON.parse(userData);

    if (
      !parsedUser ||
      typeof parsedUser !==
        "object"
    ) {
      removeAuthData();

      return null;
    }

    return {
      id:
        parsedUser.id ?? null,

      name:
        normalizeText(
          parsedUser.name
        ),

      email:
        normalizeEmail(
          parsedUser.email
        ),

      role:
        normalizeRole(
          parsedUser.role
        ),
    };
  } catch {
    removeAuthData();

    return null;
  }
};

/*
 * Save the backend login response.
 *
 * Expected response:
 *
 * {
 *   accessToken,
 *   tokenType,
 *   accessTokenExpiresIn,
 *   id,
 *   name,
 *   email,
 *   role
 * }
 */
export const saveAuthData = (
  authData
) => {
  const accessToken =
    normalizeText(
      authData?.accessToken
    );

  if (!accessToken) {
    return false;
  }

  const tokenType =
    normalizeTokenType(
      authData?.tokenType
    );

  const user = {
    id:
      authData?.id ?? null,

    name:
      normalizeText(
        authData?.name
      ),

    email:
      normalizeEmail(
        authData?.email
      ),

    role:
      normalizeRole(
        authData?.role
      ),
  };

  localStorage.setItem(
    TOKEN_KEY,
    accessToken
  );

  localStorage.setItem(
    TOKEN_TYPE_KEY,
    tokenType
  );

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(user)
  );

  return true;
};

/*
 * Save only a newly issued access token.
 *
 * Used by the Axios refresh interceptor.
 */
export const saveAccessToken = (
  accessToken,
  tokenType = "Bearer"
) => {
  const normalizedToken =
    normalizeText(accessToken);

  if (!normalizedToken) {
    return false;
  }

  localStorage.setItem(
    TOKEN_KEY,
    normalizedToken
  );

  localStorage.setItem(
    TOKEN_TYPE_KEY,
    normalizeTokenType(
      tokenType
    )
  );

  return true;
};

/*
 * Update locally stored user details.
 *
 * Existing values are preserved when the
 * backend response omits one of the fields.
 */
export const saveUser = (
  user
) => {
  if (
    !user ||
    typeof user !== "object"
  ) {
    return false;
  }

  const existingUser =
    getUser();

  const normalizedUser = {
    id:
      user.id ??
      existingUser?.id ??
      null,

    name:
      normalizeText(
        user.name
      ) ||
      existingUser?.name ||
      "",

    email:
      normalizeEmail(
        user.email
      ) ||
      existingUser?.email ||
      "",

    role:
      normalizeRole(
        user.role
      ) ||
      existingUser?.role ||
      "",
  };

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(
      normalizedUser
    )
  );

  return true;
};

export const getUserRole = () => {
  const user = getUser();

  return (
    normalizeRole(
      user?.role
    ) || null
  );
};

export const isAuthenticated =
  () => {
    return Boolean(
      getToken()
    );
  };

/*
 * Generic role check.
 *
 * Examples:
 *
 * hasRole("OWNER")
 * hasRole("ADMIN")
 */
export const hasRole = (
  role
) => {
  const normalizedExpectedRole =
    normalizeRole(role);

  if (!normalizedExpectedRole) {
    return false;
  }

  return (
    getUserRole() ===
    normalizedExpectedRole
  );
};

/*
 * Generic multiple-role check.
 *
 * Example:
 *
 * hasAnyRole(["ADMIN", "STAFF"])
 */
export const hasAnyRole = (
  allowedRoles = []
) => {
  if (
    !Array.isArray(
      allowedRoles
    )
  ) {
    return false;
  }

  const currentRole =
    getUserRole();

  if (!currentRole) {
    return false;
  }

  return allowedRoles
    .map(normalizeRole)
    .filter(Boolean)
    .includes(currentRole);
};

export const isPlatformAdmin =
  () => {
    return hasRole(
      INVENTORYFLOW_ROLES
        .PLATFORM_ADMIN
    );
  };

export const isOwner = () => {
  return hasRole(
    INVENTORYFLOW_ROLES.OWNER
  );
};

export const isAdmin = () => {
  return hasRole(
    INVENTORYFLOW_ROLES.ADMIN
  );
};

export const isStaff = () => {
  return hasRole(
    INVENTORYFLOW_ROLES.STAFF
  );
};

export const hasAllowedInventoryRole =
  () => {
    return hasAnyRole(
      INVENTORY_ACCESS_ROLES
    );
  };

export const hasPlatformAccessRole =
  () => {
    return hasAnyRole(
      PLATFORM_ACCESS_ROLES
    );
  };

export const hasAllowedLoginRole =
  () => {
    return hasAnyRole(
      LOGIN_ALLOWED_ROLES
    );
  };

/*
 * Resolve the correct landing page for
 * each authenticated role.
 */
export const getRoleHomePath = (
  role = getUserRole()
) => {
  const normalizedRole =
    normalizeRole(role);

  switch (normalizedRole) {
    case INVENTORYFLOW_ROLES
      .PLATFORM_ADMIN:
      return "/platform/onboarding";

    case INVENTORYFLOW_ROLES
      .OWNER:
      return "/owner";

    case INVENTORYFLOW_ROLES
      .ADMIN:

    case INVENTORYFLOW_ROLES
      .STAFF:
      return "/dashboard";

    default:
      return "/login";
  }
};

/*
 * Route prefixes that each role may safely
 * return to after successful login.
 */
const ROLE_ALLOWED_PATH_PREFIXES =
  Object.freeze({
    [INVENTORYFLOW_ROLES
      .PLATFORM_ADMIN]: [
      "/platform",
    ],

    [INVENTORYFLOW_ROLES
      .OWNER]: [
      "/owner",
    ],

    [INVENTORYFLOW_ROLES
      .ADMIN]: [
      "/dashboard",
      "/sales",
      "/products",
      "/inventory",
      "/categories",
      "/suppliers",
      "/stock-movements",
      "/reports",
      "/invoices",
      "/access-denied",
    ],

    [INVENTORYFLOW_ROLES
      .STAFF]: [
      "/dashboard",
      "/sales",
      "/products",
      "/inventory",
      "/categories",
      "/suppliers",
      "/stock-movements",
      "/reports",
      "/invoices",
      "/access-denied",
    ],
  });

const normalizeRequestedPath = (
  requestedPath
) => {
  if (
    typeof requestedPath !==
      "string" ||
    requestedPath.trim() === ""
  ) {
    return "";
  }

  const normalizedPath =
    requestedPath.trim();

  /*
   * Allow only internal application paths.
   *
   * Reject:
   * https://example.com
   * //example.com
   * other malformed values
   */
  if (
    !normalizedPath
      .startsWith("/") ||
    normalizedPath
      .startsWith("//") ||
    normalizedPath
      .includes("://")
  ) {
    return "";
  }

  return normalizedPath;
};

export const isPathAllowedForRole =
  (
    role,
    requestedPath
  ) => {
    const normalizedRole =
      normalizeRole(role);

    const normalizedPath =
      normalizeRequestedPath(
        requestedPath
      );

    if (
      !normalizedRole ||
      !normalizedPath
    ) {
      return false;
    }

    const allowedPrefixes =
      ROLE_ALLOWED_PATH_PREFIXES[
        normalizedRole
      ] ?? [];

    return allowedPrefixes.some(
      (allowedPrefix) =>
        normalizedPath ===
          allowedPrefix ||
        normalizedPath.startsWith(
          `${allowedPrefix}/`
        ) ||
        normalizedPath.startsWith(
          `${allowedPrefix}?`
        )
    );
  };

/*
 * Return to the requested page only when
 * that page is valid for the authenticated
 * role.
 *
 * Otherwise, return the role's normal home
 * page.
 */
export const getSafePostLoginPath =
  (
    role,
    requestedPath
  ) => {
    if (
      isPathAllowedForRole(
        role,
        requestedPath
      )
    ) {
      return requestedPath;
    }

    return getRoleHomePath(role);
  };