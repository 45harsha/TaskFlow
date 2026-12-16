import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ROUTE_TITLES = [
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/projects/new', title: 'Create Project' },
  { prefix: '/projects/', title: 'Project Workspace' },
  { prefix: '/projects', title: 'Projects' },
  { prefix: '/tasks/new', title: 'Create Task' },
  { prefix: '/tasks/', title: 'Edit Task' },
  { prefix: '/tasks', title: 'Tasks' },
  { prefix: '/profile', title: 'Profile & Account' },
];

export default function Topbar({ onOpenSidebar }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const matched = ROUTE_TITLES.find((item) => pathname.startsWith(item.prefix));
  const pageTitle = matched ? matched.title : 'TaskFlow';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          to="/tasks/new"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" />
          New Task
        </Link>
        <Link
          to="/projects/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Project</span>
          <span className="sm:hidden">Project</span>
        </Link>
        <Link
          to="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-200"
          title={user?.name || 'Profile'}
        >
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </Link>
      </div>
    </header>
  );
}
