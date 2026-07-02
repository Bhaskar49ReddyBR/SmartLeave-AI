import { Leave } from '../models/Leave.js';
import { config } from '../config.js';
import { eachDayInRange } from '../utils/dates.js';

/** Approved or pending leaves that overlap date range for same team (excluding userId) */
export async function countTeamOverlap(team, startDate, endDate, excludeUserId) {
  if (!team) return 0;
  const days = eachDayInRange(startDate, endDate);
  let maxSameDay = 0;
  for (const day of days) {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const count = await Leave.countDocuments({
      teamSnapshot: team,
      userId: { $ne: excludeUserId },
      status: { $in: ['pending', 'approved'] },
      startDate: { $lte: dayEnd },
      endDate: { $gte: dayStart },
    });
    if (count > maxSameDay) maxSameDay = count;
  }
  return maxSameDay;
}

export function evaluateConflict(teamOverlapCount) {
  const threshold = config.conflictTeamThreshold;
  if (teamOverlapCount >= threshold) {
    return {
      conflict: true,
      message: `Team already has ${teamOverlapCount} member(s) on leave on overlapping days (threshold ${threshold}). Manager review required.`,
    };
  }
  return { conflict: false, message: '' };
}
