const ISSUE_TYPES = [
  "Water Interruption",
  "Low Pressure",
  "Pipe Leak",
  "Blocked Drain",
  "Flooding",
  "Other",
];

export default function ReportFilters({ zones, filters, onChange }) {
  function update(key, value) {
    onChange((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <label className="sr-only" htmlFor="report-search">Search reports</label>
        <input
          className="field"
          id="report-search"
          onChange={(event) => update("q", event.target.value)}
          placeholder="Search landmark or keyword"
          type="search"
          value={filters.q}
        />
      </div>
      <div>
        <label className="sr-only" htmlFor="filter-zone">Filter by purok or zone</label>
        <select
          className="field"
          id="filter-zone"
          onChange={(event) => update("zoneId", event.target.value)}
          value={filters.zoneId}
        >
          <option value="">All puroks / zones</option>
          {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
        </select>
      </div>
      <div>
        <label className="sr-only" htmlFor="filter-type">Filter by issue type</label>
        <select
          className="field"
          id="filter-type"
          onChange={(event) => update("issueType", event.target.value)}
          value={filters.issueType}
        >
          <option value="">All issue types</option>
          {ISSUE_TYPES.map((issueType) => <option key={issueType}>{issueType}</option>)}
        </select>
      </div>
    </div>
  );
}
