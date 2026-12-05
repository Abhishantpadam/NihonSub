import React, { useEffect, useRef } from 'react';
import { X, Trash2 } from 'lucide-react';

export default function ActivityModal({ isOpen, onClose, logs, onClearLogs }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isOutsideDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      className="ns-dialog"
      aria-labelledby="activity-dialog-title"
      closedby="any"
      onClose={onClose}
      onPointerDown={(e) => {
        if (dialogRef.current && !('closedBy' in HTMLDialogElement.prototype)) {
          pressedOutsideRef.current = isOutsideDialog(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (
          dialogRef.current &&
          !('closedBy' in HTMLDialogElement.prototype) &&
          pressedOutsideRef.current &&
          isOutsideDialog(e, dialogRef.current)
        ) {
          onClose();
        }
      }}
    >
      <div className="ns-dialog-header">
        <div>
          <h1 id="activity-dialog-title">Pipeline Activity</h1>
          <p>{logs.length} chronological event{logs.length === 1 ? '' : 's'}</p>
        </div>
        <button
          type="button"
          className="ns-icon-btn"
          aria-label="Close activity log"
          onClick={onClose}
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="ns-dialog-body">
        <div className="ns-status-log" style={{ maxHeight: 380 }}>
          {logs.length === 0 ? (
            <div>No pipeline events recorded yet.</div>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className={`ns-log-line ${
                  entry.type === 'error'
                    ? 'is-error'
                    : entry.type === 'success'
                      ? 'is-success'
                      : ''
                }`}
              >
                [{entry.timestamp}] {entry.message}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="ns-dialog-footer">
        <button type="button" className="ns-btn-outline-sm" onClick={onClearLogs}>
          <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
          <span>Clear History</span>
        </button>

        <button type="button" className="ns-choose-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  );
}
