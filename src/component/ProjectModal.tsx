import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import Modal from './Modal';
import Select from './Select';
import { useTaskFlow } from '../context/TaskFlowContext';
import { getInitials, getAvatarColor } from '../data/mockData';
import type { Priority, ProjectStatus } from '../types';

function defaultProjectDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

const inputClass =
  'w-full h-10 px-3.5 bg-[var(--color-input-bg)] border border-transparent rounded-xl text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none focus:border-[var(--color-accent)] transition-colors duration-200';

export default function ProjectModal() {
  const {
    teamMembers,
    isProjectModalOpen,
    closeProjectModal,
    addProject,
  } = useTaskFlow();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(defaultProjectDueDate());
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [selectedTeam, setSelectedTeam] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isProjectModalOpen) return;
    setName('');
    setDescription('');
    setDueDate(defaultProjectDueDate());
    setPriority('medium');
    setStatus('active');
    setSelectedTeam(teamMembers.slice(0, 2).map((m) => m.id));
    setError('');
  }, [isProjectModalOpen, teamMembers]);

  const toggleMember = (id: string) => {
    setSelectedTeam((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    addProject({
      name,
      description,
      dueDate,
      priority,
      status,
      teamMembers: selectedTeam,
    });
    closeProjectModal();
  };

  return (
    <Modal
      isOpen={isProjectModalOpen}
      onClose={closeProjectModal}
      title="Create New Project"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
            Project Name <span className="text-[var(--color-danger)]">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Customer Portal v2"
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
            placeholder="Describe the project goals and scope..."
            rows={3}
            className="w-full px-3.5 py-2.5 bg-[var(--color-input-bg)] border border-transparent rounded-xl text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none resize-none focus:border-[var(--color-accent)] transition-colors duration-200"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Status
            </label>
            <Select
              fullWidth
              value={status}
              onChange={(v) => setStatus(v as ProjectStatus)}
              ariaLabel="Project status"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'on-hold', label: 'On Hold' },
                { value: 'completed', label: 'Completed' },
              ]}
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Priority
            </label>
            <Select
              fullWidth
              value={priority}
              onChange={(v) => setPriority(v as Priority)}
              ariaLabel="Project priority"
              options={[
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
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

        <div>
          <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-2">
            Team Members ({selectedTeam.length} selected)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
            {teamMembers.map((member) => {
              const selected = selectedTeam.includes(member.id);
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleMember(member.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors duration-200 ${
                    selected
                      ? 'border-[var(--color-accent)] bg-[var(--color-surface-hover)]'
                      : 'border-[var(--color-border)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full ${getAvatarColor(member.id)} flex items-center justify-center text-[10px] font-semibold text-white flex-shrink-0`}
                    >
                      {getInitials(member.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-[var(--color-text-primary)] truncate">
                        {member.name}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-tertiary)] truncate">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                      selected
                        ? 'bg-[var(--color-accent)] text-[var(--color-text-inverse)]'
                        : 'border border-[var(--color-border)]'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={closeProjectModal}
            className="h-10 px-5 text-[13px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
          >
            Create Project
          </button>
        </div>
      </form>
    </Modal>
  );
}
