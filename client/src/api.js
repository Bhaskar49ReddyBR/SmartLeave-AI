import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('smartleave_token', token);
  } else {
    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem('smartleave_token');
  }
}

const existing = localStorage.getItem('smartleave_token');
if (existing) api.defaults.headers.common.Authorization = `Bearer ${existing}`;

export default api;
