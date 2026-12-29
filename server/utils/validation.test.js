const test = require("node:test");
const assert = require("node:assert/strict");
const {
  ValidationError,
  validateAdvisoryParams,
  validateNewReport,
  validateReportFilters,
  validateReportStatusParams,
} = require("./validation");
const {
  isStaffPasscode,
  isStaffRole,
  requireZoneAdvisoryAccess,
} = require("../middleware/auth");

test("report validation trims text and removes markup", () => {
  const result = validateNewReport({
    zone_id: "2",
    landmark: "  <b>Near the covered court</b> ",
    issue_type: "Pipe Leak",
    description: "Water is leaking beside the road.",
    urgency: "Emergency",
    safety_tip: "untrusted client value",
  });

  assert.deepEqual(result, {
    zoneId: 2,
    landmark: "Near the covered court",
    issueType: "Pipe Leak",
    description: "Water is leaking beside the road.",
  });
});

test("report validation rejects invalid enums and blank sanitized text", () => {
  assert.throws(
    () =>
      validateNewReport({
        zone_id: 1,
        landmark: "Purok 1",
        issue_type: "Unknown",
        description: "Something happened",
      }),
    ValidationError,
  );
  assert.throws(
    () =>
      validateNewReport({
        zone_id: 1,
        landmark: "<script></script>",
        issue_type: "Flooding",
        description: "Something happened",
      }),
    ValidationError,
  );
});

test("advisory and report filters validate enum values and bound pagination", () => {
  assert.deepEqual(
    validateAdvisoryParams(
      { zoneId: "4" },
      { status: "Interrupted", schedule_note: "" },
    ),
    { zoneId: 4, status: "Interrupted", scheduleNote: "" },
  );
  assert.deepEqual(validateReportFilters({ issueType: "Flooding", limit: "50" }), {
    issueType: "Flooding",
    limit: 50,
    offset: 0,
  });
  assert.deepEqual(
    validateReportFilters({ zone_id: "2", issue_type: "Pipe Leak", search: "leak" }),
    {
      zoneId: 2,
      issueType: "Pipe Leak",
      q: "leak",
      limit: 25,
      offset: 0,
    },
  );
  assert.throws(
    () => validateReportFilters({ limit: "101" }),
    ValidationError,
  );
});

test("report status validation accepts only lifecycle values", () => {
  assert.deepEqual(
    validateReportStatusParams(
      { reportId: "12" },
      { status: "Verified" },
    ),
    { reportId: 12, status: "Verified" },
  );
  assert.throws(
    () => validateReportStatusParams(
      { reportId: "12" },
      { status: "Unknown" },
    ),
    ValidationError,
  );
});

test("staff role authorization accepts only app metadata roles", () => {
  assert.equal(isStaffRole("staff"), true);
  assert.equal(isStaffRole("admin"), true);
  assert.equal(isStaffRole("resident"), false);
  assert.equal(isStaffRole(undefined), false);
});

test("staff passcode authorization requires an explicitly configured passcode", () => {
  const previousPasscode = process.env.STAFF_PASSCODE;
  delete process.env.STAFF_PASSCODE;

  try {
    assert.equal(isStaffPasscode("BRGY2026"), false);
    assert.equal(isStaffPasscode("wrong"), false);
    process.env.STAFF_PASSCODE = "synthetic-test-secret";
    assert.equal(isStaffPasscode("synthetic-test-secret"), true);
    assert.equal(isStaffPasscode("BRGY2026"), false);
  } finally {
    if (previousPasscode === undefined) {
      delete process.env.STAFF_PASSCODE;
    } else {
      process.env.STAFF_PASSCODE = previousPasscode;
    }
  }
});

test("zone advisory middleware rejects missing and invalid passcodes with 401", () => {
  const previousPasscode = process.env.STAFF_PASSCODE;
  process.env.STAFF_PASSCODE = "synthetic-test-secret";

  try {
    for (const passcode of [undefined, "", "incorrect"]) {
      let nextCalled = false;
      const res = {
        statusCode: undefined,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json() { return this; },
      };

      requireZoneAdvisoryAccess({ get: () => passcode }, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
    }

    let nextCalled = false;
    requireZoneAdvisoryAccess(
      { get: () => "synthetic-test-secret" },
      { status() { return this; }, json() { return this; } },
      () => { nextCalled = true; },
    );
    assert.equal(nextCalled, true);
  } finally {
    if (previousPasscode === undefined) {
      delete process.env.STAFF_PASSCODE;
    } else {
      process.env.STAFF_PASSCODE = previousPasscode;
    }
  }
});

test("zone advisory middleware fails closed when no passcode is configured", () => {
  const previousPasscode = process.env.STAFF_PASSCODE;
  delete process.env.STAFF_PASSCODE;

  try {
    const res = {
      statusCode: undefined,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json() { return this; },
    };

    requireZoneAdvisoryAccess({ get: () => "synthetic-test-secret" }, res, () => {
      assert.fail("next should not be called when the passcode is unconfigured");
    });
    assert.equal(res.statusCode, 503);
  } finally {
    if (previousPasscode === undefined) {
      delete process.env.STAFF_PASSCODE;
    } else {
      process.env.STAFF_PASSCODE = previousPasscode;
    }
  }
});
