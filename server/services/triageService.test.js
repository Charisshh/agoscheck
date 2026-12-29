const test = require("node:test");
const assert = require("node:assert/strict");
const { triageReport } = require("./triageService");

test("triage uses a precautionary fallback when Gemini is not configured", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const result = await triageReport({
      issueType: "Low Pressure",
      landmark: "Near the covered court",
      description: "Water pressure has been low since morning.",
    });

    assert.equal(result.urgency, "Medium");
    assert.match(result.safetyTip, /huwag muna itong inumin/i);
  } finally {
    if (previousKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousKey;
    }
  }
});
