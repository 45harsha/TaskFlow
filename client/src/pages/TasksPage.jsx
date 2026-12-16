import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckSquare, Plus, RotateCcw, Search } from 'lucide-react';
import { deleteTask, getTasks, updateTask } from '../api/taskApi';
import { getProjects } from '../api/projectApi';
import { getErrorMessage } from '../api/axios';
import TaskCard from '../components/tasks/TaskCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';

const STATUS_OPTIONS = ['All', 'To Do', 'In Progress', 'Completed'];
const PRIORITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [projectFilter, setProjectFilter] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate_asc');

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getProjects()
      .then((res) => setProjects(res.projects || []))
      .catch(() => {});
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;
      if (projectFilter !== 'All') params.project = projectFilter;
      if (search.trim()) params.search = search.trim();

      const res = await getTasks(params);
      setTasks(res.tasks || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, projectFilter, search, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingId(taskId);
    try {
      const res = await updateTask(taskId, { status: newStatus });
      setTasks((prev) =>
        prev
          .map((t) => (t._id === taskId ? res.task : t))
          .filter((t) =>
            statusFilter === 'All' ? true : t.status === statusFilter
          )
      );
      toast.success(`Task status updated to "${newStatus}"`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      toast.success('Task deleted successfully');
      setTaskToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setProjectFilter('All');
    setSortBy('dueDate_asc');
  };

  const hasActiveFilters =
    search ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    projectFilter !== 'All' ||
    sortBy !== 'dueDate_asc';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Tasks</h2>
          <p className="text-sm text-slate-500">
            Search, filter, prioritize, and track all tasks across your
            projects.
          </p>
        </div>

        <Link to="/tasks/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Task
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="card space-y-3 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Statuses' : st}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by priority"
          >
            {PRIORITY_OPTIONS.map((pr) => (
              <option key={pr} value={pr}>
                {pr === 'All' ? 'All Priorities' : `${pr} Priority`}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
            aria-label="Sort tasks"
          >
            <option value="dueDate_asc">Sort: Earliest Due Date</option>
            <option value="dueDate_desc">Sort: Latest Due Date</option>
            <option value="newest">Sort: Newest Created</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:w-64">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by project"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <Loader label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description={
            hasActiveFilters
              ? 'No tasks match your current filters. Try clearing them.'
              : 'Create a task under one of your projects to begin tracking deliverables.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-secondary"
              >
                Clear Filters
              </button>
            ) : (
              <Link to="/tasks/new" className="btn-primary">
                <Plus className="h-4 w-4" />
                Create Task
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              updatingId={updatingId}
              onStatusChange={handleStatusChange}
              onViewDetails={(t) => setSelectedTask(t)}
              onDelete={(t) => setTaskToDelete(t)}
            />
          ))}
        </div>
      )}

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${taskToDelete?.title}"?`}
        confirmLabel="Delete Task"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
