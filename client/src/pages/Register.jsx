import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiErrorMessage } from '../utils/apiErrors.js';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: 'General',
    team: 'Team A',
  });
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await register(form);
      nav('/', { replace: true });
    } catch (ex) {
      setErr(getApiErrorMessage(ex, 'Could not register.'));
    }
  }

  return (
    <div className="main" style={{ maxWidth: 440, marginTop: '3rem' }}>
      <div className="brand" style={{ marginBottom: '1.5rem' }}>
        Smart<span>Leave</span> AI
      </div>
      <div className="card">
        <h2>Create account</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 0 }}>
          First user in the database becomes HR admin; others join as employees.
        </p>
        <form onSubmit={onSubmit}>
          <label className="label">Name</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <label className="label" style={{ marginTop: '0.75rem' }}>
            Email
          </label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <label className="label" style={{ marginTop: '0.75rem' }}>
            Password (min 6)
          </label>
          <input
            className="input"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            minLength={6}
            required
          />
          <div className="grid-2" style={{ marginTop: '0.75rem' }}>
            <div>
              <label className="label">Department</label>
              <input
                className="input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Team</label>
              <input className="input" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} />
            </div>
          </div>
          {err && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{err}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Register
          </button>
        </form>
        <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
