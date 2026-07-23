import apiClient from "./apiClient";

const normalizeStatus = (status) => {
  const normalizedStatus = String(
    status ?? ""
  )
    .trim()
    .toUpperCase();

  const supportedStatuses = [
    "PENDING",
    "APPROVED",
    "REJECTED",
  ];

  return supportedStatuses.includes(
    normalizedStatus
  )
    ? normalizedStatus
    : "";
};

const platformOnboardingService = {
  getRequests(status = "") {
    const normalizedStatus =
      normalizeStatus(status);

    return apiClient.get(
      "/api/platform/owner-onboarding/requests",
      {
        params: normalizedStatus
          ? {
              status: normalizedStatus,
            }
          : undefined,
      }
    );
  },

  getRequestById(requestId) {
    return apiClient.get(
      `/api/platform/owner-onboarding/requests/${requestId}`
    );
  },

  approveRequest(requestId) {
    return apiClient.post(
      `/api/platform/owner-onboarding/requests/${requestId}/approve`
    );
  },

  rejectRequest(
    requestId,
    rejectionReason
  ) {
    return apiClient.post(
      `/api/platform/owner-onboarding/requests/${requestId}/reject`,
      {
        rejectionReason: String(
          rejectionReason ?? ""
        ).trim(),
      }
    );
  },
};

export default platformOnboardingService;