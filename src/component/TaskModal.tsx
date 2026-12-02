import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from './Modal';
import Select from './Select';
import { useTaskFlow } from '../context/TaskFlowContext';
import type { Priority, TaskStatus } from '../types';

function defaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

const inputClass =
  'w-full h-10 px-3.5 bg-[var(--color-input-bg)] border border-transparent rounded-xl text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none focus:border-[var(--color-accent)] transition-colors duration-200';

export default function TaskModal() {
  const {
    projects,
    teamMembers,
    taskModalState,
    closeTaskModal,
    addTask,
    updateTask,
    requestDeleteTask,
  } = useTaskFlow();

  const { isOpen, editingTask, defaults } = taskModalState;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setProjectId(editingTask.projectId);
      setAssigneeId(editingTask.assigneeId);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setProjectId(defaults?.projectId || projects[0]?.id || '');
      setAssigneeId(defaults?.assigneeId || teamMembers[0]?.id || '');
      setPriority('medium');
      setDueDate(defaults?.dueDate || defaultDueDate());
      setStatus(defaults?.status || 'todo');
    }
  }, [isOpen, editingTask, defaults, projects, teamMembers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        projectId,
        assigneeId,
        priority,
        dueDate,
        status,
      });
    } else {
      addTask({
        title,
        description,
        projectId,
        assigneeId,
        priority,
        dueDate,
        status,
      });
    }
    closeTaskModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeTaskModal}
      title={editingTask ? 'Edit Task' : 'Add New Task'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
            Title <span className="text-[var(--color-danger)]">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Design landing page hero"
            autoFocus
            className={inputClass}
          />
          {error && (
            <p className="text-[11.5px] text-[var(--color-danger)] mt-1">{error}</p>
          )}
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add task details..."
            rows={3}
            className="w-full px-3.5 py-2.5 bg-[var(--color-input-bg)] border border-transparent rounded-xl text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none resize-none focus:border-[var(--color-accent)] transition-colors duration-200"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Project
            </label>
            <Select
              fullWidth
              value={projectId}
              onChange={setProjectId}
              ariaLabel="Project"
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Assignee
            </label>
            <Select
              fullWidth
              value={assigneeId}
              onChange={setAssigneeId}
              ariaLabel="Assignee"
              options={teamMembers.map((m) => ({ value: m.id, label: m.name }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Priority
            </label>
            <Select
              fullWidth
              value={priority}
              onChange={(v) => setPriority(v as Priority)}
              ariaLabel="Priority"
              options={[
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Status
            </label>
            <Select
              fullWidth
              value={status}
              onChange={(v) => setStatus(v as TaskStatus)}
              ariaLabel="Status"
              options={[
                { value: 'todo', label: 'To Do' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'review', label: 'Review' },
                { value: 'done', label: 'Done' },
              ]}
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {editingTask ? (
            <button
              type="button"
              onClick={() => requestDeleteTask(editingTask)}
              className="inline-flex items-center gap-1.5 h-10 px-4 text-[13px] font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-light)] rounded-full transition-colors duration-200"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeTaskModal}
              className="h-10 px-5 text-[13px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
