import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { format } from 'date-fns';

export default function Notifications() {
  const [items, setItems] = useState([]);

  async function load() {
    const { data } = await api.get('/notifications');
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    await api.patch(`/notifications/${id}/read`);
    load();
  }

  async function readAll() {
    await api.post('/notifications/read-all');
    load();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Notifications</h1>
        <button type="button" className="btn btn-ghost" onClick={readAll}>
          Mark all read
        </button>
      </div>
      <div className="card">
        {!items.length && <p style={{ color: 'var(--muted)' }}>You are all caught up.</p>}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {items.map((n) => (
            <li
              key={n._id}
              style={{
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--border)',
                opacity: n.read ? 0.65 : 1,
              }}
            >
              <div style={{ fontWeight: 600 }}>{n.title}</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{n.message}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                {format(new Date(n.createdAt), 'PPp')}
              </div>
              {!n.read && (
                <button type="button" className="btn btn-ghost" style={{ marginTop: '0.35rem' }} onClick={() => markRead(n._id)}>
                  Mark read
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
