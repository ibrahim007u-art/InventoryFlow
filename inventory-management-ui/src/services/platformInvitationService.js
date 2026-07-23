import apiClient from "./apiClient";

const SUPPORTED_INVITATION_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "EXPIRED",
  "CANCELLED",
  "DECLINED",
];

const normalizeStatus = (status) => {
  const normalizedStatus = String(status ?? "")
    .trim()
    .toUpperCase();

  return SUPPORTED_INVITATION_STATUSES.includes(
    normalizedStatus
  )
    ? normalizedStatus
    : "";
};

const platformInvitationService = {
  getInvitations(status = "") {
    const normalizedStatus =
      normalizeStatus(status);

    return apiClient.get(
      "/api/platform/owner-invitations",
      {
        params: normalizedStatus
          ? {
              status: normalizedStatus,
            }
          : undefined,
      }
    );
  },

  getInvitationById(invitationId) {
    return apiClient.get(
      `/api/platform/owner-invitations/${invitationId}`
    );
  },

  resendInvitation(invitationId) {
    return apiClient.post(
      `/api/platform/owner-invitations/${invitationId}/resend`
    );
  },

  cancelInvitation(invitationId) {
    return apiClient.post(
      `/api/platform/owner-invitations/${invitationId}/cancel`
    );
  },

  activateOwnerAndShop(invitationId) {
    return apiClient.post(
      `/api/platform/owner-invitations/${invitationId}/activate`
    );
  },
};

export default platformInvitationService;