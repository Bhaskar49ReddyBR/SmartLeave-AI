import { config } from '../config.js';
import { evaluateConflict } from './conflictService.js';
import { countTeamOverlap } from './conflictService.js';
import { daysBetweenInclusive } from '../utils/dates.js';

export async function shouldAutoApprove(user, leaveType, startDate, endDate) {
  const overlap = await countTeamOverlap(user.team, startDate, endDate, user._id);
  const { conflict } = evaluateConflict(overlap);
  if (conflict) {
    return { auto: false, reason: 'Team conflict threshold exceeded' };
  }

  if (user.reliabilityScore < config.autoApproveMinReliability) {
    return { auto: false, reason: `Reliability score below ${config.autoApproveMinReliability}` };
  }

  const days = daysBetweenInclusive(startDate, endDate);
  const balance = user.leaveBalance?.[leaveType] ?? user.leaveBalance?.annual ?? 0;
  if (balance < days) {
    return { auto: false, reason: 'Insufficient leave balance for requested days' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const advance = Math.ceil((new Date(startDate) - today) / (24 * 60 * 60 * 1000));
  if (advance < 1) {
    return { auto: false, reason: 'Same-day or past start not auto-approved' };
  }

  return { auto: true, reason: 'No conflict, sufficient balance, reliability threshold met' };
}
