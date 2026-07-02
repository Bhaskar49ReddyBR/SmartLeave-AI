import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.js';
import { leavesRouter } from './routes/leaves.js';
import { notificationsRouter } from './routes/notifications.js';
import { analyticsRouter } from './routes/analytics.js';
import { calendarRouter } from './routes/calendar.js';
import { usersRouter } from './routes/users.js';
import { activityRouter } from './routes/activity.js';
import { chatRouter } from './routes/chat.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'smartleave-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/leaves', leavesRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/calendar', calendarRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/activity', activityRouter);
  app.use('/api/chat', chatRouter);

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  });

  return app;
}
