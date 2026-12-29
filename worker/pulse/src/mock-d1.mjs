// Minimal in-memory D1 mock shared by the local dev server and automated tests.
export function createMockD1() {
  let nextId = 1;
  let nextLeadId = 1;
  const visits = [];
  const leads = [];
  const alertedSessions = new Map();

  function aggregateBy(rows, extractor, { limit = 8, filter = null } = {}) {
    const counts = new Map();
    for (const row of rows) {
      if (filter && !filter(row)) continue;
      const label = extractor(row);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  function makeStatement(sql, args = []) {
    const normalized = sql.replace(/\s+/g, ' ').trim();

    return {
      bind(...params) {
        return makeStatement(sql, params);
      },

      async run() {
        if (normalized.startsWith('INSERT INTO visits')) {
          const [
            created_at, session_id, event_type, path, target, referrer,
            ref_tag, utm_source, utm_medium, utm_campaign,
            country, city, region, asn, org, signal_reason,
          ] = args;
          const id = nextId++;
          visits.push({
            id,
            created_at,
            session_id,
            event_type,
            path,
            target,
            referrer,
            ref_tag,
            utm_source,
            utm_medium,
            utm_campaign,
            country,
            city,
            region,
            asn,
            org,
            signal_reason,
            alert_sent: 0,
          });
          return { success: true, meta: { changes: 1, last_row_id: id } };
        }

        if (normalized.startsWith('UPDATE visits SET alert_sent = 1 WHERE id = ?')) {
          const row = visits.find((v) => v.id === args[0]);
          if (row) {
            row.alert_sent = 1;
            return { success: true, meta: { changes: 1 } };
          }
          return { success: true, meta: { changes: 0 } };
        }

        if (normalized.startsWith('INSERT INTO leads')) {
          const [
            created_at, name, email, job_title, organization, country, phone,
            interests, industry, message, referral, utm, landing_page, referrer,
            cf_country, cf_city, cf_org,
          ] = args;
          const id = nextLeadId++;
          leads.push({
            id,
            created_at,
            name,
            email,
            job_title,
            organization,
            country,
            phone,
            interests,
            industry,
            message,
            referral,
            utm,
            landing_page,
            referrer,
            cf_country,
            cf_city,
            cf_org,
            email_sent: 0,
          });
          return { success: true, meta: { changes: 1, last_row_id: id } };
        }

        if (normalized.startsWith('UPDATE leads SET email_sent = 1 WHERE id = ?')) {
          const row = leads.find((l) => l.id === args[0]);
          if (row) {
            row.email_sent = 1;
            return { success: true, meta: { changes: 1 } };
          }
          return { success: true, meta: { changes: 0 } };
        }

        if (normalized.startsWith('INSERT OR IGNORE INTO alerted_sessions')) {
          const [session_id, first_alerted_at, last_reason, escalated] = args;
          if (alertedSessions.has(session_id)) {
            return { success: true, meta: { changes: 0 } };
          }
          alertedSessions.set(session_id, {
            session_id,
            first_alerted_at,
            last_reason,
            escalated: Number(escalated) || 0,
          });
          return { success: true, meta: { changes: 1 } };
        }

        if (normalized.startsWith('UPDATE alerted_sessions SET escalated = 1')) {
          const [last_reason, session_id] = args;
          const row = alertedSessions.get(session_id);
          if (row && Number(row.escalated) === 0) {
            row.escalated = 1;
            row.last_reason = last_reason;
            return { success: true, meta: { changes: 1 } };
          }
          return { success: true, meta: { changes: 0 } };
        }

        if (normalized.startsWith('DELETE FROM visits WHERE created_at < ?')) {
          const cutoff = args[0];
          const before = visits.length;
          for (let i = visits.length - 1; i >= 0; i--) {
            if (visits[i].created_at < cutoff) visits.splice(i, 1);
          }
          return { success: true, meta: { changes: before - visits.length } };
        }

        if (normalized.startsWith('DELETE FROM alerted_sessions WHERE first_alerted_at < ?')) {
          const cutoff = args[0];
          let deleted = 0;
          for (const [sid, row] of alertedSessions.entries()) {
            if (row.first_alerted_at < cutoff) {
              alertedSessions.delete(sid);
              deleted++;
            }
          }
          return { success: true, meta: { changes: deleted } };
        }

        throw new Error(`Unsupported mock D1 run SQL: ${normalized}`);
      },

      async first() {
        if (normalized.startsWith('SELECT session_id, escalated FROM alerted_sessions WHERE session_id = ?')) {
          return alertedSessions.get(args[0]) || null;
        }
        if (normalized.startsWith('SELECT COUNT(*) AS count FROM visits')) {
          return { count: visits.length };
        }
        if (normalized.includes('COUNT(DISTINCT session_id) AS unique_sessions')) {
          const since = args[0];
          const recent = visits.filter((v) => v.created_at >= since);
          return {
            total_visits: recent.length,
            unique_sessions: new Set(recent.map((v) => v.session_id)).size,
            cta_clicks: recent.filter((v) => v.event_type === 'cta_click').length,
            contact_submits: recent.filter((v) => v.event_type === 'contact_submit').length,
          };
        }
        throw new Error(`Unsupported mock D1 first SQL: ${normalized}`);
      },

      async all() {
        if (normalized.startsWith('SELECT path, event_type, target FROM visits WHERE session_id = ?')) {
          const rows = visits
            .filter((v) => v.session_id === args[0])
            .sort((a, b) => a.id - b.id)
            .slice(0, 10)
            .map(({ path, event_type, target }) => ({ path, event_type, target }));
          return { results: rows };
        }
        if (normalized.startsWith('SELECT * FROM visits WHERE created_at >= ?')) {
          const cutoff = args[0];
          const rows = visits
            .filter((v) => v.created_at >= cutoff)
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .slice(0, 50000)
            .map((v) => ({ ...v }));
          return { results: rows };
        }
        if (normalized.startsWith('SELECT * FROM leads WHERE created_at >= ?')) {
          const cutoff = args[0];
          const rows = leads
            .filter((l) => l.created_at >= cutoff)
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .slice(0, 50000)
            .map((l) => ({ ...l }));
          return { results: rows };
        }
        if (normalized.includes("COALESCE(country, 'Unknown') AS label")) {
          const recent = visits.filter((v) => v.created_at >= args[0]);
          return { results: aggregateBy(recent, (v) => v.country || 'Unknown') };
        }
        if (normalized.includes('SELECT ref_tag AS label')) {
          const recent = visits.filter((v) => v.created_at >= args[0]);
          return { results: aggregateBy(recent, (v) => v.ref_tag, { filter: (v) => Boolean(v.ref_tag) }) };
        }
        if (normalized.includes("COALESCE(referrer, '(direct)') AS label")) {
          const recent = visits.filter((v) => v.created_at >= args[0]);
          return { results: aggregateBy(recent, (v) => v.referrer || '(direct)') };
        }
        if (normalized.includes('SELECT path AS label')) {
          const recent = visits.filter((v) => v.created_at >= args[0]);
          return { results: aggregateBy(recent, (v) => v.path, { limit: 10 }) };
        }
        throw new Error(`Unsupported mock D1 all SQL: ${normalized}`);
      },
    };
  }

  return {
    prepare(sql) {
      return makeStatement(sql);
    },
    _visits: visits,
    _leads: leads,
    _alertedSessions: alertedSessions,
  };
}
