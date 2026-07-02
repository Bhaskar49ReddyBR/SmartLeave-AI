import React, { useState } from 'react';
import api from '../api.js';
import { useNavigate } from 'react-router-dom';

export default function ApplyLeave() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    type: 'annual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  async function runPreview() {
    setMsg('');
    try {
      const { data } = await api.post('/leaves/preview-smart', {
        startDate: form.startDate,
        endDate: form.endDate,
        type: form.type,
      });
      setPreview(data);
    } catch (e) {
      setPreview(null);
      setMsg(e.response?.data?.message || 'Preview failed');
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const { data } = await api.post('/leaves', form);
      const auto = data.leave?.status === 'approved' && data.leave?.autoApproved;
      setMsg(
        auto
          ? 'Leave was auto-approved based on policy.'
          : data.conflict?.flagged
            ? 'Submitted with conflict flag — your manager was notified.'
            : 'Leave submitted for approval.'
      );
      setPreview(null);
      nav('/history', { replace: true });
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not submit');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Apply for leave</h1>
      <p style={{ color: 'var(--muted)' }}>Smart preview checks overlap, balance, and auto-approval eligibility.</p>

      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="grid-2">
            <div>
              <label className="label">Type</label>
              <select
                className="input"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="annual">Annual</option>
                <option value="sick">Sick</option>
                <option value="personal">Personal</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div />
            <div>
              <label className="label">Start</label>
              <input
                className="input"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">End</label>
              <input
                className="input"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </div>
          </div>
          <label className="label" style={{ marginTop: '0.75rem' }}>
            Reason
          </label>
          <textarea
            className="input"
            rows={3}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            style={{ resize: 'vertical' }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost" onClick={runPreview} disabled={!form.startDate || !form.endDate}>
              Run smart preview
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
        {msg && <p style={{ marginTop: '1rem', color: 'var(--warning)' }}>{msg}</p>}
      </div>

      {preview && (
        <div className="card">
          <h2>Smart analysis</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{preview.recommendation?.summary}</p>
          <ul style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            {preview.recommendation?.tips?.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
          <p>
            <strong>Conflict:</strong>{' '}
            {preview.conflict?.flagged ? (
              <span style={{ color: 'var(--danger)' }}>{preview.conflict.message}</span>
            ) : (
              <span style={{ color: 'var(--success)' }}>Within team threshold</span>
            )}
          </p>
          <p>
            <strong>Auto-approval:</strong>{' '}
            {preview.autoApproval?.auto ? (
              <span style={{ color: 'var(--success)' }}>Likely yes — {preview.autoApproval.reason}</span>
            ) : (
              <span style={{ color: 'var(--muted)' }}>No — {preview.autoApproval?.reason}</span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
