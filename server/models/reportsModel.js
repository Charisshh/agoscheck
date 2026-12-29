const database = require("../config/database");

function buildReportFilters(filters) {
  const conditions = [];
  const values = [];

  if (filters.zoneId !== undefined) {
    values.push(filters.zoneId);
    conditions.push(`r.zone_id = $${values.length}`);
  }
  if (filters.issueType !== undefined) {
    values.push(filters.issueType);
    conditions.push(`r.issue_type = $${values.length}`);
  }
  if (filters.q !== undefined) {
    values.push(filters.q);
    const parameter = `$${values.length}`;
    conditions.push(
      `position(lower(${parameter}) in lower(concat_ws(' ', r.landmark, r.description, r.issue_type))) > 0`,
    );
  }

  return {
    whereClause: conditions.length ? `where ${conditions.join(" and ")}` : "",
    values,
  };
}

async function listReports(filters) {
  const { whereClause, values } = buildReportFilters(filters);
  const [countResult, reportResult] = await Promise.all([
    database.query(
      `select count(*) as total
       from public.reports r
       ${whereClause}`,
      values,
    ),
    database.query(
      `select r.id, r.zone_id, z.name as zone_name, r.landmark, r.issue_type,
              r.description, r.urgency, r.safety_tip, r.created_at
       from public.reports r
       join public.zones z on z.id = r.zone_id
       ${whereClause}
       order by r.created_at desc, r.id desc
       limit $${values.length + 1} offset $${values.length + 2}`,
      [...values, filters.limit, filters.offset],
    ),
  ]);

  return {
    reports: reportResult.rows,
    total: Number(countResult.rows[0].total),
  };
}

async function createReport({ zoneId, landmark, issueType, description, urgency, safetyTip }) {
  const result = await database.query(
    `with inserted as (
       insert into public.reports
         (zone_id, landmark, issue_type, description, urgency, safety_tip)
       select z.id, $2, $3, $4, $5, $6
       from public.zones z
       where z.id = $1
       returning *
     )
     select r.id, r.zone_id, z.name as zone_name, r.landmark, r.issue_type,
             r.description, r.urgency, r.safety_tip, r.created_at
     from inserted r
      join public.zones z on z.id = r.zone_id`,
    [zoneId, landmark, issueType, description, urgency, safetyTip],
  );
  return result.rows[0] || null;
}

async function updateReportStatus({ reportId, status }) {
  const result = await database.query(
    `update public.reports
     set status = $2,
         updated_at = now()
     where id = $1
     returning id, zone_id, landmark, issue_type, description,
               urgency, safety_tip, status, created_at, updated_at`,
    [reportId, status],
  );
  return result.rows[0] || null;
}

async function listStaffReports(filters) {
  const conditions = [];
  const values = [];

  if (filters.zoneId !== undefined) {
    values.push(filters.zoneId);
    conditions.push(`r.zone_id = $${values.length}`);
  }
  if (filters.issueType !== undefined) {
    values.push(filters.issueType);
    conditions.push(`r.issue_type = $${values.length}`);
  }
  if (filters.status !== undefined) {
    values.push(filters.status);
    conditions.push(`r.status = $${values.length}`);
  }
  if (filters.q !== undefined) {
    values.push(filters.q);
    const parameter = `$${values.length}`;
    conditions.push(
      `position(lower(${parameter}) in lower(concat_ws(' ', r.landmark, r.description, r.issue_type))) > 0`,
    );
  }

  const whereClause = conditions.length ? `where ${conditions.join(" and ")}` : "";
  values.push(filters.limit, filters.offset);
  const limitParameter = `$${values.length - 1}`;
  const offsetParameter = `$${values.length}`;

  const result = await database.query(
    `select r.id, r.zone_id, z.name as zone_name, r.landmark, r.issue_type,
            r.description, r.urgency, r.safety_tip, r.status,
            r.created_at, r.updated_at
     from public.reports r
     join public.zones z on z.id = r.zone_id
     ${whereClause}
     order by r.created_at desc, r.id desc
     limit ${limitParameter} offset ${offsetParameter}`,
    values,
  );
  return result.rows;
}

module.exports = {
  createReport,
  listReports,
  listStaffReports,
  updateReportStatus,
};
