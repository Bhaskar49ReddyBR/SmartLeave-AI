import { Router } from 'express';
import { ActivityLog } from '../models/ActivityLog.js';
import { authRequired, loadUser, requireRoles } from '../middleware/auth.js';

export const activityRouter = Router();
activityRouter.use(authRequired, loadUser);

activityRouter.get('/me', async (req, res) => {
  const items = await ActivityLog.find({ actorId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ items });
});

activityRouter.get('/all', requireRoles('hr_admin'), async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 40);
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ActivityLog.find()
      .populate('actorId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments(),
  ]);
  res.json({ items, total, page, limit });
});
