import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel = 'Confirm',
  loading = false,
  danger = true,
}) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
    <div className="flex items-start gap-3">
      <div className={`p-2 rounded-full shrink-0 ${danger ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'}`}>
        <AlertTriangle className="w-5 h-5" />
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
    </div>
    <div className="mt-6 flex items-center justify-end gap-3">
      <button onClick={onClose} disabled={loading} className="btn-secondary">
        Cancel
      </button>
      <button
        onClick={onConfirm}
        disabled={loading}
        className={danger ? 'btn-danger' : 'btn-primary'}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);
