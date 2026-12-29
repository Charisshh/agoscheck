import { apiRequest } from "./api.js";

export async function getReports(filters = {}, { signal, limit = 25, offset = 0 } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (filters.zoneId) params.set("zoneId", filters.zoneId);
  if (filters.issueType) params.set("issueType", filters.issueType);
  if (filters.q?.trim()) params.set("q", filters.q.trim());

  const result = await apiRequest(`/api/reports?${params.toString()}`, { signal });
  return result.reports;
}

export async function createReport(report) {
  const result = await apiRequest("/api/reports", {
    method: "POST",
    body: JSON.stringify({
      zone_id: Number(report.zoneId),
      landmark: report.landmark,
      issue_type: report.issueType,
      description: report.description,
    }),
  });
  return result.report;
}

export async function updateReportStatus(reportId, status, accessToken) {
  const result = await apiRequest(`/api/reports/${encodeURIComponent(reportId)}/status`, {
    method: "PATCH",
    accessToken,
    body: JSON.stringify({ status }),
  });
  return result.report;
}

export async function getStaffReports(filters = {}, accessToken, { signal, limit = 50, offset = 0 } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (filters.zoneId) params.set("zoneId", filters.zoneId);
  if (filters.issueType) params.set("issueType", filters.issueType);
  if (filters.status) params.set("status", filters.status);
  if (filters.q?.trim()) params.set("q", filters.q.trim());

  const result = await apiRequest(`/api/reports/staff?${params.toString()}`, {
    signal,
    accessToken,
  });
  return result.reports;
}
