import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function HRAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/hr').then((r) => setData(r.data));
  }, []);

  const dept = data?.byDept?.map((r) => ({ name: r._id || 'Unknown', count: r.count })) || [];
  const roles = data?.roleBreakdown?.map((r) => ({ name: r._id, count: r.count })) || [];

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>HR analytics</h1>
      <p style={{ color: 'var(--muted)' }}>Cross-department leave activity and workforce composition.</p>

      <div className="card">
        <h2>Headcount</h2>
        <p style={{ fontSize: '2rem', margin: 0 }}>{data?.headcount ?? '—'}</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Leaves by department</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={dept}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" />
                <XAxis dataKey="name" stroke="#8b9cb3" tick={{ fontSize: 11 }} />
                <YAxis stroke="#8b9cb3" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#141a22', border: '1px solid #2a3544' }} />
                <Bar dataKey="count" fill="#3d8bfd" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h2>Users by role</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={roles}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" />
                <XAxis dataKey="name" stroke="#8b9cb3" tick={{ fontSize: 11 }} />
                <YAxis stroke="#8b9cb3" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#141a22', border: '1px solid #2a3544' }} />
                <Bar dataKey="count" fill="#34d399" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
