import axios from "axios";
import {
  getAuthorizationHeader,
  removeAuthData,
} from "../utils/authUtil";

const apiClient = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Only these authentication endpoints are public.
 *
 * /api/auth/register is intentionally not included because it requires
 * an authenticated ADMIN Bearer token.
 */
const PUBLIC_ENDPOINTS = new Set([
  "/api/auth/login",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
]);

const getRequestPath = (url) => {
  if (!url) {
    return "";
  }

  return url.split("?")[0];
};

const isPublicEndpoint = (url) => {
  return PUBLIC_ENDPOINTS.has(getRequestPath(url));
};

/**
 * Request interceptor
 *
 * Public endpoints:
 * No JWT is attached.
 *
 * Protected endpoints:
 * Authorization: Bearer <token>
 */
apiClient.interceptors.request.use(
  (config) => {
    if (isPublicEndpoint(config.url)) {
      return config;
    }

    const authorizationHeader = getAuthorizationHeader();

    if (authorizationHeader) {
      config.headers = config.headers || {};
      config.headers.Authorization = authorizationHeader;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 *
 * 401 from a protected endpoint:
 * Remove expired or invalid authentication data.
 *
 * 401 from login/reset-password:
 * Preserve the current storage because these are public requests and the
 * page must display the backend error.
 *
 * 403:
 * Preserve authentication because the user is logged in but lacks permission.
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const requestWasPublic = isPublicEndpoint(error.config?.url);

    if (status === 401 && !requestWasPublic) {
      removeAuthData();
    }

    return Promise.reject(error);
  }
);

export default apiClient;