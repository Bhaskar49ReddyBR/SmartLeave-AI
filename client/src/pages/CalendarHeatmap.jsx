import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format, startOfMonth, endOfMonth, addMonths } from 'date-fns';

function cellClass(level) {
  if (level === 'high') return 'heat-high';
  if (level === 'medium') return 'heat-med';
  return 'heat-low';
}

export default function CalendarHeatmap() {
  const [month, setMonth] = useState(() => new Date());
  const [heat, setHeat] = useState([]);
  const [team, setTeam] = useState('');
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    api
      .get('/calendar/teams')
      .then((r) => setTeams(r.data.teams || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const from = startOfMonth(month);
    const to = endOfMonth(month);
    const params = { from: from.toISOString(), to: to.toISOString() };
    if (team) params.team = team;
    api.get('/calendar/heatmap', { params }).then((r) => setHeat(r.data.heat || []));
  }, [month, team]);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Team calendar heatmap</h1>
      <p style={{ color: 'var(--muted)' }}>
        Green: lower simultaneous leave load. Amber/red: more teammates overlapping — plan around these peaks.
      </p>

      <div className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label className="label">Month</label>
          <input
            className="input"
            type="month"
            value={format(month, 'yyyy-MM')}
            onChange={(e) => setMonth(new Date(e.target.value + '-01'))}
          />
        </div>
        {teams.length > 0 && (
          <div>
            <label className="label">Team (HR)</label>
            <select className="input" value={team} onChange={(e) => setTeam(e.target.value)}>
              <option value="">All / default scope</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => setMonth((m) => addMonths(m, -1))}>
          Prev
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setMonth((m) => addMonths(m, 1))}>
          Next
        </button>
      </div>

      <div className="card">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))',
            gap: 6,
          }}
        >
          {heat.map((h) => (
            <div
              key={h.date}
              title={`${h.date}: ${h.count} on leave`}
              className={cellClass(h.level)}
              style={{
                borderRadius: 6,
                padding: '0.5rem 0',
                textAlign: 'center',
                fontSize: '0.7rem',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontWeight: 700 }}>{h.date.slice(8)}</div>
              <div style={{ color: 'var(--muted)' }}>{h.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
