import { config } from '../config.js';

function clampScore(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * Adjust reliability when employee submits leave (before approval).
 */
export function scoreDeltaOnApply(advanceDays) {
  if (advanceDays >= config.plannedLeaveAdvanceDays) return 2;
  if (advanceDays < 2) return -4;
  if (advanceDays < 5) return -2;
  return 0;
}

export function applyReliabilityDelta(user, delta) {
  user.reliabilityScore = clampScore((user.reliabilityScore || 70) + delta);
}

export function scoreDeltaOnApprovalOutcome(wasAuto, conflict) {
  if (wasAuto) return 1;
  if (conflict) return 0;
  return 0;
}

export function scoreDeltaOnRejection() {
  return -1;
}
