import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format } from 'date-fns';

export default function ActivityAudit() {
  const [data, setData] = useState({ items: [], total: 0, page: 1 });

  async function load(page = 1) {
    const { data: d } = await api.get('/activity/all', { params: { page, limit: 30 } });
    setData(d);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Activity audit log</h1>
      <p style={{ color: 'var(--muted)' }}>Enterprise-style trace: logins, leave actions, and admin events.</p>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((row) => (
              <tr key={row._id}>
                <td style={{ whiteSpace: 'nowrap' }}>{format(new Date(row.createdAt), 'PPpp')}</td>
                <td>
                  {row.actorId?.name} <span style={{ color: 'var(--muted)' }}>({row.actorId?.role})</span>
                </td>
                <td>
                  <span className="badge badge-pending">{row.action}</span>
                </td>
                <td style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{row.details || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={data.page <= 1}
          onClick={() => load(data.page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={(data.page || 1) * 30 >= (data.total || 0)}
          onClick={() => load((data.page || 1) + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
