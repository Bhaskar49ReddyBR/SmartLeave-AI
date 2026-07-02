import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { format } from 'date-fns';

export default function Chat() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [peerId, setPeerId] = useState('');
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');

  useEffect(() => {
    api
      .get('/users/collaborators')
      .then((r) => setUsers(r.data.users || []))
      .catch(() => setUsers([]));
  }, [user?._id]);

  useEffect(() => {
    if (!peerId) {
      setMessages([]);
      return;
    }
    const fetchMessages = () => {
      api.get(`/chat/with/${peerId}`).then((r) => setMessages(r.data.items || []));
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [peerId]);

  async function send(e) {
    e.preventDefault();
    if (!peerId || !body.trim()) return;
    await api.post('/chat', { toUserId: peerId, body: body.trim() });
    setBody('');
    const { data } = await api.get(`/chat/with/${peerId}`);
    setMessages(data.items || []);
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Team collaboration</h1>
      <p style={{ color: 'var(--muted)' }}>Lightweight messaging for coverage asks and leave swaps.</p>

      <div className="card" style={{ maxWidth: 640 }}>
        <label className="label">Teammate</label>
        <select className="input" value={peerId} onChange={(e) => setPeerId(e.target.value)}>
          <option value="">Select…</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.role})
            </option>
          ))}
        </select>

        <div style={{ marginTop: '1rem', minHeight: 200, maxHeight: 360, overflowY: 'auto', padding: '0.5rem 0' }}>
          {messages.map((m) => {
            const mine = String(m.fromUserId?._id || m.fromUserId) === String(user?._id);
            return (
              <div
                key={m._id}
                style={{
                  textAlign: mine ? 'right' : 'left',
                  marginBottom: '0.65rem',
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    background: mine ? 'rgba(61,139,253,0.2)' : 'var(--surface2)',
                    border: '1px solid var(--border)',
                    padding: '0.45rem 0.65rem',
                    borderRadius: 10,
                    maxWidth: '85%',
                  }}
                >
                  {m.body}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{format(new Date(m.createdAt), 'Pp')}</div>
              </div>
            );
          })}
        </div>

        <form onSubmit={send} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <input
            className="input"
            placeholder="Message…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={!peerId}
          />
          <button type="submit" className="btn btn-primary" disabled={!peerId}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
