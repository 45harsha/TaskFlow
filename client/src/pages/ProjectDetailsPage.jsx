import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { deleteProject, getProjectById } from '../api/projectApi';
import { deleteTask, updateTask } from '../api/taskApi';
import { getErrorMessage } from '../api/axios';
import { formatDate } from '../utils/formatDate';
import StatusBadge from '../components/common/StatusBadge';
import TaskCard from '../components/tasks/TaskCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjectDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProjectById(id);
      setProject(res.project);
      setTasks(res.tasks || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Project not found.'));
      navigate('/projects', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadProjectDetails();
  }, [loadProjectDetails]);

  const handleTaskStatusChange = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    try {
      const res = await updateTask(taskId, { status: newStatus });
      const updatedTasks = tasks.map((t) => (t._id === taskId ? res.task : t));
      setTasks(updatedTasks);

      const completedCount = updatedTasks.filter(
        (t) => t.status === 'Completed'
      ).length;
      const total = updatedTasks.length;
      setProject((prev) => ({
        ...prev,
        totalTasks: total,
        completedTasks: completedCount,
        progress: total > 0 ? Math.round((completedCount / total) * 100) : 0,
      }));
      toast.success(`Task marked as "${newStatus}"`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleDeleteProject = async () => {
    setDeleting(true);
    try {
      await deleteProject(id);
      toast.success('Project deleted successfully');
      navigate('/projects', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      const remaining = tasks.filter((t) => t._id !== taskToDelete._id);
      setTasks(remaining);
      const completedCount = remaining.filter(
        (t) => t.status === 'Completed'
      ).length;
      const total = remaining.length;
      setProject((prev) => ({
        ...prev,
        totalTasks: total,
        completedTasks: completedCount,
        progress: total > 0 ? Math.round((completedCount / total) * 100) : 0,
      }));
      toast.success('Task deleted');
      setTaskToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading project workspace..." />;
  }

  if (!project) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </div>

      {/* Project Overview Header */}
      <div className="card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl font-bold text-slate-900">
                {project.name}
              </h2>
              <StatusBadge status={project.status} />
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
              {project.description || 'No description provided for this project.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Start: {formatDate(project.startDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Due: {formatDate(project.dueDate)}
              </span>
              <span>Created: {formatDate(project.createdAt)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/tasks/new?projectId=${project._id}`}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Link>
            <Link to={`/projects/${project._id}/edit`} className="btn-secondary">
              <Edit3 className="h-4 w-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDeleteProject(true)}
              className="btn-danger"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">
              Overall Project Progress ({project.completedTasks || 0} of{' '}
              {project.totalTasks || 0} tasks completed)
            </span>
            <span className="font-bold text-indigo-600">
              {project.progress || 0}%
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${project.progress || 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Associated Tasks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Project Tasks ({tasks.length})
          </h3>
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks in this project yet"
            description="Add your first task to start tracking progress for this project."
            action={
              <Link
                to={`/tasks/new?projectId=${project._id}`}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={{
                  ...task,
                  project: { _id: project._id, name: project.name },
                }}
                updatingId={updatingTaskId}
                onStatusChange={handleTaskStatusChange}
                onViewDetails={(t) => setSelectedTask(t)}
                onDelete={(t) => setTaskToDelete(t)}
              />
            ))}
          </div>
        )}
      </div>

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />

      <ConfirmModal
        isOpen={confirmDeleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? All ${tasks.length} task(s) inside this project will also be permanently deleted.`}
        confirmLabel="Delete Project"
        isLoading={deleting}
        onConfirm={handleDeleteProject}
        onCancel={() => setConfirmDeleteProject(false)}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"?`}
        confirmLabel="Delete Task"
        isLoading={deleting}
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
