import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Clock,
  FolderKanban,
  ListTodo,
  Percent,
  Plus,
} from 'lucide-react';
import { getDashboardStats } from '../api/dashboardApi';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import DistributionBars from '../components/dashboard/DistributionBars';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import Loader from '../components/common/Loader';
import { formatDate } from '../utils/formatDate';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStats();
      setData(res);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load dashboard statistics.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <Loader label="Loading dashboard metrics..." />;
  }

  if (error) {
    return (
      <div className="card p-6 text-center">
        <p className="text-sm text-rose-600">{error}</p>
        <button type="button" onClick={loadDashboard} className="btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    completionPercentage: 0,
    statusDistribution: { todo: 0, inProgress: 0, completed: 0 },
    priorityDistribution: { low: 0, medium: 0, high: 0 },
  };

  const recentProjects = data?.recentProjects || [];
  const recentTasks = data?.recentTasks || [];

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="mt-1 text-sm text-indigo-100">
            Here is your live workspace overview across all projects and tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/projects/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/50 bg-indigo-500/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500/60"
          >
            <Plus className="h-4 w-4" />
            New Task
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Projects"
          value={stats.totalProjects}
          subtitle="Active & archived initiatives"
          icon={FolderKanban}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle="Across all your projects"
          icon={CheckSquare}
          accentClass="bg-slate-100 text-slate-700"
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.completionPercentage}%`}
          subtitle={`${stats.completedTasks} of ${stats.totalTasks} tasks done`}
          icon={Percent}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks}
          subtitle="Finished deliverables"
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="In-Progress Tasks"
          value={stats.inProgressTasks}
          subtitle="Currently being worked on"
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Pending Tasks (To Do)"
          value={stats.pendingTasks}
          subtitle="Queued for execution"
          icon={ListTodo}
          accentClass="bg-sky-50 text-sky-600"
        />
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DistributionBars
          title="Task Status Visualization"
          subtitle="Breakdown of tasks by current workflow stage"
          total={stats.totalTasks}
          items={[
            {
              label: 'Completed',
              count: stats.statusDistribution.completed,
              barClass: 'bg-emerald-500',
            },
            {
              label: 'In Progress',
              count: stats.statusDistribution.inProgress,
              barClass: 'bg-amber-500',
            },
            {
              label: 'To Do (Pending)',
              count: stats.statusDistribution.todo,
              barClass: 'bg-slate-400',
            },
          ]}
        />

        <DistributionBars
          title="Priority Distribution"
          subtitle="Workload distribution across urgency levels"
          total={stats.totalTasks}
          items={[
            {
              label: 'High Priority',
              count: stats.priorityDistribution.high,
              barClass: 'bg-rose-500',
            },
            {
              label: 'Medium Priority',
              count: stats.priorityDistribution.medium,
              barClass: 'bg-amber-500',
            },
            {
              label: 'Low Priority',
              count: stats.priorityDistribution.low,
              barClass: 'bg-sky-500',
            },
          ]}
        />
      </div>

      {/* Recent Projects & Recent Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Recent Projects
              </h3>
              <p className="text-xs text-slate-500">
                Latest projects created in your workspace
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm text-slate-500">No projects yet.</p>
              <Link
                to="/projects/new"
                className="btn-primary mt-3 inline-flex text-xs"
              >
                Create your first project
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentProjects.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="block py-3 transition hover:bg-slate-50/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {project.name}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {project.completedTasks}/{project.totalTasks} tasks
                      completed
                    </span>
                    <span>Due {formatDate(project.dueDate)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Recent Tasks
              </h3>
              <p className="text-xs text-slate-500">
                Most recently added tasks across projects
              </p>
            </div>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm text-slate-500">No tasks yet.</p>
              <Link
                to="/tasks/new"
                className="btn-primary mt-3 inline-flex text-xs"
              >
                Create your first task
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/tasks/${task._id}/edit`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {task.project?.name || 'Project'} • Due{' '}
                      {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
