import { useContext, useState, useEffect, useMemo } from 'react';
import { ShareContext } from '../context/ShareContext';
import { RequestContext } from '../context/RequestContext'; 
import { X, Share2, ArrowRight, Terminal, Inbox, Send, Users, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { customFetch } from '../services/customFetch';
import { useNavigate } from 'react-router-dom';

function SharedInboxModal({ isOpen, onClose }) {
  const { unreadShares, clearUnreadShare, sentShares } = useContext(ShareContext);
  const { setURL, setMethod, setRequest } = useContext(RequestContext); 
  const [activeTab, setActiveTab] = useState("received");
  const [isLoadingConfig, setIsLoadingConfig] = useState(false);
  
  const [sentShareDetails, setSentShareDetails] = useState({});
  const [isLoadingSent, setIsLoadingSent] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const navigate = useNavigate();

  const normalizedSentIds = useMemo(() => {
    return Array.isArray(sentShares) 
      ? sentShares 
      : sentShares 
        ? [sentShares] 
        : [];
  }, [sentShares]);

  useEffect(() => {
    if (!isOpen || activeTab !== "shared" || normalizedSentIds.length === 0) return;

    let isSubscribed = true;
    const fetchSentDetails = async () => {
      setIsLoadingSent(true);
      try {
        const detailsMap = {};
        await Promise.all(
          normalizedSentIds.map(async (id, index) => {
            const res = await customFetch(`${import.meta.env.VITE_BACKEND_URL}/api/share/recipients/${id}`);
            const payload = await res.json();
            const usernames = payload.data ?? payload;
            detailsMap[index] = Array.isArray(usernames) ? usernames : [];
          })
        );
        if (isSubscribed) {
          setSentShareDetails(detailsMap);
        }
      } catch (error) {
        console.error("Failed to fetch sent share details", error);
      } finally {
        if (isSubscribed) {
          setIsLoadingSent(false);
        }
      }
    };

    fetchSentDetails();
    return () => {
      isSubscribed = false;
    };
  }, [isOpen, activeTab, normalizedSentIds]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add("no-scroll");

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  
  const handleApplyConfig = async (item) => {
    setIsLoadingConfig(true);
    const res = await customFetch(`${import.meta.env.VITE_BACKEND_URL}/api/share/consume/${item.sharedDataId}`);
    const payload = await res.json();
    const data = (payload.data ?? payload).decrypted;
    setURL(data.url);
    setMethod(data.method);

    setRequest(prev => ({
      ...prev,
      headers: data.headers,
      query: data.query,
      body: data.body,
    }));
    clearUnreadShare(item.sharedDataId);
    setIsLoadingConfig(false);
    onClose();
    navigate("/endpoints");
  };

  const handleCardClick = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="p-modal-backdrop" onClick={onClose}>
      <motion.div 
        className="p-modal-surface u-flex u-flex-col" 
        style={{ maxWidth: 500, maxHeight: '85vh' }}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <div className="p-toolbar">
          <div className="u-flex u-items-center u-gap-2">
            <Share2 size={18} className="t-brand" />
            <h3 className="u-text-base u-semibold" style={{ margin: 0 }}>Configuration Activity</h3>
          </div>
          <button type="button" className="p-btn p-btn-sm p-btn-danger" onClick={onClose} title="Close Panel (ESC)">
            <X size={15} />
            <span>ESC</span>
          </button>
        </div>

        <div className="u-flex u-flex-col u-gap-3 u-p-4 u-overflow-hidden" style={{ flex: 1 }}>
          <div className="p-tabs">
            <button
              type="button"
              className={`p-tab u-flex-1 u-justify-center ${activeTab === "received" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("received");
                setExpandedIndex(null);
              }}
            >
              <Inbox size={15} />
              <span>Received</span>
              {unreadShares.length > 0 && (
                <span className={`p-pill p-pill-sm ${activeTab === "received" ? "c-brand" : "c-neutral"}`}>
                  {unreadShares.length}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`p-tab u-flex-1 u-justify-center ${activeTab === "shared" ? "active" : ""}`}
              onClick={() => setActiveTab("shared")}
            >
              <Send size={15} />
              <span>Shared by You</span>
              {normalizedSentIds.length > 0 && (
                <span className={`p-pill p-pill-sm ${activeTab === "shared" ? "c-brand" : "c-neutral"}`}>
                  {normalizedSentIds.length}
                </span>
              )}
            </button>
          </div>

          <div className="u-flex u-flex-col u-gap-2 u-scroll-y" style={{ maxHeight: '55vh' }}>
            {activeTab === "received" ? (
              unreadShares.length === 0 ? (
                <div className="p-empty u-flex u-flex-col u-items-center u-gap-2">
                  <Terminal size={24} style={{ opacity: 0.5 }} />
                  <p style={{ margin: 0 }}>No new received configurations.</p>
                </div>
              ) : (
                unreadShares.map((item, index) => (
                  <div key={item.sharedDataId || index} className="p-panel p-card-hover u-p-3 u-flex u-flex-col u-gap-2">
                    <div className="u-flex u-items-center u-justify-between u-text-sm">
                      <span>From: <strong className="t-brand">{item.from}</strong></span>
                      <button
                        type="button"
                        className="p-btn p-btn-ghost p-btn-icon"
                        onClick={() => clearUnreadShare(item.sharedDataId)}
                        aria-label="Dismiss shared config"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    {item.message && (
                      <p className="u-text-xs u-muted u-p-2 u-rounded-sm t-bg" style={{ margin: 0, fontStyle: 'italic' }}>
                        "{item.message}"
                      </p>
                    )}
                    <div className="u-flex u-justify-end">
                      <button type="button" className="p-btn p-btn-sm p-btn-primary" onClick={() => handleApplyConfig(item)}>
                        <span>{isLoadingConfig ? "Loading" : "Load Config"}</span>
                        {isLoadingConfig ? <Loader size={14} className="p-spin" /> : <ArrowRight size={14} />}
                      </button>
                    </div>
                  </div>
                ))
              )
            ) : (
              normalizedSentIds.length === 0 ? (
                <div className="p-empty u-flex u-flex-col u-items-center u-gap-2">
                  <Terminal size={24} style={{ opacity: 0.5 }} />
                  <p style={{ margin: 0 }}>You haven't shared any configurations yet.</p>
                </div>
              ) : isLoadingSent ? (
                <div className="p-empty u-flex u-flex-col u-items-center u-gap-2">
                  <Loader size={24} className="p-spin" style={{ opacity: 0.6 }} />
                  <p style={{ margin: 0 }}>Loading shared configurations...</p>
                </div>
              ) : (
                normalizedSentIds.map((id, index) => {
                  const isExpanded = expandedIndex === index;
                  const usernames = sentShareDetails[index] || [];

                  return (
                    <div 
                      key={id || index} 
                      className="p-card p-card-hover u-p-3 u-flex u-flex-col u-gap-2 u-pointer" 
                      onClick={() => handleCardClick(index)}
                    >
                      <div className="u-flex u-items-center u-justify-between u-gap-2 u-flex-wrap">
                        <span className="u-mono u-text-xs u-truncate u-min-w-0">
                          sharedID: <strong className="t-brand">{id}</strong>
                        </span>
                        <span className="p-pill p-pill-sm c-neutral u-shrink-0">
                          <Users size={12} />
                          <span>{usernames.length} remaining</span>
                        </span>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            className="u-border-t u-mt-2 u-overflow-hidden"
                            style={{ paddingTop: 8 }}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <p className="p-label u-mb-2" style={{ marginTop: 0 }}>Recipients List</p>
                            {usernames.length === 0 ? (
                              <p className="u-text-xs u-muted" style={{ margin: 0 }}>No recipients found.</p>
                            ) : (
                              <div className="u-flex u-flex-wrap u-gap-1">
                                {usernames.map((username, uIdx) => (
                                  <span key={uIdx} className="p-pill p-pill-sm c-neutral">{username}</span>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default SharedInboxModal;