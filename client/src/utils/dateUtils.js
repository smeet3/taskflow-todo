export const formatDueDateTime = (isoString) => {
  if (!isoString) return 'No due date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const formatMemberSince = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const getTaskTimingMeta = (task) => {
  if (task.completed) {
    return {
      label: 'Completed',
      isOverdue: false,
      isDueSoon: false,
    };
  }

  const now = new Date();
  const due = new Date(task.dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) {
    const overdueHours = Math.abs(diffHours);
    if (overdueHours < 1) {
      return { label: 'Overdue (<1h)', isOverdue: true, isDueSoon: false };
    }
    if (overdueHours < 24) {
      return { label: `Overdue (${Math.floor(overdueHours)}h)`, isOverdue: true, isDueSoon: false };
    }
    const overdueDays = Math.floor(overdueHours / 24);
    return {
      label: `Overdue (${overdueDays}d)`,
      isOverdue: true,
      isDueSoon: false,
    };
  }

  if (diffHours <= 24) {
    return { label: 'Due within 24h', isOverdue: false, isDueSoon: true };
  }
  if (diffHours <= 48) {
    return { label: 'Due tomorrow', isOverdue: false, isDueSoon: true };
  }
  return { label: 'Upcoming', isOverdue: false, isDueSoon: false };
};

/**
 * Converts an ISO date string into the local YYYY-MM-DDTHH:mm value
 * expected by <input type="datetime-local" />.
 */
export const toDateTimeLocalValue = (isoString) => {
  const date = isoString ? new Date(isoString) : new Date(Date.now() + 60 * 60 * 1000);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const getUserInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
