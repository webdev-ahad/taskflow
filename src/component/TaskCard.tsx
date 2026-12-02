import { Calendar, Check } from 'lucide-react';
import type { TaskCardProps } from '../types';
import { formatDate, getInitials, getAvatarColor, isOverdue } from '../data/mockData';

const priorityIndicator = {
  low: { dot: 'bg-[var(--color-text-tertiary)]', text: 'text-[var(--color-text-tertiary)]' },
  medium: { dot: 'bg-[var(--color-warning)]', text: 'text-[var(--color-warning)]' },
  high: { dot: 'bg-[var(--color-danger)]', text: 'text-[var(--color-danger)]' },
};

export default function TaskCard({
  task,
  project,
  assignee,
  onEdit,
  onToggleComplete,
  draggable = true,
  onDragStart,
}: TaskCardProps) {
  const isDone = task.status === 'done';
  const overdue = !isDone && isOverdue(task.dueDate);
  const pStyle = priorityIndicator[task.priority] || priorityIndicator.medium;

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task.id)}
      onClick={() => onEdit?.(task)}
      className="group bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 hover:shadow-[0_4px_16px_rgba(11,18,32,0.05)] transition-all duration-200 ease-out cursor-pointer select-none"
    >
      {/* Top row: Priority + Complete Checkbox */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
          <span className={`text-[11px] font-medium capitalize ${pStyle.text}`}>
            {task.priority}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete?.(task.id);
          }}
          title={isDone ? 'Mark as incomplete' : 'Mark as done'}
          aria-label={isDone ? 'Mark as incomplete' : 'Mark as done'}
          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border transition-colors duration-200 ${
            isDone
              ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
              : 'border-[var(--color-border)] hover:border-[var(--color-text-primary)] text-transparent'
          }`}
        >
          <Check className="w-3 h-3" />
        </button>
      </div>

      {/* Title */}
      <h4
        className={`text-[13.5px] font-medium mb-2.5 line-clamp-2 transition-colors duration-200 ${
          isDone
            ? 'line-through text-[var(--color-text-tertiary)]'
            : 'text-[var(--color-text-primary)]'
        }`}
      >
        {task.title}
      </h4>

      {/* Project pill */}
      {project && (
        <div className="mb-3">
          <span className="inline-block text-[10.5px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--color-input-bg)] text-[var(--color-text-secondary)] truncate max-w-full">
            {project.name}
          </span>
        </div>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {assignee ? (
            <>
              <div
                className={`w-5 h-5 rounded-full ${getAvatarColor(assignee.id)} flex items-center justify-center text-[8px] font-semibold text-white flex-shrink-0`}
                title={assignee.name}
              >
                {getInitials(assignee.name)}
              </div>
              <span className="text-[11px] text-[var(--color-text-tertiary)] truncate">
                {assignee.name.split(' ')[0]}
              </span>
            </>
          ) : (
            <span className="text-[11px] text-[var(--color-text-tertiary)]">Unassigned</span>
          )}
        </div>

        <div
          className={`flex items-center gap-1 text-[11px] flex-shrink-0 ${
            overdue ? 'text-[var(--color-danger)] font-medium' : 'text-[var(--color-text-tertiary)]'
          }`}
        >
          <Calendar className="w-3 h-3" />
          <span>{formatDate(task.dueDate)}</span>
        </div>
      </div>
    </div>
  );
}
