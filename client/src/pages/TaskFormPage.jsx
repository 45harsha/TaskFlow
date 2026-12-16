import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FolderPlus, Save } from 'lucide-react';
import { createTask, getTaskById, updateTask } from '../api/taskApi';
import { getProjects } from '../api/projectApi';
import { getErrorMessage } from '../api/axios';
import { toDateInputValue } from '../utils/formatDate';
import Loader from '../components/common/Loader';

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['To Do', 'In Progress', 'Completed'];

export default function TaskFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [searchParams] = useSearchParams();
  const preselectedProjectId = searchParams.get('projectId') || '';
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: preselectedProjectId,
    priority: 'Medium',
    status: 'To Do',
    dueDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const projectsRes = await getProjects();
        const projectList = projectsRes.projects || [];
        setProjects(projectList);

        if (isEditing) {
          const taskRes = await getTaskById(id);
          const t = taskRes.task;
          setFormData({
            title: t.title || '',
            description: t.description || '',
            project: t.project?._id || t.project || '',
            priority: t.priority || 'Medium',
            status: t.status || 'To Do',
            dueDate: toDateInputValue(t.dueDate),
          });
        } else if (!preselectedProjectId && projectList.length > 0) {
          setFormData((prev) => ({ ...prev, project: projectList[0]._id }));
        }
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load task form data.'));
        navigate('/tasks', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id, isEditing, preselectedProjectId, navigate]);

  const handleChange = (e) => {
    setError('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Task title is required.');
      return;
    }

    if (!formData.project) {
      setError('Please select an associated project.');
      return;
    }

    if (!formData.dueDate) {
      setError('Due date is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        project: formData.project,
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate,
      };

      if (isEditing) {
        await updateTask(id, payload);
        toast.success('Task updated successfully');
      } else {
        await createTask(payload);
        toast.success('Task created successfully');
      }

      if (preselectedProjectId) {
        navigate(`/projects/${preselectedProjectId}`);
      } else {
        navigate('/tasks');
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to save task.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading task form..." />;
  }

  if (projects.length === 0) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <FolderPlus className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Create a project first
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every task in TaskFlow belongs to a project. Create your first
            project before adding tasks.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/tasks" className="btn-secondary">
              Back to Tasks
            </Link>
            <Link to="/projects/new" className="btn-primary">
              Create Project
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to={preselectedProjectId ? `/projects/${preselectedProjectId}` : '/tasks'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">
          {isEditing ? 'Edit Task' : 'Create New Task'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {isEditing
            ? 'Modify task details, priority, status, or deadline.'
            : 'Add a deliverable and assign it to a project.'}
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Task Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Implement JWT verification middleware"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Add acceptance criteria, notes, or implementation details..."
              className="input-field resize-y"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Associated Project *
              </label>
              <select
                id="project"
                name="project"
                value={formData.project}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Select a project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dueDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Due Date *
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                required
                value={formData.dueDate}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="priority"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input-field"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to={
                preselectedProjectId
                  ? `/projects/${preselectedProjectId}`
                  : '/tasks'
              }
              className="btn-secondary"
            >
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btn-primary">
              <Save className="h-4 w-4" />
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
