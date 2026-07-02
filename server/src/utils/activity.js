import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity(actorId, action, opts = {}) {
  try {
    await ActivityLog.create({
      actorId,
      action,
      entityType: opts.entityType || '',
      entityId: opts.entityId || null,
      details: opts.details || '',
      ip: opts.ip || '',
    });
  } catch (e) {
    console.error('activity log failed', e.message);
  }
}

export function clientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || '';
}
