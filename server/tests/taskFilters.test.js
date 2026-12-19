import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTaskFilter,
  escapeRegex,
  sortTasksByPriority,
} from '../src/utils/taskFilters.js';

test('buildTaskFilter always scopes queries to the authenticated user', () => {
  const userId = '64f0c0ffee00000000000001';
  const filter = buildTaskFilter(userId, { user: '64f0c0ffee00000000000999' });

  assert.equal(filter.user, userId);
});

test('buildTaskFilter handles pending, completed, overdue, and upcoming statuses', () => {
  const userId = '64f0c0ffee00000000000001';
  const now = new Date('2026-12-19T12:00:00.000Z');

  assert.deepEqual(buildTaskFilter(userId, { status: 'pending' }, now), {
    user: userId,
    completed: false,
  });

  assert.deepEqual(buildTaskFilter(userId, { status: 'completed' }, now), {
    user: userId,
    completed: true,
  });

  assert.deepEqual(buildTaskFilter(userId, { status: 'overdue' }, now), {
    user: userId,
    completed: false,
    dueDate: { $lt: now },
  });

  assert.deepEqual(buildTaskFilter(userId, { status: 'upcoming' }, now), {
    user: userId,
    completed: false,
    dueDate: { $gte: now },
  });
});

test('buildTaskFilter escapes regex characters in search queries and checks priority', () => {
  const userId = '64f0c0ffee00000000000001';
  const rawSearch = 'Q4 (report).*?';
  const filter = buildTaskFilter(userId, { search: rawSearch, priority: 'high' });

  assert.equal(filter.user, userId);
  assert.equal(filter.priority, 'high');
  assert.equal(Array.isArray(filter.$or), true);
  assert.equal(filter.$or[0].title.source, escapeRegex(rawSearch));
  assert.equal(filter.$or[0].title.test('Finish Q4 (report).*? today'), true);
  assert.equal(filter.$or[0].title.test('Finish Q4 report today'), false);
});

test('sortTasksByPriority sorts high -> medium -> low, then earliest dueDate', () => {
  const sorted = sortTasksByPriority([
    { title: 'Low', priority: 'low', dueDate: '2026-12-20T10:00:00Z' },
    { title: 'High later', priority: 'high', dueDate: '2026-12-25T10:00:00Z' },
    { title: 'Medium', priority: 'medium', dueDate: '2026-12-21T10:00:00Z' },
    { title: 'High sooner', priority: 'high', dueDate: '2026-12-22T10:00:00Z' },
  ]);

  assert.deepEqual(
    sorted.map((t) => t.title),
    ['High sooner', 'High later', 'Medium', 'Low']
  );
});
