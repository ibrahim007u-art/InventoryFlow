import apiClient from "./apiClient";

const normalizeEmail = (email) =>
  String(email ?? "")
    .trim()
    .toLowerCase();

const authService = {
  login(credentialsOrEmail, password) {
    const credentials =
      typeof credentialsOrEmail === "object"
        ? credentialsOrEmail
        : {
            email: credentialsOrEmail,
            password,
          };

    return apiClient.post(
      "/api/auth/login",
      {
        email: normalizeEmail(
          credentials.email
        ),
        password:
          credentials.password,
      }
    );
  },

  /*
   * Normally called automatically by apiClient.
   * This method remains available for explicit testing.
   */
  refreshSession() {
    return apiClient.post(
      "/api/auth/refresh"
    );
  },

  /*
   * Revokes only the current refresh session.
   */
  logout() {
    return apiClient.post(
      "/api/auth/logout"
    );
  },

  /*
   * Revokes every session belonging to the current user
   * and invalidates all existing access tokens.
   */
  logoutAll() {
    return apiClient.post(
      "/api/auth/logout-all"
    );
  },

  forgotPassword(data) {
    return apiClient.post(
      "/api/auth/forgot-password",
      {
        email: normalizeEmail(
          data.email
        ),
      }
    );
  },

  resetPassword(data) {
    return apiClient.post(
      "/api/auth/reset-password",
      {
        token: String(
          data.token ?? ""
        ).trim(),

        newPassword:
          data.newPassword,

        confirmNewPassword:
          data.confirmNewPassword,
      }
    );
  },

  getCurrentUser() {
    return apiClient.get(
      "/api/users/me"
    );
  },
};

export default authService;