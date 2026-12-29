const database = require("../config/database");

async function listZones() {
  const result = await database.query(
    `select z.id, z.name, a.status, a.schedule_note, a.updated_at
     from public.zones z
     left join public.advisories a on a.zone_id = z.id
     order by z.id`,
  );
  return result.rows;
}

async function updateAdvisory({ zoneId, status, scheduleNote }) {
  const result = await database.query(
    `insert into public.advisories (zone_id, status, schedule_note, updated_at)
     select id, $2, $3, now()
     from public.zones
     where id = $1
     on conflict (zone_id) do update
       set status = excluded.status,
           schedule_note = excluded.schedule_note,
           updated_at = now()
     returning id, zone_id, status, schedule_note, updated_at`,
    [zoneId, status, scheduleNote],
  );
  return result.rows[0] || null;
}

module.exports = { listZones, updateAdvisory };
