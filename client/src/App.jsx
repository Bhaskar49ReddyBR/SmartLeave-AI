import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ApplyLeave from './pages/ApplyLeave.jsx';
import LeaveHistory from './pages/LeaveHistory.jsx';
import CalendarHeatmap from './pages/CalendarHeatmap.jsx';
import Notifications from './pages/Notifications.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import ManagerQueue from './pages/ManagerQueue.jsx';
import ManagerAnalytics from './pages/ManagerAnalytics.jsx';
import HRAnalytics from './pages/HRAnalytics.jsx';
import ActivityAudit from './pages/ActivityAudit.jsx';
import HRUsers from './pages/HRUsers.jsx';
import Burnout from './pages/Burnout.jsx';
import Chat from './pages/Chat.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="apply" element={<ApplyLeave />} />
        <Route path="history" element={<LeaveHistory />} />
        <Route path="calendar" element={<CalendarHeatmap />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="approvals" element={<ManagerQueue />} />
        <Route path="manager-analytics" element={<ManagerAnalytics />} />
        <Route path="hr-analytics" element={<HRAnalytics />} />
        <Route path="audit" element={<ActivityAudit />} />
        <Route path="hr-users" element={<HRUsers />} />
        <Route path="burnout" element={<Burnout />} />
        <Route path="chat" element={<Chat />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
