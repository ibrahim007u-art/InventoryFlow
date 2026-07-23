import axios from "axios";

import {
  getAuthorizationHeader,
  removeAuthData,
  saveAccessToken,
  saveUser,
} from "../utils/authUtil";

const API_BASE_URL =
  "http://localhost:8080";

/*
 * Main client used by the application.
 *
 * withCredentials is required so the browser sends the
 * HttpOnly refreshToken cookie to the backend.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/*
 * Separate client for refresh requests.
 *
 * It has no response interceptor, preventing recursive
 * refresh calls when /api/auth/refresh itself returns 401.
 */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const PUBLIC_ENDPOINTS = new Set([
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",

  "/api/public/owner-onboarding/requests",
  "/api/public/owner-invitations/validate",
  "/api/public/owner-invitations/accept",
  
  "/api/public/team-invitations/validate",
  "/api/public/team-invitations/accept",
  "/api/public/team-invitations/decline",

]);

const getRequestPath = (url) => {
  if (!url) {
    return "";
  }

  try {
    const parsedUrl = new URL(
      url,
      API_BASE_URL
    );

    return parsedUrl.pathname;
  } catch {
    return String(url).split("?")[0];
  }
};

const isPublicEndpoint = (url) => {
  return PUBLIC_ENDPOINTS.has(
    getRequestPath(url)
  );
};

/*
 * Only one refresh request may run at a time.
 *
 * When several API requests fail with 401 together,
 * they all wait for this shared promise instead of
 * rotating the refresh token multiple times.
 */
let refreshPromise = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/api/auth/refresh")
      .then((response) => {
        const authData = response.data;

        const saved = saveAccessToken(
          authData?.accessToken,
          authData?.tokenType
        );

        if (!saved) {
          throw new Error(
            "Refresh succeeded without an access token"
          );
        }

        saveUser({
          id: authData?.id,
          name: authData?.name,
          email: authData?.email,
          role: authData?.role,
        });

        return authData.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

/*
 * Attach the current access JWT only to protected requests.
 */
apiClient.interceptors.request.use(
  (config) => {
    if (isPublicEndpoint(config.url)) {
      return config;
    }

    const authorizationHeader =
      getAuthorizationHeader();

    if (authorizationHeader) {
      config.headers =
        config.headers || {};

      config.headers.Authorization =
        authorizationHeader;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/*
 * Automatic access-token recovery.
 *
 * Flow:
 * 1. Protected request returns 401.
 * 2. Call POST /api/auth/refresh using HttpOnly cookie.
 * 3. Store the new access token.
 * 4. Retry the original request once.
 * 5. If refresh fails, clear local auth data.
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    const originalRequest =
      error.config;

    const status =
      error.response?.status;

    const requestPath =
      getRequestPath(
        originalRequest?.url
      );

    const requestWasPublic =
      isPublicEndpoint(requestPath);

    const alreadyRetried =
      Boolean(originalRequest?._retry);

    const shouldAttemptRefresh =
      status === 401 &&
      !requestWasPublic &&
      !alreadyRetried;

    if (!shouldAttemptRefresh) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken =
        await refreshAccessToken();

      originalRequest.headers =
        originalRequest.headers || {};

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      removeAuthData();

      return Promise.reject(
        refreshError
      );
    }
  }
);

export default apiClient;