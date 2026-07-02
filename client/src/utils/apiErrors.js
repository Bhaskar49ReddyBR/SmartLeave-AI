/**
 * Human-readable message for failed API calls (network, validation, etc.).
 */
export function getApiErrorMessage(err, fallback = 'Something went wrong.') {
  if (!err?.response) {
    return (
      'Cannot reach the API server. Fix: (1) Start MongoDB — from the project folder run: docker compose up mongo -d ' +
      '(Docker Desktop must be running). (2) In server/, run: npm run setup-env if you have no .env yet. ' +
      '(3) Start the API: cd server && npm run dev. (4) Keep the UI on npm run dev in client (port 5173). ' +
      'Alternative: use MongoDB Atlas — put your connection string in server/.env as MONGODB_URI.'
    );
  }

  const d = err.response.data;
  if (Array.isArray(d?.errors) && d.errors.length) {
    return d.errors.map((e) => e.msg || e.message || JSON.stringify(e)).join(' ');
  }
  if (typeof d?.message === 'string') return d.message;
  return fallback;
}
