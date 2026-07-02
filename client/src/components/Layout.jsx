import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          Smart<span>Leave</span> AI
        </div>
        <NavLink to="/" end className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/apply" className={linkClass}>
          Apply leave
        </NavLink>
        <NavLink to="/history" className={linkClass}>
          My leaves
        </NavLink>
        <NavLink to="/calendar" className={linkClass}>
          Team calendar
        </NavLink>
        <NavLink to="/notifications" className={linkClass}>
          Notifications
        </NavLink>
        <NavLink to="/leaderboard" className={linkClass}>
          Leaderboard
        </NavLink>
        {(user?.role === 'manager' || user?.role === 'hr_admin') && (
          <>
            <NavLink to="/approvals" className={linkClass}>
              Approvals
            </NavLink>
            <NavLink to="/manager-analytics" className={linkClass}>
              Team analytics
            </NavLink>
          </>
        )}
        {user?.role === 'hr_admin' && (
          <>
            <NavLink to="/hr-analytics" className={linkClass}>
              HR analytics
            </NavLink>
            <NavLink to="/audit" className={linkClass}>
              Activity audit
            </NavLink>
            <NavLink to="/hr-users" className={linkClass}>
              Users & managers
            </NavLink>
            <NavLink to="/burnout" className={linkClass}>
              Burnout signals
            </NavLink>
          </>
        )}
        <NavLink to="/chat" className={linkClass}>
          Team chat
        </NavLink>
        <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', padding: '0 0.75rem' }}>
            {user?.name}
            <br />
            <span style={{ textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: '0.5rem' }}
            onClick={() => {
              logout();
              nav('/login');
            }}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
