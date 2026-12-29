import { useEffect, useState } from "react";
import AdvisoryCard from "./components/AdvisoryCard.jsx";
import IssueForm from "./components/IssueForm.jsx";
import ReportCard from "./components/ReportCard.jsx";
import ReportFilters from "./components/ReportFilters.jsx";
import { getZones, updateAdvisory, verifyStaffPasscode } from "./services/advisories.js";
import { createReport, getReports } from "./services/reports.js";

const STAFF_PASSCODE_STORAGE_KEY = "agoscheck_staff_passcode";

function WaterMark() {
  return (
    <svg aria-hidden="true" fill="none" height="34" viewBox="0 0 34 34" width="34">
      <path d="M17 3.5C17 3.5 7 15.1 7 21.2a10 10 0 0 0 20 0C27 15.1 17 3.5 17 3.5Z" fill="currentColor" />
      <path d="M12.3 22.1c.3 2.4 2.1 4 4.6 4.3" stroke="white" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function SectionHeading({ eyebrow, title, description, id }) {
  return (
    <div className="mb-6 max-w-2xl" id={id}>
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-water-700">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-water-900 sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">{description}</p>
    </div>
  );
}

function App() {
  const [zones, setZones] = useState([]);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [zonesError, setZonesError] = useState("");
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState("");
  const [urgentReports, setUrgentReports] = useState([]);
  const [urgentReportsLoading, setUrgentReportsLoading] = useState(true);
  const [urgentReportsError, setUrgentReportsError] = useState("");
  const [filters, setFilters] = useState({ zoneId: "", issueType: "", q: "" });
  const [refreshReports, setRefreshReports] = useState(0);
  const [activeView, setActiveView] = useState("water");
  const [activeStaffPasscode, setActiveStaffPasscode] = useState(
    () => sessionStorage.getItem(STAFF_PASSCODE_STORAGE_KEY) || "",
  );
  const isStaffMode = Boolean(activeStaffPasscode);
  const [staffPasscode, setStaffPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [staffPasscodeError, setStaffPasscodeError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getZones({ signal: controller.signal })
      .then(setZones)
      .catch((error) => {
        if (error.name !== "AbortError") setZonesError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setZonesLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setReportsLoading(true);
    setReportsError("");
    const timer = window.setTimeout(() => {
      getReports(filters, { signal: controller.signal })
        .then(setReports)
        .catch((error) => {
          if (error.name !== "AbortError") setReportsError(error.message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setReportsLoading(false);
        });
    }, filters.q ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, refreshReports]);

  useEffect(() => {
    const controller = new AbortController();
    setUrgentReportsLoading(true);
    setUrgentReportsError("");
    getReports({}, { signal: controller.signal, limit: 100, offset: 0 })
      .then((nextReports) => {
        setUrgentReports(nextReports);
        setUrgentReportsError("");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setUrgentReportsError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setUrgentReportsLoading(false);
      });
    return () => controller.abort();
  }, [refreshReports]);

  async function handleAdvisoryUpdate(
    zoneId,
    advisory,
    activePasscode = activeStaffPasscode,
  ) {
    const updated = await updateAdvisory(zoneId, advisory, undefined, activePasscode);
    setZones((current) => current.map((zone) => (
      zone.id === updated.zone_id
        ? { ...zone, status: updated.status, schedule_note: updated.schedule_note, updated_at: updated.updated_at }
        : zone
    )));
  }

  async function handleReportSubmit(report) {
    await createReport(report);
    setFilters({ zoneId: "", issueType: "", q: "" });
    setRefreshReports((current) => current + 1);
    setActiveView("reports");
  }

  const interruptedCount = zones.filter((zone) => zone.status === "Interrupted").length;
  const interruptedZones = zones
    .filter((zone) => zone.status === "Interrupted")
    .map((zone) => zone.name);
  const emergencyReports = [
    ...new Map(
      [...urgentReports, ...reports]
        .filter((report) => report.urgency === "Emergency")
        .map((report) => [report.id, report]),
    ).values(),
  ];
  const emergencyZones = [...new Set(
    emergencyReports.map((report) => report.zone_name || "Hindi natukoy na purok"),
  )];
  const urgentAlertKey = JSON.stringify({
    interruptedZones: [...interruptedZones].sort(),
    emergencyReportIds: emergencyReports.map((report) => report.id).sort(),
  });
  const [dismissedAlertKey, setDismissedAlertKey] = useState("");
  const showUrgentAlert = Boolean(interruptedZones.length || emergencyReports.length)
    && dismissedAlertKey !== urgentAlertKey;

  useEffect(() => {
    if (!interruptedZones.length && !emergencyReports.length) {
      setDismissedAlertKey("");
    }
  }, [urgentAlertKey]);

  const interruptedZoneDetails = zones.filter((zone) => zone.status === "Interrupted");
  function formatAlertDate(value) {
    if (!value) return "Not available";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available";
    return new Intl.DateTimeFormat("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  const navigationItems = [
    { id: "water", label: "Water Status (Purok 1–5)" },
    { id: "report", label: "Mag-report ng Problema" },
    { id: "reports", label: "Community Reports & Search" },
    { id: "staff-access", label: "Staff Access" },
  ];

  async function handleStaffUnlock(event) {
    event.preventDefault();
    const activePasscode = staffPasscode.trim();
    if (!activePasscode) {
      setStaffPasscodeError("Ilagay ang staff passcode.");
      return;
    }

    try {
      await verifyStaffPasscode(activePasscode);
      sessionStorage.setItem(STAFF_PASSCODE_STORAGE_KEY, activePasscode);
      setActiveStaffPasscode(activePasscode);
      setStaffPasscode("");
      setStaffPasscodeError("");
      setActiveView("water");
    } catch (error) {
      setStaffPasscodeError(
        error.message === "Staff authorization is required."
          ? "Hindi tama ang passcode. Subukan ulit."
          : error.message,
      );
    }
  }

  function handleLockStaffMode() {
    sessionStorage.removeItem(STAFF_PASSCODE_STORAGE_KEY);
    setActiveStaffPasscode("");
    setStaffPasscode("");
    setStaffPasscodeError("");
  }

  return (
    <div className="min-h-screen bg-[#f5f9f8] text-slate-900 md:flex">
      <aside className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50/80 p-4 backdrop-blur md:flex md:h-screen md:w-72 md:flex-none md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-6">
        <a aria-label="AgosCheck home" className="flex w-fit items-center gap-2.5 text-water-900" href="#" onClick={() => setActiveView("water")}>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-water-100 text-water-700">
            <WaterMark />
          </span>
          <span>
            <span className="block text-lg font-black tracking-tight">AgosCheck</span>
            <span className="block text-[11px] font-semibold tracking-wide text-slate-500">BARANGAY WATER UPDATES</span>
          </span>
        </a>
        <nav aria-label="Main navigation" className="mt-4 flex gap-2 overflow-x-auto pb-1 md:mt-10 md:flex-col md:overflow-visible md:pb-0">
          {navigationItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 md:w-full ${
                  isActive
                    ? "border-teal-200/80 bg-teal-50 text-teal-800"
                    : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                key={item.id}
                onClick={() => setActiveView(item.id)}
                type="button"
              >
                <span className="flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 ${isActive ? "text-teal-700" : "text-slate-400"}`}
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 20 20"
                  >
                    {item.id === "water" && (
                      <path d="M10 2.5c-1.6 2.2-5.5 6.4-5.5 10.1a5.5 5.5 0 0 0 11 0C15.5 8.9 11.6 4.7 10 2.5Z" />
                    )}
                    {item.id === "report" && (
                      <>
                        <path d="M5 2.5h6l4 4v11H5z" />
                        <path d="M11 2.5v4h4M8 10h4M8 13h4" />
                      </>
                    )}
                    {item.id === "reports" && (
                      <>
                        <path d="M3.5 4.5h7M3.5 8h5" />
                        <circle cx="12.5" cy="12.5" r="2.5" />
                        <path d="m14.3 14.3 2 2" />
                      </>
                    )}
                    {item.id === "staff-access" && (
                      <>
                        <circle cx="8" cy="6" r="2.5" />
                        <path d="M3.5 15.5c.3-2.6 1.8-4 4.5-4s4.2 1.4 4.5 4M13 5.5h3m-1.5-1.5v3" />
                      </>
                    )}
                  </svg>
                  {item.label}
                </span>
                {item.id === "reports" && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${isActive ? "bg-white/80 text-teal-800" : "bg-slate-200 text-slate-600"}`}>
                    {urgentReportsLoading ? "…" : urgentReports.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="mt-8 hidden space-y-3 md:mt-auto md:block md:pt-6">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-3.5">
            <h2 className="text-sm font-bold text-slate-900">Gabay sa Status</h2>
            <ul className="mt-3 space-y-1">
              <li className="flex items-center gap-3 py-1 text-sm leading-relaxed text-slate-700">
                <span aria-hidden="true" className="h-3 w-6 shrink-0 rounded-sm bg-emerald-500" />
                <span><span className="font-semibold text-slate-900">Normal</span> — May malakas na agos</span>
              </li>
              <li className="flex items-center gap-3 py-1 text-sm leading-relaxed text-slate-700">
                <span aria-hidden="true" className="h-3 w-6 shrink-0 rounded-sm bg-amber-500" />
                <span><span className="font-semibold text-slate-900">Low Pressure</span> — Mahina ang tulo</span>
              </li>
              <li className="flex items-center gap-3 py-1 text-sm leading-relaxed text-slate-700">
                <span aria-hidden="true" className="h-3 w-6 shrink-0 rounded-sm bg-rose-600" />
                <span><span className="font-semibold text-slate-900">Interrupted</span> — Walang tubig</span>
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-3.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-700" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="7.5" />
                <path d="M10 9v5m0-7.5h.01" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Tip sa Tubig
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
              Mag-ipon ng malinis na tubig sa lalagyang may takip bago ang nakatakdang interruption, at ayusin agad ang mga tagas.
            </p>
          </section>

          <section className="rounded-2xl border border-teal-200/70 bg-teal-50/60 p-3.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-700" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 20 20">
                <path d="M10 2.5c-1.6 2.2-5.5 6.4-5.5 10.1a5.5 5.5 0 0 0 11 0C15.5 8.9 11.6 4.7 10 2.5Z" />
                <path d="M7.5 12.5c.2 1.3 1.1 2.2 2.5 2.5" strokeLinecap="round" />
              </svg>
              Sumbungan sa Tubig ng Barangay
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
              Para sa agarang aksyon sa sirang tubo o baha, mag-submit ng anonymous report.
            </p>
          </section>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <main>
          {activeView === "staff-access" && (
            <section className="min-h-[calc(100vh-7rem)] bg-gradient-to-br from-water-50 via-white to-[#e6f5f2] px-4 py-12 sm:px-6 sm:py-16">
              <div className="mx-auto max-w-md rounded-3xl border border-water-100 bg-white p-6 shadow-soft sm:p-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-water-700">Barangay staff</p>
                <h1 className="mt-2 text-3xl font-black text-water-900">Staff Access</h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Para lamang sa mga awtorisadong kawani ng barangay. Ilagay ang passcode upang ma-update ang status ng tubig.
                </p>
                {isStaffMode ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4" role="status">
                    <p className="font-extrabold text-emerald-800">Staff Mode Active</p>
                    <button
                      className="mt-4 w-full rounded-xl border border-rose-300 bg-white px-5 py-3 text-sm font-extrabold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                      onClick={handleLockStaffMode}
                      type="button"
                    >
                      Log Out (Lock Staff Controls)
                    </button>
                  </div>
                ) : (
                  <form className="mt-6 space-y-4" onSubmit={handleStaffUnlock}>
                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="staff-passcode">
                        Barangay Staff Passcode
                      </label>
                      <div className="relative">
                        <input
                          autoComplete="off"
                          className="field pr-12"
                          id="staff-passcode"
                          onChange={(event) => {
                            setStaffPasscode(event.target.value);
                            setStaffPasscodeError("");
                          }}
                          type={showPasscode ? "text" : "password"}
                          value={staffPasscode}
                        />
                        <button
                          aria-label="Toggle passcode visibility"
                          aria-pressed={showPasscode}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-water-700"
                          onClick={() => setShowPasscode((visible) => !visible)}
                          type="button"
                        >
                          <svg
                            aria-hidden="true"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.7"
                            viewBox="0 0 24 24"
                          >
                            {showPasscode ? (
                              <>
                                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                                <circle cx="12" cy="12" r="3" />
                              </>
                            ) : (
                              <>
                                <path d="M3 3l18 18" />
                                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                                <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15.8 15.8 0 0 1-3.1 3.9M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10 10 0 0 0 3-.5" />
                              </>
                            )}
                          </svg>
                        </button>
                      </div>
                    </div>
                    {staffPasscodeError && (
                      <p className="notice-error" role="alert">{staffPasscodeError}</p>
                    )}
                    <button className="button-primary w-full" type="submit">
                      Unlock Staff Controls
                    </button>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Note: For evaluation and testing purposes only, use passcode <span className="font-semibold text-slate-700">AGOSCHECK</span> (this note will be removed prior to live barangay deployment).
                    </p>
                  </form>
                )}
              </div>
            </section>
          )}

          {activeView === "water" && (
            <>
              {isStaffMode && (
                <div className="mx-4 mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 sm:mx-6 lg:mx-8" role="status">
                  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
                    <p className="font-extrabold text-emerald-800">Staff Mode Active</p>
                    <button
                      className="min-h-9 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-extrabold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                      onClick={handleLockStaffMode}
                      type="button"
                    >
                      Log Out (Lock Staff Controls)
                    </button>
                  </div>
                </div>
              )}
              {showUrgentAlert && (
                <div
                  className={`mx-4 mt-4 rounded-2xl border-2 px-3 py-3 shadow-sm sm:mx-6 sm:px-4 lg:mx-8 ${
                    emergencyReports.length
                      ? "border-rose-300 bg-rose-50/90 text-rose-900"
                      : "border-amber-300 bg-amber-50/90 text-amber-950"
                  }`}
                  role="alert"
                >
                  <div className="mx-auto max-w-7xl">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          emergencyReports.length ? "text-rose-700" : "text-amber-700"
                        }`}
                      >
                        <span className="absolute inset-0 animate-ping rounded-full border-2 border-current opacity-40" />
                        <span className="relative text-xl leading-none">⚠️</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold uppercase tracking-[0.16em]">Live water alert</p>
                        <p className="mt-1 text-xs leading-4 text-current/80">Important updates based on the current saved water status and reports.</p>
                      </div>
                      <button
                        aria-label="Isara ang alerto"
                        className="rounded-lg px-2 py-1 text-lg font-bold leading-none transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                        onClick={() => setDismissedAlertKey(urgentAlertKey)}
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {interruptedZoneDetails.map((zone) => (
                        <article className="rounded-xl border border-current/20 bg-white/75 p-2.5 sm:p-3" key={zone.id}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] opacity-70">Affected Purok</p>
                              <p className="mt-1 font-extrabold">{zone.name}</p>
                            </div>
                            <span className="rounded-full border border-rose-300 bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800">
                              Interrupted
                            </span>
                          </div>
                          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto]">
                            <div>
                              <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Announcement</dt>
                              <dd className="mt-0.5 leading-5">{zone.schedule_note || "No current announcement posted."}</dd>
                            </div>
                            <div className="sm:min-w-32 sm:text-right">
                              <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Last updated</dt>
                              <dd className="mt-0.5 text-xs font-semibold">{formatAlertDate(zone.updated_at)}</dd>
                            </div>
                          </dl>
                        </article>
                      ))}
                      {emergencyReports.map((report) => (
                        <article className="rounded-xl border border-current/20 bg-white/75 p-2.5 sm:p-3" key={report.id}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] opacity-70">Affected Purok</p>
                              <p className="mt-1 font-extrabold">{report.zone_name || "Hindi natukoy na purok"}</p>
                            </div>
                            <span className="rounded-full border border-rose-300 bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800">
                              Emergency
                            </span>
                          </div>
                          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto]">
                            <div>
                              <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Announcement</dt>
                              <dd className="mt-0.5 leading-5">{report.description || "No report announcement posted."}</dd>
                            </div>
                            <div className="sm:min-w-32 sm:text-right">
                              <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Last updated</dt>
                              <dd className="mt-0.5 text-xs font-semibold">{formatAlertDate(report.created_at)}</dd>
                            </div>
                          </dl>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <section className="overflow-hidden border-b border-water-100 bg-gradient-to-br from-water-50 via-white to-[#e6f5f2]">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:px-8 lg:py-16">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-water-200 bg-white px-3 py-1.5 text-xs font-bold text-water-800">
                      <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      </span>
                      COMMUNITY WATER & DRAINAGE TRACKER
                    </span>
                    <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-water-900 sm:text-5xl lg:text-6xl">
                      Clear updates.
                      <br />
                      <span className="text-water-600">Stronger community.</span>
                    </h1>
                    <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                      Check water advisories for your purok, share a local concern, and get a practical safety tip from your community tracker.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <button className="button-primary transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md" onClick={() => document.getElementById("advisories")?.scrollIntoView({ behavior: "smooth" })} type="button">
                        Check water status <span aria-hidden="true">↓</span>
                      </button>
                      <button className="button-outline transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md" onClick={() => setActiveView("report")} type="button">
                        Report a water or drainage issue
                      </button>
                    </div>
                    <p className="mt-5 text-xs font-medium text-slate-500">
                      Anonymous by design · No account, phone number, or exact address needed
                    </p>
                  </div>

                  <aside aria-label="Community overview" className="rounded-3xl border border-water-100 bg-white p-5 shadow-soft sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-water-700">Barangay snapshot</p>
                        <p className="mt-1 text-sm text-slate-500">Live zone advisories</p>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-water-50 text-water-700">
                        <WaterMark />
                      </span>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-water-50 p-4">
                        <p className="text-3xl font-black text-water-900">{zonesLoading ? "—" : zones.length}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-600">Zones monitored</p>
                      </div>
                      <div className="rounded-2xl bg-rose-50 p-4">
                        <p className="text-3xl font-black text-rose-800">{zonesLoading ? "—" : interruptedCount}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-600">Currently interrupted</p>
                      </div>
                    </div>
                    <p className="mt-4 rounded-xl border border-slate-100 px-4 py-3 text-sm leading-5 text-slate-600">
                      {zonesLoading
                        ? "Loading the latest zone information…"
                        : "Updates are shared by the barangay. Check back for the latest schedule notes."}
                    </p>
                  </aside>
                </div>
              </section>

              <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="advisory-heading">
                <SectionHeading
                  description="See the current water status and rationing schedule for each purok or zone."
                  eyebrow="Water advisories"
                  id="advisories"
                  title="Water status by zone"
                />
                {zonesError ? (
                  <div className="notice-error" role="alert">
                    <p className="font-bold">Advisories could not be loaded.</p>
                    <p className="mt-1">{zonesError}</p>
                    <button className="mt-3 text-sm font-bold underline underline-offset-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md" onClick={() => window.location.reload()} type="button">
                      Try again
                    </button>
                  </div>
                ) : zonesLoading ? (
                  <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
                    Loading water advisories…
                  </p>
                ) : zones.length === 0 ? (
                  <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                    No zones are available yet.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {zones.map((zone) => (
                      <AdvisoryCard
                        isStaffMode={isStaffMode}
                        key={zone.id}
                        onUpdate={handleAdvisoryUpdate}
                        staffPasscode={activeStaffPasscode}
                        zone={zone}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeView === "report" && (
            <section className="min-h-[calc(100vh-7rem)] border-y border-water-100 bg-white" id="report">
              <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
                <div className="lg:pr-8">
                  <SectionHeading
                    description="Help your neighbors and barangay staff spot local water and drainage concerns."
                    eyebrow="Community reports"
                    title="Notice an issue?"
                  />
                  <div className="rounded-2xl border border-water-100 bg-water-50 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-water-700 shadow-sm">
                        <svg fill="none" height="18" viewBox="0 0 24 24" width="18">
                          <rect height="10" rx="2" stroke="currentColor" strokeWidth="1.7" width="14" x="5" y="10" />
                          <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
                          <path d="M12 14v2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-water-900">Your privacy matters</p>
                        <p className="mt-1.5 text-sm leading-6 text-water-900/80">
                          Reports use only a purok and general landmark. Please leave out personal details and exact home locations.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-[#fbfdfd] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-water-100 text-water-700">
                        <svg fill="none" height="18" viewBox="0 0 24 24" width="18">
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                          <path d="m8 12 2.5 2.5L16.5 9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-water-900">What happens next?</p>
                        <ol className="mt-2 space-y-2 text-sm leading-5 text-slate-600">
                          <li className="flex items-start gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-water-100 text-xs font-bold text-water-700">1</span><span>Share the issue and a nearby public landmark.</span></li>
                          <li className="flex items-start gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-water-100 text-xs font-bold text-water-700">2</span><span>AI suggests an urgency level and safety tip.</span></li>
                          <li className="flex items-start gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-water-100 text-xs font-bold text-water-700">3</span><span>Your community can see the report.</span></li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
                  <div className="mb-5">
                    <h2 className="text-xl font-black text-water-900">Submit an anonymous report</h2>
                    <p className="mt-1.5 text-sm text-slate-600"><span className="mr-1 font-bold text-rose-700">*</span>Required fields must be completed.</p>
                  </div>
                  {zonesError ? (
                    <p className="notice-error" role="alert">The report form is unavailable because zones could not be loaded.</p>
                  ) : zonesLoading ? (
                    <p className="text-sm text-slate-600" role="status">Loading zones for the report form…</p>
                  ) : zones.length === 0 ? (
                    <p className="text-sm text-slate-600">Reporting will be available when zones are added.</p>
                  ) : (
                    <IssueForm onSubmit={handleReportSubmit} zones={zones} />
                  )}
                </div>
              </div>
            </section>
          )}

          {activeView === "reports" && (
            <section className="mx-auto min-h-[calc(100vh-7rem)] max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="reports-heading">
              <SectionHeading
                description="Search and filter recent water and drainage concerns reported by your neighbors."
                eyebrow="Community activity"
                id="reports-heading"
                title="Recent reports"
              />
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5">
                <ReportFilters filters={filters} onChange={setFilters} zones={zones} />
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-water-900">
                    {reportsLoading ? "Loading reports…" : `${reports.length} ${reports.length === 1 ? "report" : "reports"} shown`}
                  </p>
                  {reportsLoading && <span className="text-xs font-semibold text-slate-500" role="status">Updating results</span>}
                </div>
              </div>
              {reportsError ? (
                <div className="notice-error mt-4" role="alert">
                  <p className="font-bold">Reports could not be loaded.</p>
                  <p className="mt-1">{reportsError}</p>
                </div>
              ) : reportsLoading && reports.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
                  Loading community reports…
                </p>
              ) : reports.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="font-bold text-water-900">{filters.q || filters.zoneId || filters.issueType ? "No matching reports" : "No reports yet"}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {filters.q || filters.zoneId || filters.issueType
                      ? "Try changing your search or filters."
                      : "Community reports will appear here when submitted."}
                  </p>
                </div>
              ) : (
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {reports.map((report) => <ReportCard key={report.id} report={report} />)}
                </div>
              )}
              {urgentReportsError && (
                <p className="mt-3 text-sm text-amber-900" role="status">
                  Hindi makuha ang pinakabagong mga ulat para sa agarang abiso. {urgentReportsError}
                </p>
              )}
            </section>
          )}
        </main>

        <footer className="border-t border-water-100 bg-white" aria-label="Site footer">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="grid gap-5 text-xs leading-5 text-slate-600">
              <section>
                <p className="flex items-center gap-2 font-black text-water-900">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
                  AgosCheck
                </p>
                <p className="mt-1 font-semibold text-slate-700">Barangay Water Updates</p>
                <p className="mt-2">
                  Community awareness for water availability, drainage concerns, and water conservation.
                </p>
              </section>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
