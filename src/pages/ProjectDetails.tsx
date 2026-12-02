import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Users, Plus } from 'lucide-react';
import TaskCard from '../component/TaskCard';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDate, getInitials, getAvatarColor } from '../data/mockData';
import type { TaskStatus } from '../types';

const statusConfig = {
  active: { label: 'Active', className: 'text-[var(--color-info)] bg-[var(--color-info-light)]' },
  'on-hold': { label: 'On Hold', className: 'text-[var(--color-warning)] bg-[var(--color-warning-light)]' },
  completed: { label: 'Completed', className: 'text-[var(--color-success)] bg-[var(--color-success-light)]' },
  archived: { label: 'Archived', className: 'text-[var(--color-text-secondary)] bg-[var(--color-input-bg)]' },
};

const kanbanColumns: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: 'var(--color-text-tertiary)' },
  { status: 'in-progress', label: 'In Progress', color: 'var(--color-info)' },
  { status: 'review', label: 'Review', color: 'var(--color-warning)' },
  { status: 'done', label: 'Done', color: 'var(--color-success)' },
];

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const {
    projects,
    tasks,
    teamMembers,
    getProjectStats,
    openAddTaskModal,
    openEditTaskModal,
    toggleTaskComplete,
    moveTaskStatus,
  } = useTaskFlow();

  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <p className="text-[14px] font-medium text-[var(--color-text-primary)] mb-2">
          Project not found
        </p>
        <Link
          to="/projects"
          className="text-[13px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-200"
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const members = teamMembers.filter((m) => project.teamMembers.includes(m.id));
  const stats = getProjectStats(project.id);
  const status = statusConfig[project.status];

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent, colStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      moveTaskStatus(taskId, colStatus);
    }
    setDragOverCol(null);
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Breadcrumb */}
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-200"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Projects
      </Link>

      {/* Header */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <span className={`inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full mb-3 ${status.className}`}>
              {status.label}
            </span>
            <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight mb-1.5">
              {project.name}
            </h1>
            <p className="text-[14px] text-[var(--color-text-secondary)] max-w-xl">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-[var(--color-text-secondary)]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              Due {formatDate(project.dueDate)}
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              {members.length} members
            </div>
            <button
              onClick={() => openAddTaskModal({ projectId: project.id })}
              className="inline-flex items-center gap-1.5 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>
        </div>

        {/* Thin 4px black Progress */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] text-[var(--color-text-tertiary)]">Progress</span>
            <span className="text-[12px] font-semibold text-[var(--color-text-primary)]">
              {stats.progress}% · {stats.completed}/{stats.total} tasks
            </span>
          </div>
          <div className="h-[4px] bg-[var(--color-input-bg)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--color-accent)] rounded-full transition-[width] duration-200 ease-out"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </div>

        {/* Team */}
        <div className="flex items-center gap-2.5 mt-5">
          <div className="flex -space-x-2">
            {members.map((member) => (
              <div
                key={member.id}
                className={`w-7 h-7 rounded-full ${getAvatarColor(member.id)} flex items-center justify-center text-[10px] font-semibold text-white border-2 border-[var(--color-surface)]`}
                title={member.name}
              >
                {getInitials(member.name)}
              </div>
            ))}
          </div>
          <span className="text-[12px] text-[var(--color-text-tertiary)]">
            {members.length > 0
              ? members.map((m) => m.name.split(' ')[0]).join(', ')
              : 'No team members assigned'}
          </span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[var(--color-text-primary)] tracking-tight">
          Project Tasks ({projectTasks.length})
        </h2>
        <span className="text-[12px] text-[var(--color-text-tertiary)]">
          Drag cards to update status
        </span>
      </div>

      {projectTasks.length === 0 ? (
        <div className="bg-[var(--color-surface)] border border-dashed border-[var(--color-border)] rounded-2xl py-16 text-center">
          <p className="text-[14px] font-medium text-[var(--color-text-primary)] mb-1">
            No tasks yet - Add your first task
          </p>
          <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-4">
            Create a task in {project.name} to track progress.
          </p>
          <button
            onClick={() => openAddTaskModal({ projectId: project.id })}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-4 gap-4 min-w-[960px]">
            {kanbanColumns.map((col) => {
              const columnTasks = projectTasks.filter((t) => t.status === col.status);
              const isOver = dragOverCol === col.status;

              return (
                <div
                  key={col.status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCol(col.status);
                  }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={(e) => handleDrop(e, col.status)}
                  className={`min-h-[260px] rounded-2xl p-3.5 transition-colors duration-200 ${
                    isOver
                      ? 'bg-[var(--color-input-bg)] border-2 border-dashed border-[var(--color-accent)]'
                      : 'bg-[var(--color-surface)]/70 border border-[var(--color-border)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                        {col.label}
                      </span>
                      <span className="text-[11px] text-[var(--color-text-tertiary)] bg-[var(--color-input-bg)] px-2 py-0.5 rounded-full">
                        {columnTasks.length}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        openAddTaskModal({ projectId: project.id, status: col.status })
                      }
                      className="p-1 rounded-full text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-input-bg)] transition-colors duration-200"
                      title={`Add task to ${col.label}`}
                      aria-label={`Add task to ${col.label}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignee={teamMembers.find((m) => m.id === task.assigneeId)}
                        onEdit={openEditTaskModal}
                        onToggleComplete={toggleTaskComplete}
                        onDragStart={handleDragStart}
                      />
                    ))}
                    {columnTasks.length === 0 && (
                      <div className="border border-dashed border-[var(--color-border)] rounded-xl p-4 text-center">
                        <p className="text-[11.5px] text-[var(--color-text-tertiary)]">
                          Drop tasks here
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
