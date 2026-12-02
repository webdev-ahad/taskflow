import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import type { ProjectCardProps } from '../types';
import { formatDate, getInitials, getAvatarColor } from '../data/mockData';

const statusConfig = {
  active: { label: 'Active', className: 'text-[var(--color-info)] bg-[var(--color-info-light)]' },
  'on-hold': { label: 'On Hold', className: 'text-[var(--color-warning)] bg-[var(--color-warning-light)]' },
  completed: { label: 'Completed', className: 'text-[var(--color-success)] bg-[var(--color-success-light)]' },
  archived: { label: 'Archived', className: 'text-[var(--color-text-secondary)] bg-[var(--color-input-bg)]' },
};

export default function ProjectCard({ project, teamMembers, tasks }: ProjectCardProps) {
  const status = statusConfig[project.status];
  const members = teamMembers.filter((m) => project.teamMembers.includes(m.id));

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const totalTasks = projectTasks.length;
  const completedTasks = projectTasks.filter((t) => t.status === 'done').length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <Link
      to={`/projects/${project.id}`}
      className="group block bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 hover:shadow-[0_6px_24px_rgba(11,18,32,0.06)] transition-all duration-200 ease-out"
    >
      {/* Top row: Single Status badge only */}
      <div className="flex items-center justify-between mb-3.5">
        <span className={`inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full ${status.className}`}>
          {status.label}
        </span>
        <span className="text-[12px] font-semibold text-[var(--color-text-primary)]">
          {progress}%
        </span>
      </div>

      {/* Title & description */}
      <h3 className="text-[16px] font-bold text-[var(--color-text-primary)] mb-1.5 tracking-tight">
        {project.name}
      </h3>
      <p className="text-[12.5px] text-[var(--color-text-secondary)] line-clamp-2 mb-5 min-h-[38px]">
        {project.description || 'No description provided.'}
      </p>

      {/* Thin 4px black progress bar */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11.5px] text-[var(--color-text-tertiary)]">Progress</span>
          <span className="text-[11.5px] font-medium text-[var(--color-text-secondary)]">
            {completedTasks}/{totalTasks} tasks
          </span>
        </div>
        <div className="h-[4px] bg-[var(--color-input-bg)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--color-accent)] rounded-full transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {members.slice(0, 4).map((member) => (
            <div
              key={member.id}
              className={`w-6 h-6 rounded-full ${getAvatarColor(member.id)} flex items-center justify-center text-[9px] font-semibold text-white border-2 border-[var(--color-surface)]`}
              title={member.name}
            >
              {getInitials(member.name)}
            </div>
          ))}
          {members.length > 4 && (
            <div className="w-6 h-6 rounded-full bg-[var(--color-input-bg)] flex items-center justify-center text-[9px] font-medium text-[var(--color-text-secondary)] border-2 border-[var(--color-surface)]">
              +{members.length - 4}
            </div>
          )}
          {members.length === 0 && (
            <span className="text-[11px] text-[var(--color-text-tertiary)]">No members</span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[11.5px] text-[var(--color-text-tertiary)]">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(project.dueDate)}</span>
        </div>
      </div>
    </Link>
  );
}
