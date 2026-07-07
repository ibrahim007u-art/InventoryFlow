// Import the shared Axios client that automatically attaches the JWT.
import apiClient from "./apiClient";

// Normalize email values before sending them to the backend.
const normalizeEmail = (email) =>
  String(email ?? "").trim().toLowerCase();

const authService = {
  // Send login credentials to the public login endpoint.
  login(credentialsOrEmail, password) {
    const credentials =
      typeof credentialsOrEmail === "object"
        ? credentialsOrEmail
        : {
            email: credentialsOrEmail,
            password,
          };

    return apiClient.post("/api/auth/login", {
      email: normalizeEmail(credentials.email),
      password: credentials.password,
    });
  },

  // Request password-reset instructions for a registered email.
  forgotPassword(data) {
    return apiClient.post("/api/auth/forgot-password", {
      email: normalizeEmail(data.email),
    });
  },

  // Submit the email token and the new password.
  resetPassword(data) {
    return apiClient.post("/api/auth/reset-password", {
      token: String(data.token ?? "").trim(),
      newPassword: data.newPassword,
      confirmNewPassword: data.confirmNewPassword,
    });
  },

  // Register a new user using the authenticated ADMIN JWT.
  registerUser(data) {
    return apiClient.post("/api/auth/register", {
      name: String(data.name ?? "").trim(),
      email: normalizeEmail(data.email),
      password: data.password,
      role: String(data.role ?? "").trim().toUpperCase(),
    });
  },

  // Load the trusted authenticated-user information.
  getCurrentUser() {
    return apiClient.get("/api/users/me");
  },
};

export default authService;