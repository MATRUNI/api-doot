import { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { Share2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import "../style/FloatingSharedIndicator.css";
import { ShareContext } from '../context/ShareContext';
import { MobileContext } from '../context/MobileContext';

function FloatingSharedIndicator({ onOpenInbox }) {
  const { unreadShares, sentShares } = useContext(ShareContext);
  const { isMobile } = useContext(MobileContext);
  const location = useLocation();

  const isChatOnMobile = isMobile && location.pathname === '/chat';

  if (isChatOnMobile) {
    return null;
  }

  return (
    <AnimatePresence>
      {(unreadShares.length > 0 || sentShares) && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="floating-shared-badge t-glass u-flex u-items-center u-gap-2 u-pointer u-select-none"
          onClick={onOpenInbox}
          title="Click to view shared configurations"
        >
          <Share2 size={16} className="t-brand" />
          <span className="u-text-xs u-semibold">Shared</span>
          <span className="p-pill p-pill-sm c-brand-solid">{unreadShares.length||1}</span>
          <Sparkles size={14} className="t-brand" style={{ opacity: 0.8 }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default FloatingSharedIndicator;