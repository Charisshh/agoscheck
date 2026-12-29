const STATUS_STYLES = {
  Normal: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "Low Pressure": "bg-amber-50 text-amber-900 ring-amber-200",
  Interrupted: "bg-rose-50 text-rose-800 ring-rose-200",
  Low: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Medium: "bg-amber-50 text-amber-900 ring-amber-200",
  Emergency: "bg-rose-50 text-rose-800 ring-rose-200",
};

export default function StatusBadge({ value }) {
  const style = STATUS_STYLES[value] || "bg-slate-100 text-slate-700 ring-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${style}`}>
      <span aria-hidden="true" className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {value || "Status unavailable"}
    </span>
  );
}
