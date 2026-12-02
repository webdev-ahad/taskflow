import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  Plus,
  Check,
  Trash2,
  Pencil,
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import TaskCard from '../component/TaskCard';
import TaskCalendarView from '../component/TaskCalendarView';
import Select from '../component/Select';
import { formatDate, getInitials, getAvatarColor, isOverdue } from '../data/mockData';
import type { TaskStatus, Priority } from '../types';

type ViewMode = 'board' | 'list' | 'calendar';

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To Do', className: 'text-[var(--color-text-secondary)] bg-[var(--color-input-bg)]' },
  'in-progress': { label: 'In Progress', className: 'text-[var(--color-info)] bg-[var(--color-info-light)]' },
  review: { label: 'Review', className: 'text-[var(--color-warning)] bg-[var(--color-warning-light)]' },
  done: { label: 'Done', className: 'text-[var(--color-success)] bg-[var(--color-success-light)]' },
};

const priorityConfig: Record<Priority, { label: string; dot: string }> = {
  low: { label: 'Low', dot: 'bg-[var(--color-text-tertiary)]' },
  medium: { label: 'Medium', dot: 'bg-[var(--color-warning)]' },
  high: { label: 'High', dot: 'bg-[var(--color-danger)]' },
};

const kanbanColumns: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: 'var(--color-text-tertiary)' },
  { status: 'in-progress', label: 'In Progress', color: 'var(--color-info)' },
  { status: 'review', label: 'Review', color: 'var(--color-warning)' },
  { status: 'done', label: 'Done', color: 'var(--color-success)' },
];

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const {
    tasks,
    projects,
    teamMembers,
    searchQuery,
    setSearchQuery,
    openAddTaskModal,
    openEditTaskModal,
    requestDeleteTask,
    toggleTaskComplete,
    moveTaskStatus,
  } = useTaskFlow();

  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  useEffect(() => {
    const statusParam = searchParams.get('status') as TaskStatus | null;
    const priorityParam = searchParams.get('priority') as Priority | null;
    if (statusParam && ['todo', 'in-progress', 'review', 'done'].includes(statusParam)) {
      setStatusFilter(statusParam);
    }
    if (priorityParam && ['high', 'medium', 'low'].includes(priorityParam)) {
      setPriorityFilter(priorityParam);
    }
  }, [searchParams]);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (localSearch.trim()) {
      const q = localSearch.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }

    if (statusFilter !== 'all') {
      result = result.filter((t) => t.status === statusFilter);
    }

    if (priorityFilter !== 'all') {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    if (projectFilter !== 'all') {
      result = result.filter((t) => t.projectId === projectFilter);
    }

    if (assigneeFilter !== 'all') {
      result = result.filter((t) => t.assigneeId === assigneeFilter);
    }

    const priorityOrder: Record<Priority, number> = {
      high: 0,
      medium: 1,
      low: 2,
    };

    result.sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    return result;
  }, [
    tasks,
    localSearch,
    statusFilter,
    priorityFilter,
    projectFilter,
    assigneeFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    localSearch.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    assigneeFilter !== 'all';

  const clearFilters = () => {
    setLocalSearch('');
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setAssigneeFilter('all');
  };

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
      {/* Header + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            My Tasks
          </h1>
          <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
            {tasks.length} total · {tasks.filter((t) => t.status !== 'done').length} active ·{' '}
            {tasks.filter((t) => t.status === 'done').length} completed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Board / List / Calendar Toggle */}
          <div className="inline-flex items-center p-1 h-10 rounded-full bg-[var(--color-input-bg)] border border-[var(--color-border)]">
            <button
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-medium transition-colors duration-200 ${
                viewMode === 'board'
                  ? 'bg-[var(--color-accent)] text-[var(--color-text-inverse)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-medium transition-colors duration-200 ${
                viewMode === 'list'
                  ? 'bg-[var(--color-accent)] text-[var(--color-text-inverse)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-medium transition-colors duration-200 ${
                viewMode === 'calendar'
                  ? 'bg-[var(--color-accent)] text-[var(--color-text-inverse)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>

          <button
            onClick={() => openAddTaskModal()}
            className="inline-flex items-center gap-1.5 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-border)] flex-1 max-w-sm focus-within:border-[var(--color-accent)] transition-colors duration-200">
          <Search className="w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            type="text"
            placeholder="Search by task title..."
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              setSearchQuery(e.target.value);
            }}
            className="w-full bg-transparent text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as TaskStatus | 'all')}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            ariaLabel="Filter by status"
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'todo', label: 'To Do' },
              { value: 'in-progress', label: 'In Progress' },
              { value: 'review', label: 'Review' },
              { value: 'done', label: 'Done' },
            ]}
          />

          <Select
            value={priorityFilter}
            onChange={(v) => setPriorityFilter(v as Priority | 'all')}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            ariaLabel="Filter by priority"
            options={[
              { value: 'all', label: 'All Priority' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />

          <Select
            value={projectFilter}
            onChange={setProjectFilter}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            ariaLabel="Filter by project"
            options={[
              { value: 'all', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />

          <Select
            value={assigneeFilter}
            onChange={setAssigneeFilter}
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            ariaLabel="Filter by assignee"
            options={[
              { value: 'all', label: 'All Assignees' },
              ...teamMembers.map((m) => ({ value: m.id, label: m.name })),
            ]}
          />

          <Select
            value={sortBy}
            onChange={(v) => setSortBy(v as 'dueDate' | 'priority')}
            icon={<ArrowUpDown className="w-3.5 h-3.5" />}
            ariaLabel="Sort tasks"
            options={[
              { value: 'dueDate', label: 'Sort: Due Date' },
              { value: 'priority', label: 'Sort: Priority' },
            ]}
          />

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="h-10 px-4 text-[12.5px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Empty State when 0 tasks exist */}
      {tasks.length === 0 ? (
        <div className="bg-[var(--color-surface)] border border-dashed border-[var(--color-border)] rounded-2xl py-20 text-center">
          <p className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-1">
            No tasks yet - Add your first task
          </p>
          <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-4">
            Create a task to start tracking your team&apos;s work.
          </p>
          <button
            onClick={() => openAddTaskModal()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      ) : filteredTasks.length === 0 && viewMode !== 'calendar' ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-[var(--color-input-bg)] flex items-center justify-center mb-3">
            <Search className="w-5 h-5 text-[var(--color-text-tertiary)]" />
          </div>
          <p className="text-[14px] font-medium text-[var(--color-text-primary)] mb-1">
            No tasks match your filters
          </p>
          <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-4">
            Try adjusting your search or filter criteria.
          </p>
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-[12.5px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'board' ? (
        /* ─── Kanban Board View ─── */
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-4 gap-4 min-w-[960px]">
            {kanbanColumns.map((col) => {
              const columnTasks = filteredTasks.filter((t) => t.status === col.status);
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
                  className={`min-h-[320px] rounded-2xl p-3.5 transition-colors duration-200 ${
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
                      onClick={() => openAddTaskModal({ status: col.status })}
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
                        project={projects.find((p) => p.id === task.projectId)}
                        assignee={teamMembers.find((m) => m.id === task.assigneeId)}
                        onEdit={openEditTaskModal}
                        onToggleComplete={toggleTaskComplete}
                        onDragStart={handleDragStart}
                      />
                    ))}
                    {columnTasks.length === 0 && (
                      <div className="border border-dashed border-[var(--color-border)] rounded-xl p-5 text-center">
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
      ) : viewMode === 'list' ? (
        /* ─── List View ─── */
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[28px_1fr_150px_110px_90px_130px_110px_72px] gap-3 px-6 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-bg)]/50">
            <span />
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Task
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Project
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Status
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Priority
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Assignee
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">
              Due Date
            </span>
            <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider text-right">
              Actions
            </span>
          </div>

          <div className="divide-y divide-[var(--color-border-subtle)]">
            {filteredTasks.map((task) => {
              const status = statusConfig[task.status];
              const priority = priorityConfig[task.priority] || priorityConfig.medium;
              const project = projects.find((p) => p.id === task.projectId);
              const assignee = teamMembers.find((m) => m.id === task.assigneeId);
              const isDone = task.status === 'done';
              const overdue = !isDone && isOverdue(task.dueDate);

              return (
                <div
                  key={task.id}
                  onClick={() => openEditTaskModal(task)}
                  className="group md:grid md:grid-cols-[28px_1fr_150px_110px_90px_130px_110px_72px] md:gap-3 md:items-center px-6 py-4 hover:bg-[var(--color-surface-hover)] transition-colors duration-200 cursor-pointer"
                >
                  <div className="flex items-center mb-2 md:mb-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskComplete(task.id);
                      }}
                      className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border transition-colors duration-200 ${
                        isDone
                          ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                          : 'border-[var(--color-border)] hover:border-[var(--color-text-primary)] text-transparent'
                      }`}
                      aria-label={isDone ? 'Mark as incomplete' : 'Mark as done'}
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="mb-1.5 md:mb-0 min-w-0">
                    <span
                      className={`text-[13px] font-medium transition-colors duration-200 line-clamp-1 ${
                        isDone
                          ? 'line-through text-[var(--color-text-tertiary)]'
                          : 'text-[var(--color-text-primary)]'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>

                  <span className="block text-[12px] text-[var(--color-text-secondary)] line-clamp-1 mb-1.5 md:mb-0">
                    {project?.name || '—'}
                  </span>

                  <div className="inline-flex md:flex mr-2 md:mr-0 mb-1.5 md:mb-0">
                    <span
                      className={`inline-flex items-center text-[10.5px] font-medium px-2.5 py-0.5 rounded-full ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="inline-flex md:flex items-center gap-1.5 mr-3 md:mr-0 mb-1.5 md:mb-0">
                    <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                    <span className="text-[12px] text-[var(--color-text-secondary)]">
                      {priority.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mb-1.5 md:mb-0">
                    {assignee ? (
                      <>
                        <div
                          className={`w-5 h-5 rounded-full ${getAvatarColor(assignee.id)} flex items-center justify-center text-[8px] font-semibold text-white flex-shrink-0`}
                        >
                          {getInitials(assignee.name)}
                        </div>
                        <span className="text-[12px] text-[var(--color-text-secondary)] truncate">
                          {assignee.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-[12px] text-[var(--color-text-tertiary)]">Unassigned</span>
                    )}
                  </div>

                  <div
                    className={`flex items-center gap-1 text-[12px] mb-2 md:mb-0 ${
                      overdue ? 'text-[var(--color-danger)] font-medium' : 'text-[var(--color-text-tertiary)]'
                    }`}
                  >
                    <CalendarIcon className="w-3 h-3 flex-shrink-0" />
                    <span>{formatDate(task.dueDate)}</span>
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditTaskModal(task);
                      }}
                      className="p-1.5 rounded-full text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-input-bg)] transition-colors duration-200"
                      aria-label="Edit task"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        requestDeleteTask(task);
                      }}
                      className="p-1.5 rounded-full text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-light)] transition-colors duration-200"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <TaskCalendarView tasks={filteredTasks} />
      )}
    </div>
  );
}
