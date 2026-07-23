import apiClient from "./apiClient";

const normalizeToken = (value) => {
  return String(value ?? "").trim();
};

const teamInvitationService = {
  validateInvitation(token) {
    return apiClient.get(
      "/api/public/team-invitations/validate",
      {
        params: {
          token: normalizeToken(token),
        },
      }
    );
  },

  acceptInvitation(data) {
    return apiClient.post(
      "/api/public/team-invitations/accept",
      {
        token: normalizeToken(data.token),
        newPassword: data.newPassword,
        confirmNewPassword:
          data.confirmNewPassword,
      }
    );
  },

  declineInvitation(token) {
    return apiClient.post(
      "/api/public/team-invitations/decline",
      {
        token: normalizeToken(token),
      }
    );
  },
};

export default teamInvitationService;