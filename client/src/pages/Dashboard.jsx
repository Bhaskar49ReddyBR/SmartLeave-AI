import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/employee').then((r) => setData(r.data)).catch(() => setData(null));
  }, []);

  const bal = data?.leaveBalance || user?.leaveBalance;

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Welcome, {user?.name}</h1>
      <p style={{ color: 'var(--muted)', marginTop: 0 }}>
        Intelligent leave decisions — conflict-aware scheduling, auto-approval when safe, and reliability insights.
      </p>

      <div className="grid-2">
        <div className="card">
          <h2>Leave balance</h2>
          {bal && (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--muted)' }}>
              <li>Annual: {bal.annual}</li>
              <li>Sick: {bal.sick}</li>
              <li>Personal: {bal.personal}</li>
              <li>Other: {bal.other ?? '—'}</li>
            </ul>
          )}
          <Link to="/apply" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Apply for leave
          </Link>
        </div>
        <div className="card">
          <h2>Reliability score</h2>
          <p style={{ fontSize: '2rem', fontWeight: 700, margin: 0, color: 'var(--accent)' }}>
            {data?.reliabilityScore ?? user?.reliabilityScore ?? '—'}
          </p>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Planned requests and smooth approvals improve your score; last-minute patterns reduce it.
          </p>
          <Link to="/leaderboard">View leaderboard →</Link>
        </div>
      </div>

      <div className="card">
        <h2>Upcoming approved leave</h2>
        {!data?.upcoming?.length && <p style={{ color: 'var(--muted)' }}>None scheduled.</p>}
        <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
          {data?.upcoming?.map((L) => (
            <li key={L._id}>
              {format(new Date(L.startDate), 'MMM d')} – {format(new Date(L.endDate), 'MMM d, yyyy')} ({L.type})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
