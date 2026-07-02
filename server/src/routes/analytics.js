import { Router } from 'express';
import { Leave } from '../models/Leave.js';
import { User } from '../models/User.js';
import { authRequired, loadUser, requireRoles } from '../middleware/auth.js';

export const analyticsRouter = Router();
analyticsRouter.use(authRequired, loadUser);

analyticsRouter.get('/employee', async (req, res) => {
  const uid = req.user._id;
  const byStatus = await Leave.aggregate([
    { $match: { userId: uid } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const upcoming = await Leave.find({
    userId: uid,
    status: 'approved',
    startDate: { $gte: new Date() },
  })
    .sort({ startDate: 1 })
    .limit(5);

  res.json({
    leaveBalance: req.user.leaveBalance,
    reliabilityScore: req.user.reliabilityScore,
    byStatus,
    upcoming,
  });
});

analyticsRouter.get('/manager', requireRoles('manager', 'hr_admin'), async (req, res) => {
  const user = req.user;
  let userFilter = {};
  if (user.role === 'manager') {
    const reports = await User.find({ managerId: user._id }).select('_id team');
    const ids = reports.map((r) => r._id);
    userFilter = { userId: { $in: ids } };
  }

  const pending = await Leave.countDocuments({ ...userFilter, status: 'pending' });
  const approvedThisMonth = await Leave.countDocuments({
    ...userFilter,
    status: 'approved',
    updatedAt: {
      $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    },
  });

  const monthly = await Leave.aggregate([
    { $match: { ...userFilter, status: 'approved' } },
    {
      $group: {
        _id: { y: { $year: '$startDate' }, m: { $month: '$startDate' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
    { $limit: 12 },
  ]);

  res.json({ pending, approvedThisMonth, monthlyTrend: monthly });
});

analyticsRouter.get('/hr', requireRoles('hr_admin'), async (req, res) => {
  const byDept = await Leave.aggregate([
    { $match: { status: { $in: ['approved', 'pending'] } } },
    { $group: { _id: '$departmentSnapshot', count: { $sum: 1 } } },
  ]);
  const byTeam = await Leave.aggregate([
    { $match: { status: { $in: ['approved', 'pending'] } } },
    { $group: { _id: '$teamSnapshot', count: { $sum: 1 } } },
  ]);
  const headcount = await User.countDocuments();
  const roleBreakdown = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);

  res.json({ byDept, byTeam, headcount, roleBreakdown });
});
