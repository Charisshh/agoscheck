import { useEffect, useState } from "react";
import { getZones, updateAdvisory } from "../services/advisories.js";
import { getStaffReports, updateReportStatus } from "../services/reports.js";
import { signOutStaff } from "../services/auth.js";

const REPORT_STATUSES = ["Pending", "Verified", "Rejected", "Resolved"];

export default function AdminDashboard({ session, onLogout }) {
  const [zones, setZones] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [nextZones, nextReports] = await Promise.all([
        getZones(),
        getStaffReports({ q, status }, session.access_token),
      ]);
      setZones(nextZones);
      setReports(status ? nextReports.filter((report) => (report.status || "Pending") === status) : nextReports);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [q, status]);

  async function handleAdvisory(zoneId, advisory) {
    setError("");
    setSuccess("");
    try {
      await updateAdvisory(zoneId, advisory, session.access_token);
      setSuccess("Advisory updated.");
      await load();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function handleReportStatus(reportId, nextStatus) {
    setError("");
    setSuccess("");
    try {
      await updateReportStatus(reportId, nextStatus, session.access_token);
      setSuccess("Report status updated.");
      await load();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function handleLogout() {
    await signOutStaff();
    onLogout();
  }

  return (
    <section className="min-h-[calc(100vh-7rem)] bg-[#f5f9f8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-water-700">Staff administration</p>
            <h1 className="mt-2 text-3xl font-black text-water-900">AgosCheck Dashboard</h1>
          </div>
          <button className="button-outline" onClick={handleLogout} type="button">Log out</button>
        </div>

        {error && <p className="notice-error mt-5" role="alert">{error}</p>}
        {success && <p className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800" role="status">{success}</p>}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {zones.map((zone) => (
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft" key={zone.id}>
              <h2 className="text-lg font-extrabold text-water-900">{zone.name}</h2>
              <AdvisoryForm advisory={zone} onSubmit={(values) => handleAdvisory(zone.id, values)} />
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-60 flex-1">
              <label className="mb-1 block text-sm font-bold text-slate-700" htmlFor="staff-report-search">Search reports</label>
              <input className="field" id="staff-report-search" onChange={(event) => setQ(event.target.value)} value={q} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-slate-700" htmlFor="staff-report-status">Status</label>
              <select className="field" id="staff-report-status" onChange={(event) => setStatus(event.target.value)} value={status}>
                <option value="">All statuses</option>
                {REPORT_STATUSES.map((value) => <option key={value}>{value}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="mt-5 text-sm text-slate-600" role="status">Loading dashboard data...</p>
          ) : reports.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">No matching reports.</p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3">Report</th>
                    <th className="px-3 py-3">Zone</th>
                    <th className="px-3 py-3">Urgency</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr className="border-b border-slate-100 align-top" key={report.id}>
                      <td className="px-3 py-4">
                        <p className="font-bold text-slate-900">{report.issue_type}</p>
                        <p className="mt-1 max-w-md text-sm text-slate-600">{report.description}</p>
                        <p className="mt-1 text-xs text-slate-500">{report.landmark}</p>
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-700">{report.zone_name}</td>
                      <td className="px-3 py-4 text-sm text-slate-700">{report.urgency}</td>
                      <td className="px-3 py-4">
                        <select
                          className="field min-w-36"
                          onChange={(event) => handleReportStatus(report.id, event.target.value)}
                          value={report.status || "Pending"}
                        >
                          {REPORT_STATUSES.map((value) => <option key={value}>{value}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function AdvisoryForm({ advisory, onSubmit }) {
  const [status, setStatus] = useState(advisory.status || "Normal");
  const [scheduleNote, setScheduleNote] = useState(advisory.schedule_note || "");

  useEffect(() => {
    setStatus(advisory.status || "Normal");
    setScheduleNote(advisory.schedule_note || "");
  }, [advisory.status, advisory.schedule_note]);

  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ status, schedule_note: scheduleNote });
      }}
    >
      <label className="block text-sm font-semibold text-slate-700" htmlFor={`staff-status-${advisory.id}`}>
        Water status
      </label>
      <select className="field" id={`staff-status-${advisory.id}`} onChange={(event) => setStatus(event.target.value)} value={status}>
        {["Normal", "Low Pressure", "Interrupted"].map((value) => <option key={value}>{value}</option>)}
      </select>
      <label className="block text-sm font-semibold text-slate-700" htmlFor={`staff-note-${advisory.id}`}>
        Schedule note
      </label>
      <textarea className="field min-h-20" id={`staff-note-${advisory.id}`} maxLength={500} onChange={(event) => setScheduleNote(event.target.value)} value={scheduleNote} />
      <button className="button-secondary" type="submit">Save update</button>
    </form>
  );
}
