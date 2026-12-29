import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="modal-sheet" style={{ maxWidth: 420 }}>
        <div className="panel-handle" aria-hidden="true" />
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color={danger ? 'var(--accent-danger)' : 'var(--accent-amber)'} />
            <h2 id="confirm-dialog-title" className="modal-title" style={{ fontSize: 16.5 }}>
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-soft btn-icon"
            style={{ width: 34, height: 34 }}
            onClick={onCancel}
            aria-label={cancelLabel}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: 0 }}>{message}</p>

        <div className="modal-footer">
          <button type="button" className="btn btn-soft btn-sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            id="confirm-dialog-accept-btn"
            type="button"
            className={`btn btn-sm ${danger ? 'btn-danger-soft' : 'btn-primary'}`}
            style={
              danger
                ? { background: 'var(--accent-danger)', color: '#ffffff' }
                : undefined
            }
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
