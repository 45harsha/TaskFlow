const STATUS_STYLES = {
  // Project statuses
  Planning: 'bg-slate-100 text-slate-700 border-slate-200',
  Active: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200',
  // Task statuses
  'To Do': 'bg-slate-100 text-slate-700 border-slate-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  // Shared
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {status}
    </span>
  );
}
