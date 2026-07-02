import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Leaderboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/users/leaderboard').then((r) => setData(r.data));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Reliability leaderboard</h1>
      <p style={{ color: 'var(--muted)' }}>Top employees by reliability score — gamified nudge toward responsible planning.</p>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Team</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {data?.top?.map((u, i) => (
              <tr key={u._id}>
                <td>{i + 1}</td>
                <td>
                  {u.name}
                  {String(user?._id) === String(u._id) && ' (you)'}
                </td>
                <td>{u.team}</td>
                <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{u.reliabilityScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data?.me && (
        <div className="card">
          <h2>Your standing</h2>
          <p style={{ margin: 0 }}>
            {data.me.name} — <strong>{data.me.reliabilityScore}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
