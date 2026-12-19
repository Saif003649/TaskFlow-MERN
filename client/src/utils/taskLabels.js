/**
 * Shared CSS class helpers for task status and priority labels.
 */
export function getStatusClass(status) {
  if (status === 'In Progress') return 'label-status label-status-progress';
  if (status === 'Completed') return 'label-status label-status-completed';
  return 'label-status label-status-pending';
}

export function getPriorityClass(priority) {
  if (priority === 'High') return 'label-priority label-priority-high';
  if (priority === 'Low') return 'label-priority label-priority-low';
  return 'label-priority label-priority-medium';
}
