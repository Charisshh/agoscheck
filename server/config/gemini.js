const { GoogleGenerativeAI, SchemaType } = require("@google/generative-ai");

const TRIAGE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    urgency: {
      type: SchemaType.STRING,
      enum: ["Low", "Medium", "Emergency"],
    },
    safety_tip: { type: SchemaType.STRING },
  },
  required: ["urgency", "safety_tip"],
};

function getTriageModel() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return client.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: TRIAGE_SCHEMA,
    },
  });
}

module.exports = { getTriageModel };
