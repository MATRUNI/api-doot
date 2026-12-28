import { createContext, useCallback, useContext, useRef, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';

const ConfirmContext = createContext({
  confirm: async () => false,
});

export function ConfirmProvider({ children }) {
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    title: 'CONFIRM_ACTION',
    message: '',
    confirmLabel: 'CONFIRM',
    cancelLabel: 'CANCEL',
    danger: false,
  });

  const resolverRef = useRef(null);
  const callbacksRef = useRef({ onConfirm: null, onCancel: null });

  const closeWithResult = useCallback((confirmed) => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    const { onConfirm, onCancel } = callbacksRef.current;
    callbacksRef.current = { onConfirm: null, onCancel: null };

    const resolve = resolverRef.current;
    resolverRef.current = null;

    if (confirmed) {
      onConfirm?.();
    } else {
      onCancel?.();
    }
    resolve?.(confirmed);
  }, []);

  const confirm = useCallback((options) => {
    const normalized = typeof options === 'string' ? { message: options } : (options || {});

    if (resolverRef.current) {
      resolverRef.current(false);
    }

    callbacksRef.current = {
      onConfirm: normalized.onConfirm || null,
      onCancel: normalized.onCancel || null,
    };

    setDialogState({
      isOpen: true,
      title: normalized.title || 'CONFIRM_ACTION',
      message: normalized.message || 'Are you sure you want to continue?',
      confirmLabel: normalized.confirmLabel || 'CONFIRM',
      cancelLabel: normalized.cancelLabel || 'CANCEL',
      danger: Boolean(normalized.danger),
    });

    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <ConfirmModal
        isOpen={dialogState.isOpen}
        title={dialogState.title}
        message={dialogState.message}
        confirmLabel={dialogState.confirmLabel}
        cancelLabel={dialogState.cancelLabel}
        danger={dialogState.danger}
        onConfirm={() => closeWithResult(true)}
        onCancel={() => closeWithResult(false)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
