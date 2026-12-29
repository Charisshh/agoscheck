import StatusBadge from "./StatusBadge.jsx";

export default function ReportCard({ report }) {
  const reportedAt = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(report.created_at));

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-water-900">{report.zone_name}</p>
          <p className="mt-1 text-xs text-slate-500">{report.landmark} · {reportedAt}</p>
        </div>
        <StatusBadge value={report.urgency} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-water-50 px-3 py-1 text-xs font-bold text-water-800">
          {report.issue_type}
        </span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{report.description}</p>
      <div className="mt-4 rounded-xl bg-water-50 px-4 py-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-water-800">Safety tip</p>
        <p className="mt-1 text-sm leading-5 text-water-900">{report.safety_tip}</p>
      </div>
    </article>
  );
}
