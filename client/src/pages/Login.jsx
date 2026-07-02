import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiErrorMessage } from '../utils/apiErrors.js';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await login(email, password);
      nav('/', { replace: true });
    } catch (ex) {
      if (ex?.response?.status === 401) {
        setErr('Invalid email or password.');
      } else {
        setErr(getApiErrorMessage(ex, 'Sign-in failed.'));
      }
    }
  }

  return (
    <div className="main" style={{ maxWidth: 400, marginTop: '4rem' }}>
      <div className="brand" style={{ marginBottom: '1.5rem' }}>
        Smart<span>Leave</span> AI
      </div>
      <div className="card">
        <h2>Sign in</h2>
        <form onSubmit={onSubmit}>
          <label className="label">Email</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label className="label" style={{ marginTop: '0.75rem' }}>
            Password
          </label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {err && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{err}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Continue
          </button>
        </form>
        <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.45 }}>
          Demo (after <code style={{ fontSize: '0.8em' }}>npm run seed</code> in server):{' '}
          <strong>hr@smartleave.demo</strong> / <strong>Demo123!</strong>
        </p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
          No account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
