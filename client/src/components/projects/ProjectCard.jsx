import { Link } from 'react-router-dom';
import { Calendar, Edit3, FolderOpen, Trash2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatDate';

export default function ProjectCard({ project, onDelete }) {
  const progress = project.progress ?? 0;

  return (
    <div className="card flex flex-col justify-between p-5 transition hover:border-indigo-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link
            to={`/projects/${project._id}`}
            className="line-clamp-1 text-base font-semibold text-slate-900 hover:text-indigo-600"
          >
            {project.name}
          </Link>
          <StatusBadge status={project.status} />
        </div>

        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm text-slate-600">
          {project.description || 'No description provided for this project.'}
        </p>

        {/* Task progress bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              Progress ({project.completedTasks || 0}/{project.totalTasks || 0}{' '}
              tasks)
            </span>
            <span className="font-semibold text-slate-900">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>Due {formatDate(project.dueDate)}</span>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to={`/projects/${project._id}`}
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
            title="View project details"
          >
            <FolderOpen className="h-4 w-4" />
          </Link>
          <Link
            to={`/projects/${project._id}/edit`}
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            title="Edit project"
          >
            <Edit3 className="h-4 w-4" />
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
              title="Delete project"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
