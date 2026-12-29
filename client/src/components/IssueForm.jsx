import { useState } from "react";

const ISSUE_TYPES = [
  "Water Interruption",
  "Low Pressure",
  "Pipe Leak",
  "Blocked Drain",
  "Flooding",
  "Other",
];

const ISSUE_TYPE_LABELS = {
  "Water Interruption": "Walang tubig",
  "Low Pressure": "Mahina ang tulo",
  "Pipe Leak": "Tagas o sirang tubo",
  "Blocked Drain": "Baradong kanal",
  Flooding: "Baha o pag-apaw",
  Other: "Iba pa",
};

const QUICK_FILL_OPTIONS = [
  {
    label: "Walang tubig",
    icon: "drop",
    issueType: "Water Interruption",
    description: "Walang tubig sa lugar simula kanina.",
  },
  {
    label: "Sirang tubo",
    icon: "pipe",
    issueType: "Pipe Leak",
    description: "May tumutulong o sirang tubo malapit sa palatandaan.",
  },
  {
    label: "Maruming tubig",
    icon: "quality",
    issueType: "Other",
    description: "May lumalabas na maruming tubig o nag-iba ang kulay nito.",
  },
  {
    label: "Baradong kanal",
    icon: "drain",
    issueType: "Blocked Drain",
    description: "Barado ang kanal at naiipon ang tubig.",
  },
];

function QuickFillIcon({ type }) {
  if (type === "pipe") {
    return (
      <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
        <path d="M3 8h6v8H3M9 12h6M15 8v8h6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (type === "quality") {
    return (
      <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
        <path d="M12 3.5c0 0-5.5 6.2-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
        <path d="M9.5 15c.7 1.2 1.7 1.8 3 1.8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      </svg>
    );
  }
  if (type === "drain") {
    return (
      <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
        <path d="M4 7h16M4 11h16M7 15h10v5H7z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        <path d="M9.5 18h5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <path d="M12 3.5c0 0-5.5 6.2-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

export default function IssueForm({ zones, onSubmit }) {
  const [form, setForm] = useState({
    zoneId: "",
    landmark: "",
    issueType: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeQuickFill, setActiveQuickFill] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setSuccess("");
    setActiveQuickFill("");
  }

  function applyQuickFill(option) {
    setForm((current) => ({
      ...current,
      issueType: option.issueType,
      description: option.description,
    }));
    setActiveQuickFill(option.label);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await onSubmit(form);
      setForm({ zoneId: "", landmark: "", issueType: "", description: "" });
      setActiveQuickFill("");
      setSuccess("Naipadala ang ulat. Naidagdag ang antas ng agarang aksyon at paalala sa kaligtasan.");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="report-zone">
          Purok o Zone <span aria-hidden="true" className="ml-0.5 text-sm font-black text-rose-700">*</span>
        </label>
        <select
          className="field report-field h-12"
          id="report-zone"
          name="zoneId"
          onChange={updateField}
          required
          value={form.zoneId}
        >
          <option value="">Pumili ng purok o zone</option>
          {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="report-landmark">
          Malapit na Palatandaan <span aria-hidden="true" className="ml-0.5 text-sm font-black text-rose-700">*</span>
        </label>
        <input
          autoComplete="off"
          className="field report-field h-12"
          id="report-landmark"
          maxLength={120}
          name="landmark"
          onChange={updateField}
          placeholder="Hal. malapit sa covered court"
          required
          value={form.landmark}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="report-type">
          Uri ng Problema <span aria-hidden="true" className="ml-0.5 text-sm font-black text-rose-700">*</span>
        </label>
        <select
          className="field report-field h-12"
          id="report-type"
          name="issueType"
          onChange={updateField}
          required
          value={form.issueType}
        >
          <option value="">Pumili ng uri ng problema</option>
          {ISSUE_TYPES.map((issueType) => (
            <option key={issueType} value={issueType}>{ISSUE_TYPE_LABELS[issueType]}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="report-description">
          Ano ang nangyayari? <span aria-hidden="true" className="ml-0.5 text-sm font-black text-rose-700">*</span>
        </label>
        <div aria-label="Mga mabilisang pagpipilian" className="mb-3 flex flex-wrap items-center gap-2" role="group">
          {QUICK_FILL_OPTIONS.map((option) => (
            <button
              aria-pressed={activeQuickFill === option.label}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-colors duration-200 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-water-700 ${
                activeQuickFill === option.label
                  ? "border-water-700 bg-water-700 text-white shadow-sm"
                  : "border-slate-300 bg-white text-slate-700 transition-colors hover:border-water-500 hover:bg-water-50"
              }`}
              key={option.label}
              onClick={() => applyQuickFill(option)}
              type="button"
            >
              <QuickFillIcon type={option.icon} />
              {option.label}
            </button>
          ))}
        </div>
        <textarea
          className="field report-field min-h-32 resize-y leading-6 placeholder:text-slate-400"
          id="report-description"
          maxLength={2000}
          name="description"
          onChange={updateField}
          placeholder="Ilarawan ang problema sa tubig o kanal."
          required
          value={form.description}
        />
        <p className="mt-2 rounded-xl border border-water-100 bg-water-50 px-3.5 py-3 text-xs leading-5 text-water-900">
          Alinsunod sa RA 10173 (Data Privacy Act), huwag maglagay ng pangalan, numero ng telepono, email, o eksaktong address. Purok at pangkalahatang palatandaan lang ang kailangan.
        </p>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">{error}</p>}
      {success && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">{success}</p>}
      <button className="button-primary h-12 w-full transition-colors duration-200 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" disabled={submitting || zones.length === 0} type="submit">
        {submitting ? "Sending report…" : "Submit anonymous report"}
      </button>
    </form>
  );
}
