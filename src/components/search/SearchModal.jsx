import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Terminal } from 'lucide-react';
import { searchItems } from './searchService';

export default function SearchModal({
  isOpen,
  onClose,
  items = [],
  fields = ['title', 'description', 'content'],
  onSelect,
  renderItem,
  placeholder = 'Search...',
  emptyLabel = 'No results found'
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const results = useMemo(() => searchItems(items, query, fields), [items, query, fields]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (results.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = results[activeIdx];
        if (chosen && onSelect) {
          onSelect(chosen);
          setQuery('');
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, activeIdx, onSelect, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="p-modal-backdrop" onClick={onClose}>
          <motion.div
            className="p-modal-surface u-flex u-flex-col"
            style={{ maxWidth: 540, maxHeight: '85vh' }}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="p-toolbar">
              <div className="u-flex u-items-center u-gap-2 u-flex-1 u-min-w-0">
                <Search size={18} className="t-brand u-shrink-0" />
                <input
                  type="text"
                  placeholder={placeholder}
                  autoFocus
                  className="search-modal-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="p-btn p-btn-sm p-btn-danger"
                onClick={onClose}
                title="Close Panel (ESC)"
              >
                <X size={15} />
                <span>ESC</span>
              </button>
            </div>

            {query.trim() !== '' && (
              <div className="u-flex u-flex-col u-gap-2 u-scroll-y u-p-4" style={{ maxHeight: 360 }}>
                {results.length > 0 ? (
                  results.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <div
                        key={item.id || item._id || idx}
                        className={`p-card p-card-hover u-p-3 u-flex u-flex-col u-gap-1 u-pointer ${isActive ? 'c-brand' : ''}`}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => {
                          if (onSelect) onSelect(item);
                          setQuery('');
                          onClose();
                        }}
                      >
                        {renderItem ? (
                          renderItem(item, isActive)
                        ) : (
                          <>
                            <span className="u-text-sm u-semibold t-text">{item.title || item.name}</span>
                            {item.description && <span className="u-text-xs u-muted">{item.description}</span>}
                          </>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-empty u-flex u-flex-col u-items-center u-gap-2">
                    <Terminal size={24} style={{ opacity: 0.5 }} />
                    <p style={{ margin: 0 }}>{emptyLabel} for "{query}"</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
