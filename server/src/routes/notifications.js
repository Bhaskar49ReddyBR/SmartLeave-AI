import { Router } from 'express';
import { Notification } from '../models/Notification.js';
import { authRequired, loadUser } from '../middleware/auth.js';
import { logActivity, clientIp } from '../utils/activity.js';

export const notificationsRouter = Router();
notificationsRouter.use(authRequired, loadUser);

notificationsRouter.get('/', async (req, res) => {
  const items = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ items });
});

notificationsRouter.patch('/:id/read', async (req, res) => {
  const n = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
  if (!n) return res.status(404).json({ message: 'Not found' });
  n.read = true;
  await n.save();
  await logActivity(req.user._id, 'NOTIFICATION_READ', {
    entityType: 'Notification',
    entityId: n._id,
    ip: clientIp(req),
  });
  res.json({ notification: n });
});

notificationsRouter.post('/read-all', async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, read: false }, { $set: { read: true } });
  res.json({ ok: true });
});
