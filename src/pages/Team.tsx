import { useState } from 'react';
import { Mail, Plus, CheckCircle2, ListTodo, Check } from 'lucide-react';
import Modal from '../component/Modal';
import Select from '../component/Select';
import { useTaskFlow } from '../context/TaskFlowContext';
import { getInitials, getAvatarColor } from '../data/mockData';

export default function Team() {
  const {
    teamMembers,
    tasks,
    addTeamMember,
    assignTaskToMember,
    openEditTaskModal,
    openAddTaskModal,
    toggleTaskComplete,
  } = useTaskFlow();

  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Frontend Developer');
  const [inviteError, setInviteError] = useState('');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) {
      setInviteError('Name and email are required.');
      return;
    }
    addTeamMember({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
    });
    setInviteName('');
    setInviteEmail('');
    setInviteRole('Frontend Developer');
    setInviteError('');
    setShowInvite(false);
  };

  return (
    <>
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[28px] font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            Team
          </h1>
          <p className="text-[14px] text-[var(--color-text-secondary)] mt-1">
            {teamMembers.length} member{teamMembers.length !== 1 ? 's' : ''} ·{' '}
            {tasks.length} total tasks
          </p>
        </div>
        <button
          onClick={() => setShowInvite(true)}
          className="inline-flex items-center gap-2 h-10 px-5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {teamMembers.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const completedCount = memberTasks.filter((t) => t.status === 'done').length;
          const assignableTasks = tasks.filter(
            (t) => t.assigneeId !== member.id && t.status !== 'done'
          );

          return (
            <div
              key={member.id}
              className="flex flex-col bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 hover:shadow-[0_6px_24px_rgba(11,18,32,0.05)] transition-all duration-200 ease-out"
            >
              {/* Top section */}
              <div className="flex items-start gap-3.5 mb-4">
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-11 h-11 rounded-full ${getAvatarColor(member.id)} flex items-center justify-center text-sm font-semibold text-white`}
                  >
                    {getInitials(member.name)}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[var(--color-surface)] ${
                      member.isOnline ? 'bg-[var(--color-success)]' : 'bg-[var(--color-text-tertiary)]'
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] font-semibold text-[var(--color-text-primary)] truncate">
                    {member.name}
                  </h3>
                  <p className="text-[12px] text-[var(--color-accent)] font-medium">
                    {member.role}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11.5px] text-[var(--color-text-tertiary)]">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </div>
                </div>
              </div>

              {/* Real Stats */}
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border-subtle)]">
                  <ListTodo className="w-4 h-4 text-[var(--color-accent)] flex-shrink-0" />
                  <div>
                    <p className="text-[14px] font-bold text-[var(--color-text-primary)] leading-tight">
                      {memberTasks.length}
                    </p>
                    <p className="text-[10.5px] text-[var(--color-text-tertiary)]">Assigned</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border-subtle)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] flex-shrink-0" />
                  <div>
                    <p className="text-[14px] font-bold text-[var(--color-text-primary)] leading-tight">
                      {completedCount}
                    </p>
                    <p className="text-[10.5px] text-[var(--color-text-tertiary)]">Completed</p>
                  </div>
                </div>
              </div>

              {/* Assign Task Dropdown */}
              <div className="mb-3">
                <Select
                  fullWidth
                  value=""
                  onChange={(taskId) => {
                    if (taskId) {
                      assignTaskToMember(taskId, member.id);
                    }
                  }}
                  placeholder={`+ Assign task to ${member.name.split(' ')[0]}...`}
                  ariaLabel={`Assign task to ${member.name}`}
                  options={assignableTasks.map((t) => ({ value: t.id, label: t.title }))}
                />
              </div>

              {/* Member's Tasks List */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
                    Tasks ({memberTasks.length})
                  </span>
                  <button
                    onClick={() => openAddTaskModal({ assigneeId: member.id })}
                    className="text-[11px] font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
                  >
                    + New task
                  </button>
                </div>

                {memberTasks.length > 0 ? (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {memberTasks.map((task) => {
                      const isDone = task.status === 'done';
                      return (
                        <div
                          key={task.id}
                          onClick={() => openEditTaskModal(task)}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--color-bg)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border-subtle)] cursor-pointer transition-colors"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTaskComplete(task.id);
                            }}
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center border flex-shrink-0 transition-colors ${
                              isDone
                                ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                                : 'border-[var(--color-border)] hover:border-[var(--color-accent)] text-transparent'
                            }`}
                            aria-label={isDone ? 'Mark as incomplete' : 'Mark as done'}
                          >
                            <Check className="w-2.5 h-2.5" />
                          </button>
                          <span
                            className={`text-[12px] truncate flex-1 ${
                              isDone
                                ? 'line-through text-[var(--color-text-tertiary)]'
                                : 'text-[var(--color-text-primary)]'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[12px] text-[var(--color-text-tertiary)] py-2">
                    No tasks assigned yet.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={showInvite}
        onClose={() => setShowInvite(false)}
        title="Add Team Member"
        size="sm"
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={inviteName}
              onChange={(e) => {
                setInviteName(e.target.value);
                if (inviteError) setInviteError('');
              }}
              placeholder="e.g., Alex Morgan"
              className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                if (inviteError) setInviteError('');
              }}
              placeholder="colleague@taskflow.io"
              className="w-full px-3 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[13px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/10 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--color-text-secondary)] mb-1.5">
              Role
            </label>
            <Select
              fullWidth
              value={inviteRole}
              onChange={setInviteRole}
              ariaLabel="Member role"
              options={[
                { value: 'Frontend Developer', label: 'Frontend Developer' },
                { value: 'Backend Developer', label: 'Backend Developer' },
                { value: 'UI/UX Designer', label: 'UI/UX Designer' },
                { value: 'Product Manager', label: 'Product Manager' },
                { value: 'QA Engineer', label: 'QA Engineer' },
                { value: 'Growth Marketer', label: 'Growth Marketer' },
              ]}
            />
          </div>
          {inviteError && (
            <p className="text-[11.5px] text-[var(--color-danger)]">{inviteError}</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              className="px-4 py-2 text-[13px] font-medium text-[var(--color-text-secondary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-inverse)] text-[13px] font-semibold rounded-full transition-colors duration-200"
            >
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
