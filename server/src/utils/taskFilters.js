import { PRIORITIES } from '../models/Task.js';

/**
 * Escapes special regular expression characters so user search strings
 * cannot trigger regex syntax errors or ReDoS backtracking.
 */
export const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Builds a MongoDB filter strictly scoped to `userId`.
 * Every task list query passes through this helper so user isolation
 * cannot be accidentally bypassed.
 */
export const buildTaskFilter = (userId, query = {}, now = new Date()) => {
  const filter = { user: userId };

  const status = String(query.status || 'all').toLowerCase();
  if (status === 'pending') {
    filter.completed = false;
  } else if (status === 'completed') {
    filter.completed = true;
  } else if (status === 'overdue') {
    filter.completed = false;
    filter.dueDate = { $lt: now };
  } else if (status === 'upcoming') {
    filter.completed = false;
    filter.dueDate = { $gte: now };
  }

  const priority = String(query.priority || 'all').toLowerCase();
  if (PRIORITIES.includes(priority)) {
    filter.priority = priority;
  }

  const search = typeof query.search === 'string' ? query.search.trim() : '';
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  return filter;
};

export const buildTaskSort = (sortKey = 'dueDate_asc') => {
  switch (String(sortKey)) {
    case 'dueDate_desc':
      return { dueDate: -1, createdAt: -1 };
    case 'createdAt_desc':
      return { createdAt: -1 };
    case 'createdAt_asc':
      return { createdAt: 1 };
    case 'priority_desc':
      // Handled by priorityOrder in aggregation or fallback in standard find
      return { dueDate: 1 };
    case 'dueDate_asc':
    default:
      return { dueDate: 1, createdAt: -1 };
  }
};

export const sortTasksByPriority = (tasks) => {
  const weight = { high: 3, medium: 2, low: 1 };
  return [...tasks].sort((a, b) => {
    const diff = (weight[b.priority] || 0) - (weight[a.priority] || 0);
    if (diff !== 0) return diff;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
};
