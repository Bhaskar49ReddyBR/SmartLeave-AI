import { config } from '../config.js';

/**
 * Calls optional Python microservice if AI_SERVICE_URL is set.
 */
export async function fetchExternalAiInsight(payload) {
  const base = config.aiServiceUrl?.replace(/\/$/, '');
  if (!base) return null;
  try {
    const res = await fetch(`${base}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
