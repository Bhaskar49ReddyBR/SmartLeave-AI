import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format } from 'date-fns';

export default function Burnout() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/users/burnout-vulnerable').then((r) => setData(r.data));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Burnout / leave balance signals</h1>
      <p style={{ color: 'var(--muted)' }}>
        Employees with no approved leave in the last six months — candidates for wellbeing outreach.
      </p>
      {data?.checkedSince && (
        <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          Checked since {format(new Date(data.checkedSince), 'PP')}.
        </p>
      )}
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Team</th>
              <th>Last leave</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {data?.vulnerable?.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.team}</td>
                <td>{u.lastLeaveAt ? format(new Date(u.lastLeaveAt), 'PP') : 'Never recorded'}</td>
                <td>{u.reliabilityScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.vulnerable?.length && <p style={{ color: 'var(--muted)' }}>No users in this cohort.</p>}
      </div>
    </div>
  );
}
