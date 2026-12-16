import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import {
  createProject,
  getProjectById,
  updateProject,
} from '../api/projectApi';
import { getErrorMessage } from '../api/axios';
import { toDateInputValue } from '../utils/formatDate';
import Loader from '../components/common/Loader';

const PROJECT_STATUSES = ['Planning', 'Active', 'On Hold', 'Completed'];

export default function ProjectFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: 'Active',
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;

    const loadProject = async () => {
      try {
        const res = await getProjectById(id);
        const p = res.project;
        setFormData({
          name: p.name || '',
          description: p.description || '',
          startDate: toDateInputValue(p.startDate),
          dueDate: toDateInputValue(p.dueDate),
          status: p.status || 'Active',
        });
      } catch (err) {
        const msg = getErrorMessage(err, 'Failed to load project.');
        toast.error(msg);
        navigate('/projects', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    setError('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Project name is required.');
      return;
    }

    if (!formData.startDate || !formData.dueDate) {
      setError('Both start date and due date are required.');
      return;
    }

    if (new Date(formData.dueDate) < new Date(formData.startDate)) {
      setError('Due date must be on or after the start date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        startDate: formData.startDate,
        dueDate: formData.dueDate,
        status: formData.status,
      };

      if (isEditing) {
        await updateProject(id, payload);
        toast.success('Project updated successfully');
        navigate(`/projects/${id}`);
      } else {
        const res = await createProject(payload);
        toast.success('Project created successfully');
        navigate(`/projects/${res.project._id}`);
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to save project.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading project details..." />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={isEditing ? `/projects/${id}` : '/projects'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <div className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">
          {isEditing ? 'Edit Project' : 'Create New Project'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {isEditing
            ? 'Update project scope, dates, or current status.'
            : 'Define a project timeline and start organizing tasks.'}
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Project Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Cloud Migration Phase 1"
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
              placeholder="Outline goals, deliverables, and key milestones..."
              className="input-field resize-y"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startDate"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Start Date *
              </label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                required
                value={formData.startDate}
                onChange={handleChange}
                className="input-field"
              />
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

          <div>
            <label
              htmlFor="status"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Project Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="input-field"
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to={isEditing ? `/projects/${id}` : '/projects'}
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
                  : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
