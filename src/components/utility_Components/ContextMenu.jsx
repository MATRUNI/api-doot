import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import './ContextMenu.css';

export const ContextMenu = ({ isOpen, position, onClose, items = [], onShowPill, anchor }) => {
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [activeSubmenuIndex, setActiveSubmenuIndex] = useState(-1);
  const [submenuStyle, setSubmenuStyle] = useState({});
  const containerRef = useRef(null);
  const submenuRef = useRef(null);
  const itemRefs = useRef({});
  const closeTimerRef = useRef(null);
  const anchorMouseRef = useRef(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 600;

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleCloseSubmenu = (delay = 180, nextSubmenu = null) => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveSubmenu(nextSubmenu);
      setActiveSubmenuIndex(-1);
    }, delay);
  };

  const isMovingTowardSubmenu = (clientX, clientY) => {
    const anchorPt = anchorMouseRef.current;
    const subEl = submenuRef.current;
    if (!anchorPt || !subEl) return false;
    const rect = subEl.getBoundingClientRect();
    const nearX = anchorPt.x > rect.right ? rect.right : rect.left;
    const v1 = anchorPt;
    const v2 = { x: nearX, y: rect.top - 8 };
    const v3 = { x: nearX, y: rect.bottom + 8 };
    const pt = { x: clientX, y: clientY };
    const sign = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    const d1 = sign(pt, v1, v2);
    const d2 = sign(pt, v2, v3);
    const d3 = sign(pt, v3, v1);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  };

  const isNavigable = (item) => item && item.type !== 'separator' && item.type !== 'header' && !item.disabled;

  const getNextIndex = (current, dir, list) => {
    if (!list || list.length === 0) return -1;
    let idx = current;
    for (let i = 0; i < list.length; i++) {
      idx = (idx + dir + list.length) % list.length;
      if (isNavigable(list[idx])) return idx;
    }
    return -1;
  };

  useLayoutEffect(() => {
    if (!isOpen) {
      setActiveSubmenu(null);
      setActiveIndex(-1);
      setActiveSubmenuIndex(-1);
      return;
    }

    const handleOutsideClick = (e) => {
      if (e.target.closest('.context-menu-container') || e.target.closest('#workspace-context-btn')) return;
      onClose();
    };

    const handleWindowScroll = (e) => {
      if (e.target instanceof Element && e.target.closest('.context-menu-container')) return;
      onClose();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (activeSubmenu !== null) {
          setActiveSubmenu(null);
          setActiveSubmenuIndex(-1);
        } else {
          onClose();
        }
        return;
      }

      // Arrow Down
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (activeSubmenu !== null) {
          const subItems = items[activeSubmenu]?.submenu || [];
          setActiveSubmenuIndex((prev) => getNextIndex(prev, 1, subItems));
        } else {
          setActiveIndex((prev) => getNextIndex(prev, 1, items));
        }
        return;
      }

      // Arrow Up
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeSubmenu !== null) {
          const subItems = items[activeSubmenu]?.submenu || [];
          setActiveSubmenuIndex((prev) => getNextIndex(prev, -1, subItems));
        } else {
          setActiveIndex((prev) => getNextIndex(prev, -1, items));
        }
        return;
      }

      // Arrow Right: Open submenu
      if (e.key === 'ArrowRight') {
        if (activeSubmenu === null && activeIndex >= 0) {
          const currentItem = items[activeIndex];
          if (currentItem?.submenu && currentItem.submenu.length > 0) {
            e.preventDefault();
            setActiveSubmenu(activeIndex);
            const firstSubIndex = getNextIndex(-1, 1, currentItem.submenu);
            setActiveSubmenuIndex(firstSubIndex);
          }
        }
        return;
      }

      // Arrow Left: Close submenu
      if (e.key === 'ArrowLeft') {
        if (activeSubmenu !== null) {
          e.preventDefault();
          setActiveSubmenu(null);
          setActiveSubmenuIndex(-1);
        }
        return;
      }

      // Enter or Space: Trigger action
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (activeSubmenu !== null && activeSubmenuIndex >= 0) {
          const subItem = items[activeSubmenu]?.submenu?.[activeSubmenuIndex];
          if (subItem && isNavigable(subItem)) {
            if (subItem.copiedMessage && onShowPill) onShowPill(subItem.copiedMessage);
            if (subItem.onClick) subItem.onClick();
            onClose();
          }
        } else if (activeIndex >= 0) {
          const currentItem = items[activeIndex];
          if (currentItem && isNavigable(currentItem)) {
            if (currentItem.submenu && currentItem.submenu.length > 0) {
              setActiveSubmenu(activeIndex);
              const firstSubIndex = getNextIndex(-1, 1, currentItem.submenu);
              setActiveSubmenuIndex(firstSubIndex);
            } else {
              if (currentItem.copiedMessage && onShowPill) onShowPill(currentItem.copiedMessage);
              if (currentItem.onClick) currentItem.onClick();
              onClose();
            }
          }
        }
        return;
      }
    };

    const isBottomRight = anchor === 'bottom-right';

    const timer = setTimeout(() => {
      window.addEventListener('click', handleOutsideClick, true);
      window.addEventListener('contextmenu', handleOutsideClick, true);
      window.addEventListener('keydown', handleKeyDown, true);
      if (!isBottomRight) {
        window.addEventListener('scroll', handleWindowScroll, true);
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      clearCloseTimer();
      window.removeEventListener('click', handleOutsideClick, true);
      window.removeEventListener('contextmenu', handleOutsideClick, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      if (!isBottomRight) {
        window.removeEventListener('scroll', handleWindowScroll, true);
      }
    };
  }, [isOpen, onClose, activeIndex, activeSubmenu, activeSubmenuIndex, items, onShowPill, anchor]);

  useLayoutEffect(() => {
    if (activeSubmenu === null || isMobile) return;
    const containerEl = containerRef.current;
    const itemEl = itemRefs.current[activeSubmenu];
    if (!containerEl || !itemEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    const isBottomRightAnchor = anchor === 'bottom-right';
    const subItems = items[activeSubmenu]?.submenu || [];
    const subHeight = subItems.length * 36 + 16;
    const openUpSub = isBottomRightAnchor ? true : (itemRect.top + subHeight > window.innerHeight - 10);

    setSubmenuStyle(
      openUpSub
        ? { bottom: `${Math.max(-4, containerRect.bottom - itemRect.bottom - 4)}px`, top: 'auto' }
        : { top: `${Math.max(-4, itemRect.top - containerRect.top - 4)}px`, bottom: 'auto' }
    );
  }, [activeSubmenu, anchor, items, isMobile]);

  const isBottomRight = anchor === 'bottom-right';
  const menuWidth = 210;
  const submenuWidth = 190;
  const menuHeight = items.reduce(
    (acc, item) => acc + (item.type === 'separator' ? 9 : item.type === 'header' ? 24 : 36),
    16
  );

  // Awareness: Main menu horizontal position (opens right of cursor by default, flips to left if constrained)
  const openLeft = position.x + menuWidth > window.innerWidth - 10;
  const constrainedX = openLeft
    ? Math.max(10, position.x - menuWidth)
    : Math.min(position.x, window.innerWidth - menuWidth - 10);

  // Awareness: Main menu vertical position (opens downward by default, flips upward if constrained)
  const openUp = position.y + menuHeight > window.innerHeight - 10;
  const constrainedY = openUp
    ? Math.max(10, position.y - menuHeight)
    : Math.min(position.y, window.innerHeight - menuHeight - 10);

  // Awareness: Submenu horizontal direction (flips to left if main menu opened left, or no room on the right)
  const submenuOpenLeft = isBottomRight ? true : (openLeft || constrainedX + menuWidth + submenuWidth > window.innerWidth - 10);
  const mainTransformOrigin = isBottomRight
    ? 'bottom right'
    : `${openUp ? 'bottom' : 'top'} ${openLeft ? 'right' : 'left'}`;

  // Helper to render submenu surface
  const renderSubmenu = (subItems, subOpenUp, subTransformOrigin, extraStyle = {}, isDesktopPortal = false, subKey = 'sub') => (
    <motion.div
      key={subKey}
      ref={isDesktopPortal ? submenuRef : undefined}
      className={`context-menu-surface submenu-surface ${submenuOpenLeft ? 'open-left' : 'open-right'} ${subOpenUp ? 'open-up' : 'open-down'}`}
      style={{ transformOrigin: subTransformOrigin, ...extraStyle }}
      onMouseEnter={isDesktopPortal ? clearCloseTimer : undefined}
      onMouseLeave={isDesktopPortal ? () => scheduleCloseSubmenu(120, null) : undefined}
      initial={{
        opacity: 0,
        scale: 0.95,
        x: submenuOpenLeft ? 6 : -6,
        y: subOpenUp ? 4 : -4,
      }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={{
        opacity: 0,
        scale: 0.95,
        x: submenuOpenLeft ? 6 : -6,
        y: subOpenUp ? 4 : -4,
      }}
      transition={{ duration: 0.1, ease: 'easeOut' }}
    >
      {subItems.map((subItem, subIndex) => {
        if (subItem.type === 'separator') {
          return <div key={`sub-sep-${subIndex}`} className="context-menu-separator" />;
        }

        if (subItem.type === 'header') {
          return (
            <div key={`sub-hdr-${subIndex}`} className="context-menu-header">
              {subItem.label}
            </div>
          );
        }

        const isSubCheckedType = subItem.type === 'checkbox' || typeof subItem.checked === 'boolean';
        const SubIcon = subItem.icon;
        const isSubItemFocused = activeSubmenuIndex === subIndex;

        return (
          <button
            key={subItem.label || subIndex}
            className={`context-menu-item ${subItem.danger ? 'danger' : ''} ${subItem.disabled ? 'disabled' : ''} ${isSubItemFocused ? 'active' : ''}`}
            disabled={subItem.disabled}
            onMouseEnter={() => setActiveSubmenuIndex(subIndex)}
            onClick={(e) => {
              e.stopPropagation();
              if (subItem.copiedMessage && onShowPill) {
                onShowPill(subItem.copiedMessage);
              }
              if (subItem.onClick) subItem.onClick();
              onClose();
            }}
          >
            {isSubCheckedType ? (
              subItem.checked ? (
                <Check size={14} className="context-menu-check-icon" />
              ) : (
                <span className="context-menu-check-spacer" />
              )
            ) : (
              SubIcon && <SubIcon className="context-menu-icon" size={14} />
            )}
            <span className="context-menu-label">{subItem.label}</span>
            {subItem.shortcut && <span className="context-menu-shortcut">{subItem.shortcut}</span>}
          </button>
        );
      })}
    </motion.div>
  );

  const activeSubmenuItem = activeSubmenu !== null ? items[activeSubmenu] : null;
  const activeSubmenuOpenUp = isBottomRight ? true : Boolean(submenuStyle.bottom && submenuStyle.bottom !== 'auto');
  const activeSubmenuTransformOrigin = `${activeSubmenuOpenUp ? 'bottom' : 'top'} ${submenuOpenLeft ? 'right' : 'left'}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="context-menu-root"
          ref={containerRef}
          className={`context-menu-container ${isBottomRight ? 'bottom-right-anchor' : ''}`}
          style={
            isBottomRight
              ? undefined
              : {
                  top: `${constrainedY}px`,
                  left: `${constrainedX}px`,
                }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
        >
        <motion.div
          className="context-menu-surface"
          style={{
            transformOrigin: mainTransformOrigin,
            ...(!isBottomRight
              ? { maxHeight: `${Math.max(160, window.innerHeight - constrainedY - 12)}px` }
              : {}),
          }}
          initial={{
            opacity: 0,
            scale: 0.95,
            y: isBottomRight ? 6 : (openUp ? 4 : -4),
            x: isBottomRight ? 0 : (openLeft ? 4 : -4),
          }}
          animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
          exit={{
            opacity: 0,
            scale: 0.95,
            y: isBottomRight ? 6 : (openUp ? 4 : -4),
            x: isBottomRight ? 0 : (openLeft ? 4 : -4),
          }}
          transition={{ duration: 0.1, ease: 'easeOut' }}
        >
          {items.map((item, index) => {
            if (item.type === 'separator') {
              return <div key={`sep-${index}`} className="context-menu-separator" />;
            }

            if (item.type === 'header') {
              return (
                <div key={`header-${index}`} className="context-menu-header">
                  {item.label}
                </div>
              );
            }

            const isCheckedType = item.type === 'checkbox' || typeof item.checked === 'boolean';
            const IconComponent = item.icon;
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isSubmenuOpen = activeSubmenu === index;
            const isItemFocused = (activeIndex === index && activeSubmenu === null) || isSubmenuOpen;

            // Submenu vertical awareness for this specific item
            const itemTop = items
              .slice(0, index)
              .reduce((acc, it) => acc + (it.type === 'separator' ? 9 : it.type === 'header' ? 24 : 36), 8);
            const subHeight = (item.submenu?.length || 0) * 36 + 16;
            const submenuOpenUp = isBottomRight ? true : (constrainedY + itemTop + subHeight > window.innerHeight - 10);
            const submenuTransformOrigin = `${submenuOpenUp ? 'bottom' : 'top'} ${submenuOpenLeft ? 'right' : 'left'}`;

            return (
              <div
                key={item.label || index}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className="context-menu-item-wrapper"
                onMouseMove={(e) => {
                  if (hasSubmenu && activeSubmenu === index) {
                    anchorMouseRef.current = { x: e.clientX, y: e.clientY };
                  }
                }}
                onMouseEnter={(e) => {
                  if (
                    activeSubmenu !== null &&
                    activeSubmenu !== index &&
                    !isMobile &&
                    isMovingTowardSubmenu(e.clientX, e.clientY)
                  ) {
                    scheduleCloseSubmenu(200, hasSubmenu ? index : null);
                    return;
                  }
                  clearCloseTimer();
                  setActiveIndex(index);
                  if (hasSubmenu) {
                    anchorMouseRef.current = { x: e.clientX, y: e.clientY };
                    setActiveSubmenu(index);
                    setActiveSubmenuIndex(-1);
                  } else {
                    setActiveSubmenu(null);
                    setActiveSubmenuIndex(-1);
                  }
                }}
                onMouseLeave={() => {
                  if (hasSubmenu && !isMobile) scheduleCloseSubmenu(120, null);
                }}
              >
                <button
                  className={`context-menu-item ${item.danger ? 'danger' : ''} ${item.disabled ? 'disabled' : ''} ${isItemFocused ? 'active' : ''}`}
                  disabled={item.disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (hasSubmenu) {
                      setActiveSubmenu((prev) => (prev === index ? null : index));
                      return;
                    }
                    if (item.copiedMessage && onShowPill) {
                      onShowPill(item.copiedMessage);
                    }
                    if (item.onClick) item.onClick();
                    onClose();
                  }}
                >
                  {isCheckedType ? (
                    item.checked ? (
                      <Check size={14} className="context-menu-check-icon" />
                    ) : (
                      <span className="context-menu-check-spacer" />
                    )
                  ) : (
                    IconComponent && <IconComponent className="context-menu-icon" size={14} />
                  )}
                  <span className="context-menu-label">{item.label}</span>
                  {item.shortcut && <span className="context-menu-shortcut">{item.shortcut}</span>}
                  {hasSubmenu && (
                    submenuOpenLeft ? (
                      <ChevronLeft size={14} className="context-menu-submenu-arrow" />
                    ) : (
                      <ChevronRight size={14} className="context-menu-submenu-arrow" />
                    )
                  )}
                </button>

                {/* Inline Submenu rendering for mobile */}
                <AnimatePresence>
                  {isMobile && hasSubmenu && isSubmenuOpen && renderSubmenu(item.submenu, submenuOpenUp, submenuTransformOrigin, {}, false, `mobile-sub-${index}`)}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Desktop Submenu rendered outside scrolling surface so overflow-y: auto never clips it */}
        <AnimatePresence>
          {!isMobile && activeSubmenuItem?.submenu?.length > 0 && renderSubmenu(
            activeSubmenuItem.submenu,
            activeSubmenuOpenUp,
            activeSubmenuTransformOrigin,
            submenuStyle,
            true,
            `desktop-sub-${activeSubmenu}`
          )}
        </AnimatePresence>
      </motion.div>
      )}
    </AnimatePresence>
  );
};