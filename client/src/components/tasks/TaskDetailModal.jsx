import { Link } from 'react-router-dom';
import { Calendar, Clock, Edit3, FolderKanban, X } from 'lucide-react';
import PriorityBadge from '../common/PriorityBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDate, isOverdue } from '../../utils/formatDate';

export default function TaskDetailModal({ task, onClose }) {
  if (!task) return null;

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">{task.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {task.description || 'No description provided for this task.'}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3">
            <span className="text-xs font-medium text-slate-500">Project</span>
            <div className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
              <FolderKanban className="h-4 w-4 text-indigo-600" />
              {task.project?._id ? (
                <Link
                  to={`/projects/${task.project._id}`}
                  onClick={onClose}
                  className="text-indigo-600 hover:underline"
                >
                  {task.project.name}
                </Link>
              ) : (
                <span>Assigned Project</span>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <span className="text-xs font-medium text-slate-500">Due Date</span>
            <div
              className={`mt-1 flex items-center gap-1.5 font-medium ${
                overdue ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>
                {formatDate(task.dueDate)}
                {overdue ? ' (Overdue)' : ''}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 sm:col-span-2">
            <span className="text-xs font-medium text-slate-500">Created</span>
            <div className="mt-1 flex items-center gap-1.5 text-slate-700">
              <Clock className="h-4 w-4 text-slate-400" />
              <span>{formatDate(task.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <Link
            to={`/tasks/${task._id}/edit`}
            onClick={onClose}
            className="btn-primary"
          >
            <Edit3 className="h-4 w-4" />
            Edit Task
          </Link>
        </div>
      </div>
    </div>
  );
}
