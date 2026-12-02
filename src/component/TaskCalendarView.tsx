import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, Plus, Check } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { formatDate, parseLocalDate, getInitials, getAvatarColor } from '../data/mockData';
import type { Task } from '../types';

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const statusDot: Record<string, string> = {
  todo: 'bg-[var(--color-text-tertiary)]',
  'in-progress': 'bg-[var(--color-info)]',
  review: 'bg-[var(--color-warning)]',
  done: 'bg-[var(--color-success)]',
};

interface TaskCalendarViewProps {
  tasks: Task[];
}

export default function TaskCalendarView({ tasks }: TaskCalendarViewProps) {
  const { projects, teamMembers, openEditTaskModal, openAddTaskModal, toggleTaskComplete } =
    useTaskFlow();

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    toDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
    setSelectedDateKey(toDateKey(today.getFullYear(), today.getMonth(), today.getDate()));
  };

  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const daysInPrevMonth = getDaysInMonth(
      currentMonth === 0 ? currentYear - 1 : currentYear,
      currentMonth === 0 ? 11 : currentMonth - 1
    );

    const days: { date: number; month: number; year: number; isCurrentMonth: boolean }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const prevM = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevY = currentMonth === 0 ? currentYear - 1 : currentYear;
      days.push({ date: daysInPrevMonth - i, month: prevM, year: prevY, isCurrentMonth: false });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: i, month: currentMonth, year: currentYear, isCurrentMonth: true });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const nextM = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextY = currentMonth === 11 ? currentYear + 1 : currentYear;
      days.push({ date: i, month: nextM, year: nextY, isCurrentMonth: false });
    }

    return days;
  }, [currentMonth, currentYear]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      if (!task.dueDate) return;
      const d = parseLocalDate(task.dueDate);
      if (Number.isNaN(d.getTime())) return;
      const key = toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(task);
    });
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDateKey) || [];

  const isToday = (date: number, month: number, year: number) =>
    date === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name || 'Project';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      {/* Calendar Grid */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-semibold text-[var(--color-text-primary)] tracking-tight">
            {monthNames[currentMonth]} {currentYear}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={goToToday}
              className="px-3 py-1 text-[12px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200 mr-1"
            >
              Today
            </button>
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-md text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-md text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-[11px] font-medium text-[var(--color-text-tertiary)] py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7">
          {calendarDays.map((day, i) => {
            const key = toDateKey(day.year, day.month, day.date);
            const dayTasks = tasksByDate.get(key) || [];
            const isTodayDate = isToday(day.date, day.month, day.year);
            const isSelected = selectedDateKey === key;

            return (
              <div
                key={i}
                onClick={() => setSelectedDateKey(key)}
                className={`
                  min-h-[72px] sm:min-h-[88px] p-1.5 border-t border-[var(--color-border-subtle)] cursor-pointer transition-colors
                  ${!day.isCurrentMonth ? 'opacity-35' : ''}
                  ${
                    isSelected
                      ? 'bg-[var(--color-accent-light)]/70 ring-1 ring-inset ring-[var(--color-accent)]/40'
                      : 'hover:bg-[var(--color-surface-hover)]'
                  }
                `}
              >
                <span
                  className={`
                    inline-flex items-center justify-center w-6 h-6 text-[12px] rounded-full mb-0.5
                    ${
                      isTodayDate
                        ? 'bg-[var(--color-accent)] text-white font-semibold'
                        : isSelected
                        ? 'text-[var(--color-accent)] font-semibold'
                        : 'text-[var(--color-text-secondary)]'
                    }
                  `}
                >
                  {day.date}
                </span>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditTaskModal(task);
                      }}
                      className="flex items-center gap-1 px-1 py-0.5 rounded text-[9px] sm:text-[10px] truncate hover:bg-[var(--color-accent-light)] transition-colors"
                      title={task.title}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusDot[task.status]}`}
                      />
                      <span
                        className={`truncate ${
                          task.status === 'done'
                            ? 'line-through text-[var(--color-text-tertiary)]'
                            : 'text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <span className="text-[9px] text-[var(--color-accent)] font-medium px-1">
                      +{dayTasks.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Tasks Panel */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[var(--color-text-primary)]">
              {formatDate(selectedDateKey)}
            </h3>
            <p className="text-[11.5px] text-[var(--color-text-tertiary)]">
              {selectedDayTasks.length} task{selectedDayTasks.length !== 1 ? 's' : ''} due
            </p>
          </div>
          <button
            onClick={() => openAddTaskModal({ dueDate: selectedDateKey })}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[12px] font-semibold rounded-full transition-colors duration-200"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl divide-y divide-[var(--color-border-subtle)] overflow-hidden">
          {selectedDayTasks.length > 0 ? (
            selectedDayTasks.map((task) => {
              const assignee = teamMembers.find((m) => m.id === task.assigneeId);
              const isDone = task.status === 'done';
              return (
                <div
                  key={task.id}
                  onClick={() => openEditTaskModal(task)}
                  className="px-4 py-3 hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskComplete(task.id);
                      }}
                      className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border flex-shrink-0 transition-colors ${
                        isDone
                          ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                          : 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-transparent'
                      }`}
                      aria-label={isDone ? 'Mark as incomplete' : 'Mark as done'}
                    >
                      <Check className="w-2.5 h-2.5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-[12.5px] font-medium line-clamp-2 ${
                          isDone
                            ? 'line-through text-[var(--color-text-tertiary)]'
                            : 'text-[var(--color-text-primary)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5">
                        <span className="text-[11px] text-[var(--color-text-tertiary)] truncate">
                          {getProjectName(task.projectId)}
                        </span>
                        {assignee && (
                          <div
                            className={`w-5 h-5 rounded-full ${getAvatarColor(assignee.id)} flex items-center justify-center text-[8px] font-semibold text-white flex-shrink-0`}
                            title={assignee.name}
                          >
                            {getInitials(assignee.name)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-10 text-center">
              <Clock className="w-5 h-5 text-[var(--color-text-tertiary)] mx-auto mb-2" />
              <p className="text-[12.5px] text-[var(--color-text-secondary)] mb-1">
                No tasks due on this date
              </p>
              <button
                onClick={() => openAddTaskModal({ dueDate: selectedDateKey })}
                className="text-[12px] font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
              >
                + Schedule a task
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
