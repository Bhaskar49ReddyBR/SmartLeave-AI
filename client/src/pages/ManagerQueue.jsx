import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format } from 'date-fns';

export default function ManagerQueue() {
  const [items, setItems] = useState([]);

  async function load() {
    const { data } = await api.get('/leaves/team');
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id) {
    await api.patch(`/leaves/${id}/approve`);
    load();
  }

  async function reject(id) {
    const reason = prompt('Reason (optional)') || '';
    await api.patch(`/leaves/${id}/reject`, { reason });
    load();
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Pending approvals</h1>
      <p style={{ color: 'var(--muted)' }}>Requests from your team (managers) or organization (HR).</p>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Type</th>
              <th>Dates</th>
              <th>Conflict</th>
              <th>Reliability</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((L) => (
              <tr key={L._id}>
                <td>{L.userId?.name}</td>
                <td>{L.type}</td>
                <td>
                  {format(new Date(L.startDate), 'MMM d')} – {format(new Date(L.endDate), 'MMM d')}
                </td>
                <td>{L.conflict ? <span style={{ color: 'var(--danger)' }}>Yes</span> : '—'}</td>
                <td>{L.userId?.reliabilityScore ?? '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button type="button" className="btn btn-success" style={{ marginRight: 6 }} onClick={() => approve(L._id)}>
                    Approve
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => reject(L._id)}>
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <p style={{ color: 'var(--muted)' }}>No pending requests.</p>}
      </div>
    </div>
  );
}
