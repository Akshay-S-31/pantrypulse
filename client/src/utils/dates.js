// Expiry dates are calendar days in UTC, the same rule the API uses.
const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-01-31" for today plus `days`, the format <input type="date"> needs.
export function isoDay(days = 0) {
  return new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysUntil(date) {
  return Math.round((new Date(date.slice(0, 10)) - new Date(isoDay())) / DAY_MS);
}

export function formatDay(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
