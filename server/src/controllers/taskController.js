import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  buildTaskFilter,
  buildTaskSort,
  sortTasksByPriority,
} from '../utils/taskFilters.js';

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid task ID format.', 400);
  }
};

/**
 * Computes overview counts strictly for `userId`.
 */
const getUserTaskStats = async (userId, now = new Date()) => {
  const [total, pending, completed, overdue, upcoming] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, completed: false }),
    Task.countDocuments({ user: userId, completed: true }),
    Task.countDocuments({ user: userId, completed: false, dueDate: { $lt: now } }),
    Task.countDocuments({ user: userId, completed: false, dueDate: { $gte: now } }),
  ]);

  return { total, pending, completed, overdue, upcoming };
};

/**
 * GET /api/tasks
 * Returns ONLY tasks belonging to the authenticated user, along with overview stats.
 * Supports query params: status, priority, search, sort.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const now = new Date();
  const filter = buildTaskFilter(req.user._id, req.query, now);
  const sortKey = String(req.query.sort || 'dueDate_asc');

  let tasks = await Task.find(filter).sort(buildTaskSort(sortKey)).lean();
  if (sortKey === 'priority_desc') {
    tasks = sortTasksByPriority(tasks);
  }

  const stats = await getUserTaskStats(req.user._id, now);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      stats,
      count: tasks.length,
    },
  });
});

/**
 * GET /api/tasks/:id
 * Returns a single task only if it belongs to `req.user._id`.
 * Returns 404 for both non-existent tasks and tasks owned by another user
 * to prevent leaking task ID existence.
 */
export const getTaskById = asyncHandler(async (req, res, next) => {
  ensureValidObjectId(req.params.id);

  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  res.status(200).json({
    success: true,
    data: { task },
  });
});

/**
 * POST /api/tasks
 * Creates a task strictly owned by `req.user._id`.
 * Any `user` field sent in req.body is intentionally ignored.
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description = '', priority = 'medium', dueDate } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title: String(title).trim(),
    description: String(description).trim(),
    priority: String(priority).toLowerCase(),
    dueDate: new Date(dueDate),
    completed: false,
    completedAt: null,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    data: { task },
  });
});

/**
 * PUT /api/tasks/:id
 * Updates a task strictly owned by `req.user._id` using an explicit field allowlist.
 */
export const updateTask = asyncHandler(async (req, res, next) => {
  ensureValidObjectId(req.params.id);

  const allowedUpdates = {};
  if (typeof req.body.title === 'string') {
    allowedUpdates.title = req.body.title.trim();
  }
  if (typeof req.body.description === 'string') {
    allowedUpdates.description = req.body.description.trim();
  }
  if (typeof req.body.priority === 'string') {
    allowedUpdates.priority = req.body.priority.toLowerCase();
  }
  if (req.body.dueDate !== undefined) {
    allowedUpdates.dueDate = new Date(req.body.dueDate);
  }
  if (typeof req.body.completed === 'boolean') {
    allowedUpdates.completed = req.body.completed;
    allowedUpdates.completedAt = req.body.completed ? new Date() : null;
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  );

  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    data: { task },
  });
});

/**
 * PATCH /api/tasks/:id/toggle
 * Marks a task as complete or reopens it, strictly scoped to `req.user._id`.
 */
export const toggleTaskComplete = asyncHandler(async (req, res, next) => {
  ensureValidObjectId(req.params.id);

  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date() : null;
  await task.save();

  res.status(200).json({
    success: true,
    message: task.completed ? 'Task marked as completed.' : 'Task reopened.',
    data: { task },
  });
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task strictly owned by `req.user._id`.
 */
export const deleteTask = asyncHandler(async (req, res, next) => {
  ensureValidObjectId(req.params.id);

  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return next(new AppError('Task not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    data: { id: task._id },
  });
});
