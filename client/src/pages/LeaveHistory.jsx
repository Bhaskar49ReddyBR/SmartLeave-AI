import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format } from 'date-fns';

function badgeClass(status) {
  if (status === 'pending') return 'badge badge-pending';
  if (status === 'approved') return 'badge badge-approved';
  if (status === 'rejected') return 'badge badge-rejected';
  return 'badge badge-cancelled';
}

export default function LeaveHistory() {
  const [items, setItems] = useState([]);

  async function load() {
    const { data } = await api.get('/leaves');
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id) {
    if (!confirm('Cancel this leave?')) return;
    await api.patch(`/leaves/${id}/cancel`);
    load();
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My leave history</h1>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Dates</th>
              <th>Status</th>
              <th>Conflict</th>
              <th>Auto</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((L) => (
              <tr key={L._id}>
                <td>{L.type}</td>
                <td>
                  {format(new Date(L.startDate), 'MMM d')} – {format(new Date(L.endDate), 'MMM d, yyyy')}
                </td>
                <td>
                  <span className={badgeClass(L.status)}>{L.status}</span>
                </td>
                <td>{L.conflict ? 'Yes' : '—'}</td>
                <td>{L.autoApproved ? 'Yes' : '—'}</td>
                <td>
                  {(L.status === 'pending' || L.status === 'approved') && (
                    <button type="button" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem' }} onClick={() => cancel(L._id)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <p style={{ color: 'var(--muted)' }}>No requests yet.</p>}
      </div>
    </div>
  );
}
