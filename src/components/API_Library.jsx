import React, { memo, useContext, useCallback, useState, useMemo } from 'react';
import { RequestContext } from '../context/RequestContext';
import { useNavigate } from 'react-router-dom';
import { LibraryContext } from '../context/LibraryContext';
import { TabContext } from '../context/TabContext';
import { ContextMenuContext } from '../context/ContextMenuContext';
import { 
  BookOpen, 
  Sparkles, 
  Terminal, 
  ArrowRight, 
  PlusSquare, 
  Copy, 
  Play, 
  Link, 
  Tag, 
  User, 
  Layers,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cardVariants, gridVariants } from '../animations/Motion';
import { generateCodeSnippet } from '../utils/codeGenerators';
import { CustomDropdown } from './utility_Components/CustomDropdown';
import { sortList, filterList } from '../utils/listUtils';
import { getDeveloperName } from '../utils/apiListUtils';

const LIBRARY_SORT_OPTIONS = [
  { value: 'default', label: 'Sort: Default' },
  { value: 'name', label: 'Sort: Name' },
  { value: 'developer', label: 'Sort: Developer' },
  { value: 'category', label: 'Sort: Category' },
  { value: 'method', label: 'Sort: Method' }
];

const LIBRARY_SORT_ACCESSORS = {
  name: 'name',
  developer: (api) => getDeveloperName(api),
  category: 'category',
  method: 'method'
};

const LIBRARY_SEARCH_FIELDS = [
  'name',
  'description',
  'category',
  'method',
  'endpoint',
  (api) => getDeveloperName(api)
];

function API_Library({ onRefresh }) {
  const { setURL, setMethod } = useContext(RequestContext);
  const { APIList } = useContext(LibraryContext);
  const { handleAddTab } = useContext(TabContext) || {};
  const { openContextMenu, copyToClipboard } = useContext(ContextMenuContext);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [sortDir, setSortDir] = useState('asc');

  const displayedApis = useMemo(() => {
    const filtered = filterList(APIList, {
      search: searchQuery,
      searchFields: LIBRARY_SEARCH_FIELDS
    });
    return sortList(filtered, {
      sortBy,
      sortDir,
      accessors: LIBRARY_SORT_ACCESSORS
    });
  }, [APIList, searchQuery, sortBy, sortDir]);

  const handleConfigure = useCallback((api) => {
    setMethod(api.method);
    setURL(api.endpoint);
    navigate('/endpoints');
  }, [setMethod, setURL, navigate]);

  const handleOpenInNewTab = useCallback((api) => {
    if (handleAddTab) {
      handleAddTab({
        url: api.endpoint,
        method: api.method,
        alias: api.name
      });
    } else {
      setMethod(api.method);
      setURL(api.endpoint);
    }
    navigate('/endpoints');
  }, [handleAddTab, setMethod, setURL, navigate]);

  const handleCardContextMenu = useCallback((e, api) => {
    e.preventDefault();
    e.stopPropagation();

    const curlSnippet = generateCodeSnippet("curl", "curl", {
      url: api.endpoint,
      method: api.method || "GET",
      headers: [],
      query: [],
      body: ""
    });

    openContextMenu(e, [
      { type: "header", label: `${api.name} (${api.method})` },
      {
        label: "Configure in Workbench",
        icon: Play,
        shortcut: "Enter",
        onClick: () => handleConfigure(api)
      },
      {
        label: "Open in New Workbench Tab",
        icon: PlusSquare,
        shortcut: "Alt+N",
        onClick: () => handleOpenInNewTab(api)
      },
      { type: "separator" },
      {
        label: "Browse Available Endpoints",
        icon: BookOpen,
        disabled: !api.hasConfig,
        onClick: () => navigate(`/fetch/api/${api._id}`)
      },
      { type: "separator" },
      { type: "header", label: "Quick Copy" },
      {
        label: "Copy Endpoint URL",
        icon: Link,
        onClick: () => copyToClipboard(api.endpoint, "Copied endpoint URL!")
      },
      {
        label: "Copy as cURL",
        icon: Terminal,
        onClick: () => copyToClipboard(curlSnippet, "Copied as cURL!")
      },
      {
        label: "Copy Method & URL",
        icon: Copy,
        onClick: () => copyToClipboard(`${api.method} ${api.endpoint}`, "Copied method & URL!")
      },
      { type: "separator" },
      {
        label: "API Details",
        icon: Tag,
        submenu: [
          { label: `Category: ${api.category || 'General'}`, icon: Tag, disabled: true },
          { label: `Response: ${api.responseType || 'JSON'}`, icon: Layers, disabled: true },
          ...(api.developer ? [{ label: `Developer: ${api.developer}`, icon: User, disabled: true }] : [])
        ]
      }
    ]);
  }, [openContextMenu, handleConfigure, handleOpenInNewTab, navigate, copyToClipboard]);

  return (
    <div className="u-flex u-flex-col u-gap-4">
      <div className="p-card u-p-3 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
        <div className="u-flex u-items-center u-gap-2 u-flex-1" style={{ minWidth: 220, maxWidth: 420 }}>
          <Search size={14} className="u-muted" style={{ flexShrink: 0 }} />
          <input
            type="text"
            className="p-input u-text-xs"
            placeholder="Search APIs by name, category, method, or developer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
          <span className="p-badge u-mono">
            {displayedApis.length} / {APIList.length} APIs
          </span>

          <div className="u-flex u-items-center u-gap-1">
            <div style={{ minWidth: 155 }}>
              <CustomDropdown
                value={sortBy}
                options={LIBRARY_SORT_OPTIONS}
                icon={<ArrowUpDown size={13} />}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setSortDir('asc');
                }}
              />
            </div>
            {sortBy !== 'default' && (
              <button
                type="button"
                className="p-btn p-btn-icon"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                title={sortDir === 'asc' ? 'Ascending (click to reverse)' : 'Descending (click to reverse)'}
              >
                {sortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
              </button>
            )}
          </div>

          {onRefresh && (
            <button
              type="button"
              className="p-btn p-btn-icon"
              onClick={onRefresh}
              title="Refresh Library"
            >
              <RefreshCw size={13} />
            </button>
          )}
        </div>
      </div>

      {displayedApis.length === 0 ? (
        <div className="p-card u-p-6 u-muted u-text-sm u-text-center">
          No APIs match "{searchQuery}".
        </div>
      ) : (
        <motion.div 
          className="api-grid"
          variants={gridVariants}
          initial="hidden"
          animate="visible"
        >
          {displayedApis.map((api) => {
        const isFeatured = api.priority === 100;
        return (
          <motion.div 
            key={api._id}
            className={`api-card ${isFeatured ? 'featured-card' : ''}`}
            variants={cardVariants}
            tabIndex={0}
            role="article"
            aria-label={`${api.name} API`}
            onContextMenu={(e) => handleCardContextMenu(e, api)}
            onKeyDown={(e) => {
              if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
                handleCardContextMenu(e, api);
              }
            }}
          >
            {isFeatured && (
              <div className="featured-ribbon">
                <Sparkles size={12} />
                {`By ${api.developer}`}
              </div>
            )}
            <div className="u-flex u-items-center u-justify-between u-gap-2 u-flex-wrap u-mb-4">
              <div className="p-badge c-brand u-upper">
                <Terminal size={13}/>
                {api.category}
              </div>
              <div className="p-badge c-neutral response-tag">
                <span className="p-pulse-dot"></span>
                {api.responseType}
              </div>
            </div>

            <h3>{api.name}</h3>
            <p>{api.description}</p>

            <div className="endpoint-preview">
              <code className={`method-${api.method}`}>{api.method}</code>
              <span>{api.endpoint}</span>
              
              <button 
                className={`btn ${api.hasConfig ? "docs-icon-btn" : ""}`}
                disabled={!api.hasConfig}
                title="Browse Available Endpoints"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/fetch/api/${api._id}`);
                }}
              >
                <BookOpen size={14} className="docs-icon" />
              </button>
            </div>

            <button 
              className="configure-btn t-accent-bg u-w-full u-flex u-items-center u-justify-between" 
              onClick={() => handleConfigure(api)}
            >
              Configure in Endpoints
              <ArrowRight size={18}/>
            </button>
          </motion.div>
        );
      })}
        </motion.div>
      )}
    </div>
  );
}

export default memo(API_Library);