import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import '../style/ConfirmModal.css';

export default function ConfirmModal({
  isOpen,
  title = 'CONFIRM_ACTION',
  message,
  confirmLabel = 'CONFIRM',
  cancelLabel = 'CANCEL',
  danger = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel?.();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onConfirm, onCancel]);

  const Icon = danger ? ShieldAlert : AlertTriangle;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="confirm-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => onCancel?.()}
        >
          <motion.div
            className={`confirm-modal-card ${danger ? 'danger' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-modal-topbar">
              <span id="confirm-modal-title" className="confirm-modal-title-wrap">
                <Icon size={15} className="confirm-modal-icon" />
                <span>{title}</span>
              </span>
              <button
                type="button"
                className="confirm-modal-close"
                onClick={() => onCancel?.()}
                aria-label="Close confirmation dialog"
              >
                <X size={15} />
              </button>
            </div>

            <div className="confirm-modal-body">
              <p className="confirm-modal-message">{message}</p>
            </div>

            <div className="confirm-modal-actions">
              <button
                type="button"
                className="confirm-modal-btn cancel"
                onClick={() => onCancel?.()}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`confirm-modal-btn confirm ${danger ? 'danger' : ''}`}
                onClick={() => onConfirm?.()}
                autoFocus
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
