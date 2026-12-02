import { Plus } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import TaskCalendarView from '../component/TaskCalendarView';

export default function CalendarPage() {
  const { tasks, openAddTaskModal } = useTaskFlow();

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            Calendar
          </h1>
          <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
            Click any date to view or schedule tasks by due date.
          </p>
        </div>
        <button
          onClick={() => openAddTaskModal()}
          className="inline-flex items-center gap-1.5 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      <TaskCalendarView tasks={tasks} />
    </div>
  );
}
