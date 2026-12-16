import { Link } from 'react-router-dom';
import { Calendar, Edit3, Eye, FolderKanban, Trash2 } from 'lucide-react';
import PriorityBadge from '../common/PriorityBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDate, isOverdue } from '../../utils/formatDate';

const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];

export default function TaskCard({
  task,
  onStatusChange,
  onDelete,
  onViewDetails,
  updatingId,
}) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="card flex flex-col justify-between p-4 transition hover:border-indigo-200 hover:shadow-md sm:p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onViewDetails?.(task)}
            className="text-left text-base font-semibold text-slate-900 hover:text-indigo-600"
          >
            {task.title}
          </button>
          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {task.description || 'No description provided.'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
          {task.project?.name && (
            <Link
              to={`/projects/${task.project._id}`}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              {task.project.name}
            </Link>
          )}
          <span
            className={`inline-flex items-center gap-1 ${
              overdue ? 'font-semibold text-rose-600' : ''
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Due {formatDate(task.dueDate)}
            {overdue && ' (Overdue)'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div className="flex items-center gap-2">
          <label
            htmlFor={`status-${task._id}`}
            className="text-xs font-medium text-slate-500"
          >
            Status:
          </label>
          <select
            id={`status-${task._id}`}
            value={task.status}
            disabled={updatingId === task._id}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
          >
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          {onViewDetails && (
            <button
              type="button"
              onClick={() => onViewDetails(task)}
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
              title="View task details"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
          <Link
            to={`/tasks/${task._id}/edit`}
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            title="Edit task"
          >
            <Edit3 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
