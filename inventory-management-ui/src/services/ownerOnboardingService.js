import apiClient from "./apiClient";

const normalizeText = (value) => {
  return String(value ?? "").trim();
};

const normalizeEmail = (value) => {
  return normalizeText(value).toLowerCase();
};

const ownerOnboardingService = {
  submitRegistration(data) {
    return apiClient.post(
      "/api/public/owner-onboarding/requests",
      {
        shopName: normalizeText(data.shopName),
        ownerName: normalizeText(data.ownerName),
        ownerEmail: normalizeEmail(data.ownerEmail),
        phone: normalizeText(data.phone),
        businessType: normalizeText(data.businessType),
        address: normalizeText(data.address),

        /*
         * Preserve null when no optional message is supplied.
         */
        message:
          normalizeText(data.message) || null,

        registrationSource: "WEBSITE",
      }
    );
  },

  validateOwnerInvitation(token) {
    return apiClient.get(
      "/api/public/owner-invitations/validate",
      {
        params: {
          token: normalizeText(token),
        },
      }
    );
  },

  acceptOwnerInvitation(data) {
    return apiClient.post(
      "/api/public/owner-invitations/accept",
      {
        token: normalizeText(data.token),
        newPassword: data.newPassword,
        confirmNewPassword:
          data.confirmNewPassword,
      }
    );
  },
};

export default ownerOnboardingService;