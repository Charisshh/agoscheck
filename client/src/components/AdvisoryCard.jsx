import { useEffect, useState } from "react";
import StatusBadge from "./StatusBadge.jsx";

const STATUSES = ["Normal", "Low Pressure", "Interrupted"];
const STATUS_STYLES = {
  Normal: {
    border: "border-t-emerald-500",
    helper: "May tubig",
  },
  "Low Pressure": {
    border: "border-t-amber-500",
    helper: "Mahina ang tulo",
  },
  Interrupted: {
    border: "border-t-rose-600",
    helper: "Walang tubig",
  },
};

export default function AdvisoryCard({ zone, onUpdate, isStaffMode = false, staffPasscode }) {
  const currentStatus = zone.status || "Normal";
  const statusStyle = STATUS_STYLES[currentStatus] || STATUS_STYLES.Normal;
  const [status, setStatus] = useState(zone.status || "Normal");
  const [scheduleNote, setScheduleNote] = useState(zone.schedule_note || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setStatus(zone.status || "Normal");
    setScheduleNote(zone.schedule_note || "");
  }, [zone.status, zone.schedule_note]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");
    try {
      await onUpdate(zone.id, { status, schedule_note: scheduleNote }, staffPasscode);
      setFeedback("Advisory updated.");
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className={`flex h-full flex-col rounded-2xl border border-t-4 border-slate-200 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${statusStyle.border}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-water-900">{zone.name}</h3>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Current water status
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <StatusBadge value={currentStatus} />
          <p className="text-xs font-semibold text-slate-600">{statusStyle.helper}</p>
        </div>
      </div>
      <p className="mt-4 min-h-12 text-sm leading-6 text-slate-600">
        {zone.schedule_note || "No schedule note posted."}
      </p>
      {zone.updated_at && (
        <p className="mt-2 text-xs text-slate-500">
          Updated {new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(zone.updated_at))}
        </p>
      )}

      {isStaffMode && (
        <details className="mt-5 border-t border-slate-100 pt-4">
        <summary className="inline-flex cursor-pointer items-center rounded-full border border-water-300 bg-white px-3.5 py-2 text-sm font-bold text-water-800 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-water-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-water-700">
          Update status (Staff)
        </summary>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor={`status-${zone.id}`}>
              Water status
            </label>
            <select
              className="field"
              id={`status-${zone.id}`}
              onChange={(event) => setStatus(event.target.value)}
              value={status}
            >
              {STATUSES.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor={`schedule-${zone.id}`}>
              Schedule note
            </label>
            <textarea
              className="field min-h-20 resize-y"
              id={`schedule-${zone.id}`}
              maxLength={500}
              onChange={(event) => setScheduleNote(event.target.value)}
              placeholder="Example: Rationing from 8 AM to 12 PM."
              value={scheduleNote}
            />
          </div>
          {error && <p className="text-sm font-medium text-rose-700" role="alert">{error}</p>}
          {feedback && <p className="text-sm font-medium text-emerald-800" role="status">{feedback}</p>}
          <button className="button-secondary w-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-auto" disabled={saving} type="submit">
            {saving ? "Saving…" : "Save update"}
          </button>
        </form>
        </details>
      )}

    </article>
  );
}
