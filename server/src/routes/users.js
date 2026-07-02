import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { Leave } from '../models/Leave.js';
import { authRequired, loadUser, requireRoles } from '../middleware/auth.js';
import { logActivity, clientIp } from '../utils/activity.js';

export const usersRouter = Router();
usersRouter.use(authRequired, loadUser);

usersRouter.get('/collaborators', async (req, res) => {
  const u = req.user;
  const peers = await User.find({
    _id: { $ne: u._id },
    $or: [{ team: u.team }, { department: u.department }],
  })
    .select('name email role team department')
    .sort({ name: 1 })
    .limit(200);
  res.json({ users: peers });
});

usersRouter.get('/leaderboard', async (req, res) => {
  const top = await User.find({ role: 'employee' })
    .sort({ reliabilityScore: -1 })
    .limit(20)
    .select('name team department reliabilityScore');
  const me = await User.findById(req.user._id).select('reliabilityScore name');
  res.json({ top, me });
});

/** Users who may need encouragement to take leave (no approved leave in 6 months). */
usersRouter.get('/burnout-vulnerable', requireRoles('manager', 'hr_admin'), async (req, res) => {
  const since = new Date();
  since.setMonth(since.getMonth() - 6);
  const recent = await Leave.find({ status: 'approved', endDate: { $gte: since } }).distinct('userId');
  const recentSet = new Set(recent.map((id) => id.toString()));

  let q = { role: 'employee' };
  if (req.user.role === 'manager') {
    q.managerId = req.user._id;
  }
  const candidates = await User.find(q).select('name email team department lastLeaveAt reliabilityScore');
  const vulnerable = candidates.filter((u) => !recentSet.has(u._id.toString()));
  res.json({ vulnerable, checkedSince: since });
});

usersRouter.get('/reports', requireRoles('manager', 'hr_admin'), async (req, res) => {
  const user = req.user;
  if (user.role === 'hr_admin') {
    const all = await User.find().select('name email role team department reliabilityScore managerId').sort({ name: 1 });
    return res.json({ users: all });
  }
  const reports = await User.find({ managerId: user._id }).select('name email team department reliabilityScore leaveBalance');
  res.json({ users: reports });
});

usersRouter.patch(
  '/:id/assign-manager',
  requireRoles('hr_admin'),
  param('id').isMongoId(),
  body('managerId').isMongoId(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const emp = await User.findById(req.params.id);
    if (!emp || emp.role !== 'employee') return res.status(404).json({ message: 'Employee not found' });
    const mgr = await User.findById(req.body.managerId);
    if (!mgr || mgr.role !== 'manager') return res.status(400).json({ message: 'Invalid manager' });

    emp.managerId = mgr._id;
    await emp.save();

    await logActivity(req.user._id, 'ROLE_ASSIGNED', {
      entityType: 'User',
      entityId: emp._id,
      details: `Assigned manager ${mgr.name}`,
      ip: clientIp(req),
    });

    res.json({ user: emp.toJSON() });
  }
);

usersRouter.patch(
  '/:id/role',
  requireRoles('hr_admin'),
  param('id').isMongoId(),
  body('role').isIn(['employee', 'manager', 'hr_admin']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'Not found' });
    u.role = req.body.role;
    await u.save();

    await logActivity(req.user._id, 'ROLE_ASSIGNED', {
      entityType: 'User',
      entityId: u._id,
      details: `Role set to ${u.role}`,
      ip: clientIp(req),
    });

    res.json({ user: u.toJSON() });
  }
);
