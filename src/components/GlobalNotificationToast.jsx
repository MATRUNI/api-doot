import { useContext, useEffect } from 'react';
import { Share2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { ShareContext } from '../context/ShareContext';

function GlobalNotificationToast() {
  const { toastQueue, removeTopToast } = useContext(ShareContext);

  const currentToast = toastQueue[0];

  useEffect(() => {
    if (!currentToast) return;

    // Auto-dismiss current toast after 5 seconds, then pop the next one
    const timer = setTimeout(() => {
      removeTopToast();
    }, 5000);

    return () => clearTimeout(timer);
  }, [currentToast, removeTopToast]);

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 'var(--z-context)', pointerEvents: 'none' }}>
      <AnimatePresence>
        {currentToast && (
          <motion.div 
            key={currentToast.sharedDataId || Math.random()} 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="p-panel u-flex u-items-center u-gap-3 u-p-3 u-px-4 u-w-full"
            style={{
              pointerEvents: 'auto',
              maxWidth: 380,
              borderLeft: '4px solid var(--brand-color)',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div className="u-flex u-items-center u-justify-center u-rounded-sm c-brand u-shrink-0" style={{ width: 36, height: 36 }}>
              <Share2 size={20} />
            </div>
            <div className="u-flex u-flex-col u-flex-1 u-min-w-0" style={{ gap: 2 }}>
              <h4 className="u-text-sm u-semibold t-text" style={{ margin: 0 }}>{currentToast.from || "Someone"} shared a config!</h4>
              <p className="u-text-xs u-muted u-truncate" style={{ margin: 0 }}>{currentToast.message || "New API configuration received."}</p>
            </div>
            <button 
              type="button"
              className="p-btn p-btn-ghost p-btn-icon u-shrink-0"
              onClick={removeTopToast}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GlobalNotificationToast;