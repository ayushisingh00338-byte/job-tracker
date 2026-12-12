const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export function getDeadlineStatus(deadlineValue, status) {
  if (!deadlineValue || status === 'Rejected' || status === 'Offer') {
    if (!deadlineValue) return 'none';
  }
  if (!deadlineValue) return 'none';

  const deadlineDate = new Date(deadlineValue);
  if (Number.isNaN(deadlineDate.getTime())) return 'none';

  const diffMs = deadlineDate.getTime() - Date.now();
  if (status === 'Rejected') return 'archived';
  if (diffMs < 0) return 'overdue';
  if (diffMs <= 48 * HOUR_MS) return 'soon48h';
  if (diffMs <= 7 * DAY_MS) return 'within7d';
  return 'scheduled';
}

export function formatDeadlineShort(deadlineValue) {
  if (!deadlineValue) return '';
  const date = new Date(deadlineValue);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeDeadline(deadlineValue) {
  if (!deadlineValue) return '';
  const date = new Date(deadlineValue);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = date.getTime() - Date.now();
  const absHours = Math.round(Math.abs(diffMs) / HOUR_MS);

  if (diffMs < 0) {
    if (absHours < 24) return `${absHours}h overdue`;
    const days = Math.round(absHours / 24);
    return `${days}d overdue`;
  }

  if (absHours < 1) return 'Due in <1h';
  if (absHours < 48) return `In ${absHours}h`;
  const days = Math.round(absHours / 24);
  return `In ${days}d`;
}

export function toDateTimeLocalValue(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';

  const pad = (n) => String(n).padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
