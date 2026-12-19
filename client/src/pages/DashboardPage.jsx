import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Navbar from '../components/Navbar.jsx';
import StatsCards from '../components/StatsCards.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Spinner from '../components/Spinner.jsx';

const INITIAL_STATS = {
  total: 0,
  pending: 0,
  completed: 0,
  overdue: 0,
  upcoming: 0,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState('dueDate_asc');

  // Modals & action state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [savingTask, setSavingTask] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  // Debounce search input so API isn't called on every keystroke
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchTasks = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/tasks', {
        params: {
          status,
          priority,
          sort,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
        },
      });
      setTasks(data.data.tasks);
      setStats(data.data.stats);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your tasks.'));
    } finally {
      setLoading(false);
    }
  }, [status, priority, sort, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('all');
    setPriority('all');
    setSort('dueDate_asc');
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSavingTask(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
        showToast('Task updated successfully.');
      } else {
        await api.post('/tasks', payload);
        showToast('Task created successfully.');
      }
      setModalOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Unable to save task.'));
    } finally {
      setSavingTask(false);
    }
  };

  const handleToggleTask = async (task) => {
    setTogglingId(task._id);
    try {
      const { data } = await api.patch(`/tasks/${task._id}/toggle`);
      showToast(data.message || (task.completed ? 'Task reopened.' : 'Task completed!'));
      await fetchTasks();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update task status.'), 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeletingTask(true);
    try {
      await api.delete(`/tasks/${taskToDelete._id}`);
      showToast('Task deleted successfully.', 'info');
      setTaskToDelete(null);
      await fetchTasks();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete task.'), 'error');
    } finally {
      setDeletingTask(false);
    }
  };

  const hasFilters =
    debouncedSearch !== '' || status !== 'all' || priority !== 'all';

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Hello, {firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Here&apos;s an overview of your personal tasks.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchTasks}
              title="Refresh tasks"
              aria-label="Refresh tasks"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          </div>
        </div>

        {/* Overview Stats */}
        <StatsCards
          stats={stats}
          activeStatus={status}
          onSelectStatus={setStatus}
        />

        {/* Search & Filters */}
        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          priority={priority}
          onPriorityChange={setPriority}
          sort={sort}
          onSortChange={setSort}
          onReset={handleResetFilters}
        />

        {/* Error banner */}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Task List */}
        <section className="space-y-3" aria-label="Task list">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {status === 'all'
                ? 'All Tasks'
                : `${status.charAt(0).toUpperCase() + status.slice(1)} Tasks`}
              <span className="ml-2 rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                {tasks.length}
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900">
              <Spinner size="md" label="Loading your tasks..." />
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              hasFilters={hasFilters}
              onCreate={openCreateModal}
              onReset={handleResetFilters}
            />
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  isToggling={togglingId === task._id}
                  onToggle={handleToggleTask}
                  onEdit={openEditModal}
                  onDelete={setTaskToDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <TaskModal
        isOpen={modalOpen}
        task={editingTask}
        isSubmitting={savingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete task?"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"?`
            : ''
        }
        confirmLabel="Delete Task"
        isSubmitting={deletingTask}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
