import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LibraryContext } from '../context/LibraryContext';
import ApiDocumentation from './ApiDocumentation';
import SteedLoader from './SteedLoader';
import { X } from 'lucide-react';
import callConfigAPI from '../services/callConfig';
import { ConfigApiContext } from '../context/ConfigureApiContext';

export default function ApiDocumentationModal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { APIList } = useContext(LibraryContext);
  const { configAPI, setConfigAPI } = useContext(ConfigApiContext);
  const [configData, setConfigData] = useState(() => (configAPI.has(id) ? configAPI.get(id) : null));
  const [loading, setLoading] = useState(() => !configAPI.has(id));
  const [error, setError] = useState(null);
  const targetApi = APIList?.find((api) => api._id === id);

  const handleClose = () => {
    navigate('/fetch');
  };

  useEffect(() => {
    document.body.classList.add('no-scroll');
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    let cancelled = false;
    async function getAPIConfig() {
      if (configAPI.has(id)) {
        setConfigData(configAPI.get(id));
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await callConfigAPI(id);
        if (cancelled) return;
        setConfigData(data.data);
        setConfigAPI((prev) => {
          const updated = new Map(prev);
          updated.set(id, data.data);
          return updated;
        });
      } catch (err) {
        console.error("Failed to load config:", err);
        if (!cancelled) {
          setError(err?.message || "FAILED_TO_LOAD_API_SPEC");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    getAPIConfig();

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('no-scroll');
    };
  }, [id]);

  if (!targetApi) return null;

  return (
    <div 
      className="p-modal-backdrop" 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="p-modal-surface p-modal-lg u-relative" style={{ maxWidth: 1200, height: '88vh' }}>
        <div className="u-flex u-flex-col u-flex-1 u-min-w-0 u-overflow-hidden" style={{ minHeight: 0 }}>
          <button 
            type="button"
            className="p-btn p-btn-sm p-btn-danger" 
            style={{ position: 'absolute', top: 12, right: 12, zIndex: 30 }}
            onClick={handleClose} 
            title="Close Panel (ESC)"
          >
            <X size={15} />
            <span>ESC</span>
          </button>

          {loading ? (
            <div className="u-flex u-items-center u-justify-center u-flex-1">
              <SteedLoader statusText="LOADING_API_SPEC" />
            </div>
          ) : error || !configData ? (
            <div className="u-flex u-items-center u-justify-center u-flex-1 u-mono u-muted">
              {error || "FAILED_TO_LOAD_API_SPEC"}
            </div>
          ) : (
            <ApiDocumentation apiConfig={configData} onClose={handleClose} />
          )}
        </div>
      </div>
    </div>
  );
}