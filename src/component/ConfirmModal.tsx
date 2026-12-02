import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import { useTaskFlow } from '../context/TaskFlowContext';

export default function ConfirmModal() {
  const { deleteConfirmTask, cancelDeleteTask, confirmDeleteTask } = useTaskFlow();

  return (
    <Modal
      isOpen={Boolean(deleteConfirmTask)}
      onClose={cancelDeleteTask}
      title="Delete Task"
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[var(--color-danger-light)] text-[var(--color-danger)] flex-shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[13.5px] font-medium text-[var(--color-text-primary)]">
              Are you sure you want to delete this task?
            </p>
            <p className="text-[12.5px] text-[var(--color-text-secondary)] mt-1">
              &ldquo;{deleteConfirmTask?.title}&rdquo; will be permanently removed.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={cancelDeleteTask}
            className="h-10 px-5 text-[13px] font-medium text-[var(--color-text-primary)] bg-[var(--color-input-bg)] hover:bg-[var(--color-surface-hover)] rounded-full transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDeleteTask}
            className="h-10 px-5 bg-[var(--color-danger)] hover:opacity-90 text-white text-[13px] font-semibold rounded-full transition-opacity duration-200"
          >
            Delete Task
          </button>
        </div>
      </div>
    </Modal>
  );
}
