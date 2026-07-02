import { eachDayInRange, isWeekend, daysBetweenInclusive } from '../utils/dates.js';
import { countTeamOverlap } from './conflictService.js';
import { config } from '../config.js';

/** Simple static holidays (extend via env or DB in production) */
const STATIC_HOLIDAYS = [
  '01-01',
  '12-25',
  '07-04',
];

function md(d) {
  const x = new Date(d);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${m}-${day}`;
}

/**
 * Rule-based "AI" recommendations for leave window.
 */
export async function buildLeaveRecommendation(user, startDate, endDate) {
  const tips = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const advanceDays = Math.ceil((start - today) / (24 * 60 * 60 * 1000));

  if (advanceDays >= config.plannedLeaveAdvanceDays) {
    tips.push(`Planned ${advanceDays} days in advance — positive for reliability score.`);
  } else if (advanceDays < 3) {
    tips.push('Short notice may reduce reliability score; consider requesting further-out dates if possible.');
  }

  const span = eachDayInRange(start, end);
  const weekendDays = span.filter(isWeekend).length;
  if (weekendDays > 0) {
    tips.push(`${weekendDays} weekend day(s) in range — workload impact is usually lower on adjacent weekdays.`);
  }

  for (const d of span) {
    if (STATIC_HOLIDAYS.includes(md(d))) {
      tips.push(`Range includes a common holiday (${md(d)}); verify with your org calendar.`);
      break;
    }
  }

  const overlap = await countTeamOverlap(user.team, start, end, user._id);
  const nearThreshold = overlap >= config.conflictTeamThreshold - 1;
  if (overlap > 0) {
    tips.push(`${overlap} teammate(s) already have overlapping pending/approved leave.`);
  }
  if (nearThreshold && overlap < config.conflictTeamThreshold) {
    tips.push('Team is close to conflict threshold — shifting by a few days may avoid manager escalation.');
  }

  const lowImpact =
    overlap === 0 && advanceDays >= config.plannedLeaveAdvanceDays ? 'Low team overlap; good candidate for smooth approval.' : '';

  if (lowImpact) tips.push(lowImpact);

  const burnoutGapMonths = user.lastLeaveAt
    ? (today - new Date(user.lastLeaveAt)) / (30 * 24 * 60 * 60 * 1000)
    : 12;
  if (!user.lastLeaveAt || burnoutGapMonths > 6) {
    tips.push('You have not recorded leave recently — taking time off supports sustainable performance.');
  }

  return {
    summary: tips.join(' '),
    tips,
    metrics: {
      advanceDays,
      teamOverlapPeak: overlap,
      workingDaysRequested: daysBetweenInclusive(start, end),
    },
  };
}
