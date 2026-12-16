import { Flag } from 'lucide-react';

const PRIORITY_STYLES = {
  Low: 'bg-sky-50 text-sky-700 border-sky-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      <Flag className="h-3 w-3" />
      {priority}
    </span>
  );
}
