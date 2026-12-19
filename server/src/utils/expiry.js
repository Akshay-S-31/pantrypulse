// The single place that defines what "expired" and "expiring soon" mean.
// Expiry dates are calendar days stored as midnight UTC, so "today" is also the UTC day.

const DAY_MS = 24 * 60 * 60 * 1000;

export const EXPIRING_SOON_DAYS = 3;
export const STATUSES = ['fresh', 'expiring_soon', 'expired'];

export function startOfDay(date = new Date()) {
  const day = new Date(date);
  day.setUTCHours(0, 0, 0, 0);
  return day;
}

export function daysFromToday(days) {
  return new Date(startOfDay().getTime() + days * DAY_MS);
}

export function getStatus(expiryDate) {
  if (expiryDate < startOfDay()) return 'expired';
  if (expiryDate <= daysFromToday(EXPIRING_SOON_DAYS)) return 'expiring_soon';
  return 'fresh';
}
