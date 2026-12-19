/**
 * Formats an ISO date string stored at UTC midnight without shifting the calendar day
 * across local timezones.
 */
export function formatDueDate(isoDate) {
  if (!isoDate) return 'No due date';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Invalid date';
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Formats a timestamp (createdAt / updatedAt) in the user's local timezone.
 */
export function formatDateTime(isoTimestamp) {
  if (!isoTimestamp) return '—';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
