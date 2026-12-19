import { AlertTriangle, Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { formatDueDateTime, getTaskTimingMeta } from '../utils/dateUtils.js';

const PRIORITY_STYLES = {
  high: 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30',
  medium:
    'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
  low: 'bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
};

export default function TaskCard({ task, onToggle, onEdit, onDelete, isToggling }) {
  const timing = getTaskTimingMeta(task);

  return (
    <article
      className={`group rounded-2xl border bg-white p-4 transition-all hover:shadow-sm sm:p-5 dark:bg-slate-900 ${
        task.completed
          ? 'border-slate-200/70 opacity-80 dark:border-slate-800/80'
          : timing.isOverdue
            ? 'border-rose-200/90 dark:border-rose-900/60'
            : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Complete / Reopen Button */}
        <button
          type="button"
          disabled={isToggling}
          onClick={() => onToggle(task)}
          aria-label={task.completed ? 'Reopen task' : 'Mark task as completed'}
          title={task.completed ? 'Reopen task' : 'Mark as complete'}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all disabled:opacity-50 ${
            task.completed
              ? 'border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600'
              : 'border-slate-300 text-transparent hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-600 dark:hover:border-indigo-400 dark:hover:bg-indigo-950/60'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                task.completed
                  ? 'text-slate-500 line-through dark:text-slate-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h3>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                aria-label="Edit task"
                title="Edit task"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                aria-label="Delete task"
                title="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1.5 text-sm leading-relaxed break-words ${
                task.completed
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Meta badges */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs font-medium">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 capitalize ring-1 ring-inset ${
                PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
              }`}
            >
              {task.priority} priority
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 ring-1 ring-inset ${
                task.completed
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30'
                  : timing.isOverdue
                    ? 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30'
                    : timing.isDueSoon
                      ? 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30'
                      : 'bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
              }`}
            >
              {timing.isOverdue && !task.completed ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <Calendar className="h-3.5 w-3.5" />
              )}
              {formatDueDateTime(task.dueDate)}
              {!task.completed && (
                <span className="opacity-80">· {timing.label}</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
