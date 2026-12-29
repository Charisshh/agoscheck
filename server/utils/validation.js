const STATUSES = ["Normal", "Low Pressure", "Interrupted"];
const ISSUE_TYPES = [
  "Water Interruption",
  "Low Pressure",
  "Pipe Leak",
  "Blocked Drain",
  "Flooding",
  "Other",
];
const URGENCIES = ["Low", "Medium", "Emergency"];
const REPORT_STATUSES = ["Pending", "Verified", "Rejected", "Resolved"];

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.status = 400;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
    this.status = 404;
  }
}

function sanitizeText(value, field, maxLength, allowEmpty = false) {
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be a string.`);
  }

  const sanitized = value
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!sanitized && !allowEmpty) {
    throw new ValidationError(`${field} is required.`);
  }
  if (sanitized.length > maxLength) {
    throw new ValidationError(`${field} must be ${maxLength} characters or fewer.`);
  }

  return sanitized;
}

function parsePositiveInteger(value, field) {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new ValidationError(`${field} must be a positive integer.`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new ValidationError(`${field} must be a positive integer.`);
  }
  return parsed;
}

function requireObject(value, field) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError(`${field} must be an object.`);
  }
  return value;
}

function validateAdvisoryParams(params, body) {
  requireObject(body, "Request body");
  const status = body.status;
  if (!STATUSES.includes(status)) {
    throw new ValidationError(`status must be one of: ${STATUSES.join(", ")}.`);
  }

  return {
    zoneId: parsePositiveInteger(params.zoneId, "zoneId"),
    status,
    scheduleNote: sanitizeText(body.schedule_note, "schedule_note", 500, true),
  };
}

function validateNewReport(body) {
  requireObject(body, "Request body");

  if (!ISSUE_TYPES.includes(body.issue_type)) {
    throw new ValidationError(`issue_type must be one of: ${ISSUE_TYPES.join(", ")}.`);
  }

  return {
    zoneId: parsePositiveInteger(body.zone_id, "zone_id"),
    landmark: sanitizeText(body.landmark, "landmark", 120),
    issueType: body.issue_type,
    description: sanitizeText(body.description, "description", 2000),
  };
}

function validateReportFilters(query) {
  const filters = {};
  const zoneId = query.zoneId ?? query.zone_id;
  const issueType = query.issueType ?? query.issue_type;
  const search = query.q ?? query.search;

  if (zoneId !== undefined) {
    if (typeof zoneId !== "string") {
      throw new ValidationError("zoneId must be a single positive integer.");
    }
    filters.zoneId = parsePositiveInteger(zoneId, "zoneId");
  }

  if (issueType !== undefined) {
    if (typeof issueType !== "string" || !ISSUE_TYPES.includes(issueType)) {
      throw new ValidationError(`issueType must be one of: ${ISSUE_TYPES.join(", ")}.`);
    }
    filters.issueType = issueType;
  }

  if (query.status !== undefined) {
    if (typeof query.status !== "string" || !REPORT_STATUSES.includes(query.status)) {
      throw new ValidationError(`status must be one of: ${REPORT_STATUSES.join(", ")}.`);
    }
    filters.status = query.status;
  }


  if (search !== undefined) {
    if (typeof search !== "string") {
      throw new ValidationError("q/search must be a single search string.");
    }
    filters.q = sanitizeText(search, "q/search", 100);
  }

  filters.limit = query.limit === undefined ? 25 : Number(query.limit);
  filters.offset = query.offset === undefined ? 0 : Number(query.offset);
  if (!Number.isInteger(filters.limit) || filters.limit < 1 || filters.limit > 100) {
    throw new ValidationError("limit must be an integer between 1 and 100.");
  }
  if (!Number.isInteger(filters.offset) || filters.offset < 0 || filters.offset > 10000) {
    throw new ValidationError("offset must be an integer between 0 and 10000.");
  }

  return filters;
}

function validateReportStatusParams(params, body) {
  requireObject(body, "Request body");
  if (!REPORT_STATUSES.includes(body.status)) {
    throw new ValidationError(`status must be one of: ${REPORT_STATUSES.join(", ")}.`);
  }
  return {
    reportId: parsePositiveInteger(params.reportId, "reportId"),
    status: body.status,
  };
}

module.exports = {
  ISSUE_TYPES,
  STATUSES,
  NotFoundError,
  URGENCIES,
  REPORT_STATUSES,
  ValidationError,
  validateAdvisoryParams,
  validateNewReport,
  validateReportFilters,
  validateReportStatusParams,
};
