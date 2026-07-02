import { Router } from 'express';
import { Leave } from '../models/Leave.js';
import { User } from '../models/User.js';
import { authRequired, loadUser, requireRoles } from '../middleware/auth.js';
import { eachDayInRange } from '../utils/dates.js';

export const calendarRouter = Router();
calendarRouter.use(authRequired, loadUser);

/**
 * Heatmap: for each day in range, count how many distinct users have approved/pending leave.
 */
calendarRouter.get('/heatmap', async (req, res) => {
  const { from, to, team } = req.query;
  if (!from || !to) return res.status(400).json({ message: 'from and to (ISO dates) required' });

  const fromD = new Date(from);
  const toD = new Date(to);
  const user = req.user;

  let teamFilter = {};
  if (user.role === 'employee') {
    teamFilter = { teamSnapshot: user.team };
  } else if (user.role === 'manager') {
    const reports = await User.find({ managerId: user._id }).select('team');
    const teams = [...new Set(reports.map((r) => r.team))];
    teamFilter = { teamSnapshot: { $in: teams.length ? teams : [user.team] } };
  } else if (team) {
    teamFilter = { teamSnapshot: team };
  }

  const leaves = await Leave.find({
    ...teamFilter,
    status: { $in: ['pending', 'approved'] },
    startDate: { $lte: toD },
    endDate: { $gte: fromD },
  }).select('userId startDate endDate status teamSnapshot');

  const days = eachDayInRange(fromD, toD);
  const heat = days.map((day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    const onLeave = new Set();
    for (const L of leaves) {
      if (L.startDate <= dayEnd && L.endDate >= dayStart) onLeave.add(L.userId.toString());
    }
    const count = onLeave.size;
    let level = 'low';
    if (count >= 5) level = 'high';
    else if (count >= 3) level = 'medium';
    return { date: dayStart.toISOString().slice(0, 10), count, level };
  });

  res.json({ heat, leaves });
});

calendarRouter.get('/teams', requireRoles('manager', 'hr_admin'), async (req, res) => {
  const teams = await User.distinct('team');
  res.json({ teams });
});
