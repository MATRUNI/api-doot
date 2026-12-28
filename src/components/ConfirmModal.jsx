import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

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
          className="p-modal-backdrop"
          style={{ zIndex: 'var(--z-context)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => onCancel?.()}
        >
          <motion.div
            className={`p-modal-surface ${danger ? 't-border' : ''}`}
            style={{
              maxWidth: 440,
              ...(danger ? { borderColor: 'rgba(248, 81, 73, 0.35)' } : {}),
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-toolbar u-bg-input u-py-3 u-px-4">
              <span id="confirm-modal-title" className="u-inline-flex u-items-center u-gap-2 u-mono u-text-xs u-bold u-upper">
                <Icon size={15} style={{ color: danger ? 'var(--status-err)' : 'var(--brand-color)', flexShrink: 0 }} />
                <span>{title}</span>
              </span>
              <button
                type="button"
                className="p-btn p-btn-ghost p-btn-icon"
                onClick={() => onCancel?.()}
                aria-label="Close confirmation dialog"
              >
                <X size={15} />
              </button>
            </div>

            <div className="u-p-4">
              <p className="u-text-sm" style={{ margin: 0, lineHeight: 1.55, wordBreak: 'break-word' }}>{message}</p>
            </div>

            <div className="u-flex u-items-center u-justify-end u-gap-2 u-p-3 u-px-4 u-stack-mobile">
              <button
                type="button"
                className="p-btn u-full-mobile"
                onClick={() => onCancel?.()}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`p-btn u-full-mobile ${danger ? 'c-err-solid' : 'p-btn-primary'}`}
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
