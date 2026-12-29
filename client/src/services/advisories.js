import { apiRequest } from "./api.js";

export async function getZones({ signal } = {}) {
  const result = await apiRequest("/api/zones", { signal });
  return result.zones;
}

export async function verifyStaffPasscode(staffPasscode) {
  await apiRequest("/api/zones/staff-access", {
    headers: { "x-staff-passcode": staffPasscode },
  });
}

export async function updateAdvisory(zoneId, advisory, accessToken, staffPasscode) {
  const result = await apiRequest(`/api/zones/${encodeURIComponent(zoneId)}/advisory`, {
    method: "PATCH",
    accessToken,
    headers: {
      "x-staff-passcode": staffPasscode
        || sessionStorage.getItem("agoscheck_staff_passcode")
        || "",
    },
    body: JSON.stringify({
      status: advisory.status,
      schedule_note: advisory.schedule_note,
    }),
  });
  return result.advisory;
}
