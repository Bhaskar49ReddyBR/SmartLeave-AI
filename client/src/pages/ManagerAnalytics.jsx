import React, { useEffect, useState } from 'react';
import api from '../api.js';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function ManagerAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/manager').then((r) => setData(r.data));
  }, []);

  const chartData =
    data?.monthlyTrend?.map((row) => ({
      label: `${row._id.y}-${String(row._id.m).padStart(2, '0')}`,
      count: row.count,
    })) || [];

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Team analytics</h1>
      <div className="grid-2">
        <div className="card">
          <h2>Pipeline</h2>
          <p style={{ fontSize: '2rem', margin: 0 }}>{data?.pending ?? '—'}</p>
          <p style={{ color: 'var(--muted)' }}>Pending approvals</p>
        </div>
        <div className="card">
          <h2>This month</h2>
          <p style={{ fontSize: '2rem', margin: 0 }}>{data?.approvedThisMonth ?? '—'}</p>
          <p style={{ color: 'var(--muted)' }}>Approved leaves (by update time)</p>
        </div>
      </div>
      <div className="card">
        <h2>Monthly approved volume</h2>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a3544" />
              <XAxis dataKey="label" stroke="#8b9cb3" tick={{ fontSize: 11 }} />
              <YAxis stroke="#8b9cb3" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#141a22', border: '1px solid #2a3544' }}
                labelStyle={{ color: '#e8edf4' }}
              />
              <Line type="monotone" dataKey="count" stroke="#3d8bfd" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
