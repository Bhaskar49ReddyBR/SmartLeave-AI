import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Leave } from '../models/Leave.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { authRequired, loadUser, requireRoles } from '../middleware/auth.js';
import { countTeamOverlap, evaluateConflict } from '../services/conflictService.js';
import { buildLeaveRecommendation } from '../services/recommendationService.js';
import { shouldAutoApprove } from '../services/autoApprovalService.js';
import { fetchExternalAiInsight } from '../services/aiClient.js';
import {
  scoreDeltaOnApply,
  applyReliabilityDelta,
  scoreDeltaOnRejection,
} from '../services/gamificationService.js';
import { logActivity, clientIp } from '../utils/activity.js';
import { daysBetweenInclusive } from '../utils/dates.js';

export const leavesRouter = Router();
leavesRouter.use(authRequired, loadUser);

async function notify(userId, type, title, message, meta = {}) {
  await Notification.create({ userId, type, title, message, meta });
}

leavesRouter.post(
  '/',
  body('type').optional().isIn(['annual', 'sick', 'personal', 'other']),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  body('reason').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { type = 'annual', startDate, endDate, reason = '' } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return res.status(400).json({ message: 'endDate must be on or after startDate' });

    const user = req.user;
    const days = daysBetweenInclusive(start, end);
    const bal = user.leaveBalance?.[type] ?? 0;
    if (bal < days) return res.status(400).json({ message: 'Insufficient leave balance' });

    const teamOverlap = await countTeamOverlap(user.team, start, end, user._id);
    const { conflict, message: conflictMessage } = evaluateConflict(teamOverlap);

    const recommendation = await buildLeaveRecommendation(user, start, end);
    const aiInsight = await fetchExternalAiInsight({
      userId: user._id.toString(),
      team: user.team,
      department: user.department,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      reliabilityScore: user.reliabilityScore,
    });

    const auto = await shouldAutoApprove(user, type, start, end);
    let status = 'pending';
    let autoApproved = false;
    let approvedBy = null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const advanceDays = Math.ceil((start - today) / (24 * 60 * 60 * 1000));
    applyReliabilityDelta(user, scoreDeltaOnApply(advanceDays));

    if (auto.auto && !conflict) {
      status = 'approved';
      autoApproved = true;
      approvedBy = null;
      user.leaveBalance[type] = bal - days;
      if (!user.lastLeaveAt || start > user.lastLeaveAt) user.lastLeaveAt = end;
      await user.save();
    } else {
      await user.save();
    }

    const leave = await Leave.create({
      userId: user._id,
      type,
      startDate: start,
      endDate: end,
      reason,
      status,
      conflict,
      conflictMessage: conflict ? conflictMessage : '',
      autoApproved,
      approvedBy,
      recommendationSummary: recommendation.summary,
      aiInsight,
      teamSnapshot: user.team,
      departmentSnapshot: user.department,
    });

    await logActivity(user._id, autoApproved ? 'AUTO_APPROVED' : 'LEAVE_APPLIED', {
      entityType: 'Leave',
      entityId: leave._id,
      details: `${type} ${start.toDateString()}–${end.toDateString()} ${status}`,
      ip: clientIp(req),
    });

    if (autoApproved) {
      await notify(user._id, 'auto_approved', 'Leave auto-approved', `Your ${type} leave was auto-approved.`, {
        leaveId: leave._id,
      });
    } else {
      await notify(
        user._id,
        conflict ? 'conflict_warning' : 'leave_submitted',
        conflict ? 'Leave conflict flagged' : 'Leave submitted',
        conflict ? conflictMessage : 'Your request is pending manager approval.',
        { leaveId: leave._id }
      );
      if (user.managerId) {
        await notify(user.managerId, 'leave_pending_manager', 'New leave request', `${user.name} requested ${type} leave.`, { leaveId: leave._id, fromUserId: user._id });
      }
    }

    const populated = await Leave.findById(leave._id).populate('userId', 'name email team department');
    res.status(201).json({
      leave: populated,
      recommendation,
      conflict: { flagged: conflict, message: conflictMessage, teamOverlapPeak: teamOverlap },
      autoApproval: auto,
    });
  }
);

leavesRouter.get('/', async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const q = { userId: req.user._id };
  if (status) q.status = status;
  const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, parseInt(limit, 10) || 20);
  const items = await Leave.find(q).sort({ createdAt: -1 }).skip(skip).limit(Math.min(100, parseInt(limit, 10) || 20));
  const total = await Leave.countDocuments(q);
  res.json({ items, total });
});

leavesRouter.get('/team', requireRoles('manager', 'hr_admin'), async (req, res) => {
  const user = req.user;
  let filter = {};
  if (user.role === 'manager') {
    const teamMembers = await User.find({ managerId: user._id }).select('_id');
    const ids = teamMembers.map((u) => u._id);
    filter = { userId: { $in: ids } };
  }
  const items = await Leave.find({ ...filter, status: 'pending' })
    .populate('userId', 'name email team department reliabilityScore')
    .sort({ createdAt: -1 });
  res.json({ items });
});

leavesRouter.patch(
  '/:id/approve',
  requireRoles('manager', 'hr_admin'),
  param('id').isMongoId(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const leave = await Leave.findById(req.params.id).populate('userId');
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    const emp = leave.userId;
    if (req.user.role === 'manager' && emp.managerId?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your direct report' });
    }
    if (leave.status !== 'pending') return res.status(400).json({ message: 'Leave is not pending' });

    const days = daysBetweenInclusive(leave.startDate, leave.endDate);
    const u = await User.findById(emp._id);
    const bal = u.leaveBalance?.[leave.type] ?? 0;
    if (bal < days) return res.status(400).json({ message: 'Employee insufficient balance' });

    leave.status = 'approved';
    leave.approvedBy = req.user._id;
    await leave.save();

    u.leaveBalance[leave.type] = bal - days;
    if (!u.lastLeaveAt || leave.startDate > u.lastLeaveAt) u.lastLeaveAt = leave.endDate;
    await u.save();

    await logActivity(req.user._id, 'LEAVE_APPROVED', {
      entityType: 'Leave',
      entityId: leave._id,
      details: `Approved for ${u.name}`,
      ip: clientIp(req),
    });

    await notify(u._id, 'leave_approved', 'Leave approved', `Your ${leave.type} leave was approved.`, { leaveId: leave._id });
    res.json({ leave: await Leave.findById(leave._id).populate('userId', 'name email team') });
  }
);

leavesRouter.patch(
  '/:id/reject',
  requireRoles('manager', 'hr_admin'),
  param('id').isMongoId(),
  body('reason').optional().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const leave = await Leave.findById(req.params.id).populate('userId');
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    const emp = leave.userId;
    if (req.user.role === 'manager' && emp.managerId?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your direct report' });
    }
    if (leave.status !== 'pending') return res.status(400).json({ message: 'Leave is not pending' });

    leave.status = 'rejected';
    leave.approvedBy = req.user._id;
    await leave.save();

    const u = await User.findById(emp._id);
    applyReliabilityDelta(u, scoreDeltaOnRejection());
    await u.save();

    await logActivity(req.user._id, 'LEAVE_REJECTED', {
      entityType: 'Leave',
      entityId: leave._id,
      details: req.body.reason || '',
      ip: clientIp(req),
    });

    await notify(u._id, 'leave_rejected', 'Leave rejected', req.body.reason || 'Your leave request was rejected.', { leaveId: leave._id });
    res.json({ leave: await Leave.findById(leave._id).populate('userId', 'name email team') });
  }
);

leavesRouter.patch('/:id/cancel', param('id').isMongoId(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: 'Leave not found' });
  if (leave.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your leave' });
  }
  if (!['pending', 'approved'].includes(leave.status)) {
    return res.status(400).json({ message: 'Cannot cancel this leave' });
  }

  if (leave.status === 'approved') {
    const u = await User.findById(req.user._id);
    const days = daysBetweenInclusive(leave.startDate, leave.endDate);
    u.leaveBalance[leave.type] = (u.leaveBalance[leave.type] ?? 0) + days;
    await u.save();
  }

  leave.status = 'cancelled';
  await leave.save();

  await logActivity(req.user._id, 'LEAVE_CANCELLED', {
    entityType: 'Leave',
    entityId: leave._id,
    ip: clientIp(req),
  });

  res.json({ leave });
});

leavesRouter.post(
  '/preview-smart',
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const user = req.user;
    const teamOverlap = await countTeamOverlap(user.team, start, end, user._id);
    const { conflict, message } = evaluateConflict(teamOverlap);
    const recommendation = await buildLeaveRecommendation(user, start, end);
    const auto = await shouldAutoApprove(user, req.body.type || 'annual', start, end);
    res.json({
      conflict: { flagged: conflict, message, teamOverlapPeak: teamOverlap },
      recommendation,
      autoApproval: auto,
    });
  }
);
