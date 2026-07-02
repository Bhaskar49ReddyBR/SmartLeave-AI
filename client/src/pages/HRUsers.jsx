import React, { useEffect, useState } from 'react';
import api from '../api.js';

export default function HRUsers() {
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);

  async function load() {
    const { data } = await api.get('/users/reports');
    const list = data.users || [];
    setUsers(list);
    setManagers(list.filter((u) => u.role === 'manager'));
  }

  useEffect(() => {
    load();
  }, []);

  async function assignManager(empId, managerId) {
    await api.patch(`/users/${empId}/assign-manager`, { managerId });
    load();
  }

  async function setRole(userId, role) {
    await api.patch(`/users/${userId}/role`, { role });
    load();
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Users & managers</h1>
      <p style={{ color: 'var(--muted)' }}>Assign reporting lines so managers receive approval notifications.</p>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Team</th>
              <th>Assign manager</th>
              <th>Promote</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td style={{ fontSize: '0.85rem' }}>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.team}</td>
                <td>
                  {u.role === 'employee' ? (
                    <select
                      className="input"
                      style={{ minWidth: 160 }}
                      value={u.managerId ? String(u.managerId) : ''}
                      onChange={(e) => assignManager(u._id, e.target.value)}
                    >
                      <option value="">—</option>
                      {managers.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <select
                    className="input"
                    style={{ minWidth: 120 }}
                    value={u.role}
                    onChange={(e) => setRole(u._id, e.target.value)}
                  >
                    <option value="employee">employee</option>
                    <option value="manager">manager</option>
                    <option value="hr_admin">hr_admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
