import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../style/ApiDocumentation.css';
import { RequestContext } from '../context/RequestContext';
import { TabContext } from '../context/TabContext';
import { ContextMenuContext } from '../context/ContextMenuContext';
import { 
  Play, 
  PlusSquare, 
  Copy, 
  Terminal, 
  Link, 
  RotateCcw, 
  Sparkles, 
  X, 
  Code, 
  FileText,
  Menu
} from 'lucide-react';
import { generateCodeSnippet } from '../utils/codeGenerators';

export default function ApiDocumentation({ apiConfig, onClose }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    title = "API Reference Console",
    baseUrl = "https://api.example.com",
    endpoints = []
  } = apiConfig || {};

  const [activeTab, setActiveTab] = useState(null);
  const [simulatedResponse, setSimulatedResponse] = useState(null);
  
  const [pathParams, setPathParams] = useState({});
  const [queryParams, setQueryParams] = useState({});
  
  const [bodyPayload, setBodyPayload] = useState("");
  const [isLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { setURL, setMethod } = useContext(RequestContext);
  const { handleAddTab } = useContext(TabContext) || {};
  const { openContextMenu, copyToClipboard } = useContext(ContextMenuContext);

  const currentEp = endpoints.find(e => e.id === activeTab);

  const handleTabChange = useCallback((ep) => {
    setActiveTab(ep.id);
    setIsSidebarOpen(false);

    // 1. Extract and map Path Variables (e.g., /:id)
    const segments = ep.path.split('/');
    const extractedPaths = {};
    segments.forEach(seg => {
      if (seg.startsWith(':')) {
        const paramName = seg.replace(':', '');
        extractedPaths[paramName] = ep.defaultParams?.[paramName] || '';
      }
    });
    setPathParams(extractedPaths);

    // 2. Extract and map Query Parameters (e.g., ?page=1)
    const extractedQueries = {};
    if (ep.queryParams) {
      ep.queryParams.forEach(q => {
        extractedQueries[q.name] = q.defaultValue || '';
      });
    }
    setQueryParams(extractedQueries);

    // 3. Hydrate interactive body blocks
    if (ep.body) {
      setBodyPayload(JSON.stringify(ep.body, null, 2));
    } else {
      setBodyPayload("");
    }

    // 4. Handle Mock Server Responses
    if (ep.method === 'GET') {
      setSimulatedResponse(ep.response);
    } else {
      setSimulatedResponse(null);
    }
  }, []);

  useEffect(() => {
    if (endpoints.length > 0) {
      const target = endpoints.find(e => e.id === id) || endpoints[0];
      if (target) {
        handleTabChange(target);
      }
    }
  }, [id, endpoints, handleTabChange]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (onClose) {
          onClose();
        } else {
          navigate('/fetch');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, navigate]);

  const handlePathParamChange = (param, value) => {
    setPathParams(prev => ({ ...prev, [param]: value }));
  };

  const handleQueryParamChange = (param, value) => {
    setQueryParams(prev => ({ ...prev, [param]: value }));
  };

  // Dynamically compiles: baseUrl + replaced/path/:variables + ?computed=query&strings
  const computeComputedUrl = useCallback((ep = currentEp) => {
    if (!ep) return "";
    
    let generatedPath = ep.path;
    Object.keys(pathParams).forEach(key => {
      generatedPath = generatedPath.replace(`:${key}`, pathParams[key] || `:${key}`);
    });

    // Build the query string dynamically if values exist
    const activeQueries = Object.entries(queryParams)
      .filter(([_, value]) => value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');

    const queryString = activeQueries ? `?${activeQueries}` : '';
    
    return `${baseUrl}${generatedPath}${queryString}`;
  }, [currentEp, pathParams, queryParams, baseUrl]);

  const executeApiCall = useCallback(() => {
    if (!currentEp) return;
    setURL(computeComputedUrl());
    setMethod(currentEp.method);
    navigate('/endpoints');
  }, [currentEp, computeComputedUrl, setURL, setMethod, navigate]);

  const handleOpenInNewTab = useCallback((ep = currentEp) => {
    if (!ep) return;
    const computedUrl = computeComputedUrl(ep);
    if (handleAddTab) {
      handleAddTab({
        url: computedUrl,
        method: ep.method,
        alias: ep.path,
        request: {
          body: bodyPayload || (ep.body ? JSON.stringify(ep.body, null, 2) : ""),
          contentType: "application/json",
          headers: [],
          query: []
        }
      });
    } else {
      setURL(computedUrl);
      setMethod(ep.method);
    }
    navigate('/endpoints');
  }, [currentEp, computeComputedUrl, handleAddTab, bodyPayload, setURL, setMethod, navigate]);

  const handleResetParameters = useCallback(() => {
    if (!currentEp) return;
    handleTabChange(currentEp);
    copyToClipboard("", "Reset parameters to defaults!");
  }, [currentEp, handleTabChange, copyToClipboard]);

  const handlePrettifyBody = useCallback(() => {
    if (!bodyPayload) return;
    try {
      const parsed = JSON.parse(bodyPayload);
      setBodyPayload(JSON.stringify(parsed, null, 2));
      copyToClipboard("", "Prettified JSON payload!");
    } catch {
      copyToClipboard("", "Invalid JSON payload");
    }
  }, [bodyPayload, copyToClipboard]);

  const handleEndpointItemContextMenu = useCallback((e, ep) => {
    e.preventDefault();
    e.stopPropagation();

    const fullUrl = `${baseUrl}${ep.path}`;
    const curlSnippet = generateCodeSnippet("curl", "curl", {
      url: fullUrl,
      method: ep.method || "GET",
      headers: ep.body ? [{ key: "Content-Type", value: "application/json" }] : [],
      query: [],
      body: ep.body ? JSON.stringify(ep.body) : ""
    });

    openContextMenu(e, [
      { type: "header", label: `${ep.method} ${ep.path}` },
      {
        label: "Select Endpoint",
        icon: FileText,
        onClick: () => handleTabChange(ep)
      },
      {
        label: "Configure in Workbench",
        icon: Play,
        shortcut: "Enter",
        onClick: () => {
          setURL(fullUrl);
          setMethod(ep.method);
          navigate('/endpoints');
        }
      },
      {
        label: "Open in New Workbench Tab",
        icon: PlusSquare,
        shortcut: "Alt+N",
        onClick: () => {
          if (handleAddTab) {
            handleAddTab({
              url: fullUrl,
              method: ep.method,
              alias: ep.path,
              request: {
                body: ep.body ? JSON.stringify(ep.body, null, 2) : "",
                contentType: "application/json"
              }
            });
          } else {
            setURL(fullUrl);
            setMethod(ep.method);
          }
          navigate('/endpoints');
        }
      },
      { type: "separator" },
      { type: "header", label: "Quick Copy" },
      {
        label: "Copy Endpoint Path",
        icon: Link,
        onClick: () => copyToClipboard(ep.path, "Copied endpoint path!")
      },
      {
        label: "Copy Full URL",
        icon: Copy,
        onClick: () => copyToClipboard(fullUrl, "Copied full URL!")
      },
      {
        label: "Copy as cURL",
        icon: Terminal,
        onClick: () => copyToClipboard(curlSnippet, "Copied as cURL!")
      }
    ]);
  }, [baseUrl, openContextMenu, handleAddTab, handleTabChange, setURL, setMethod, navigate, copyToClipboard]);

  const handleContentContextMenu = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();

    const selectedText = window.getSelection()?.toString()?.trim() || "";
    const computedUrl = computeComputedUrl();
    const curlSnippet = currentEp ? generateCodeSnippet("curl", "curl", {
      url: computedUrl,
      method: currentEp.method || "GET",
      headers: currentEp.body ? [{ key: "Content-Type", value: "application/json" }] : [],
      query: [],
      body: bodyPayload || ""
    }) : "";

    const items = [];

    if (selectedText) {
      items.push({
        label: `Copy "${selectedText.length > 20 ? selectedText.slice(0, 20) + '...' : selectedText}"`,
        icon: Copy,
        shortcut: "Ctrl+C",
        onClick: () => copyToClipboard(selectedText, "Copied selection!")
      });
      items.push({ type: "separator" });
    }

    if (currentEp) {
      items.push({ type: "header", label: `${currentEp.method} ${currentEp.path}` });
      items.push({
        label: "Configure in Workbench",
        icon: Play,
        shortcut: "Enter",
        onClick: executeApiCall
      });
      items.push({
        label: "Open in New Workbench Tab",
        icon: PlusSquare,
        shortcut: "Alt+N",
        onClick: () => handleOpenInNewTab(currentEp)
      });
      items.push({ type: "separator" });
      items.push({ type: "header", label: "Export & Copy" });
      items.push({
        label: "Copy Request URL",
        icon: Link,
        onClick: () => copyToClipboard(computedUrl, "Copied request URL!")
      });
      items.push({
        label: "Copy as cURL",
        icon: Terminal,
        onClick: () => copyToClipboard(curlSnippet, "Copied as cURL!")
      });
      if (bodyPayload) {
        items.push({
          label: "Copy JSON Payload",
          icon: Code,
          onClick: () => copyToClipboard(bodyPayload, "Copied JSON payload!")
        });
      }
      if (simulatedResponse) {
        items.push({
          label: "Copy Server Response",
          icon: Copy,
          onClick: () => copyToClipboard(JSON.stringify(simulatedResponse, null, 2), "Copied response JSON!")
        });
      }
      items.push({ type: "separator" });
      items.push({ type: "header", label: "Sandbox Actions" });
      items.push({
        label: "Reset Parameters & Payload",
        icon: RotateCcw,
        onClick: handleResetParameters
      });
      if (bodyPayload) {
        items.push({
          label: "Prettify JSON Payload",
          icon: Sparkles,
          shortcut: "Alt+Shift+F",
          onClick: handlePrettifyBody
        });
      }
      items.push({ type: "separator" });
    }

    items.push({
      label: "Close Documentation",
      icon: X,
      shortcut: "Esc",
      onClick: () => (onClose ? onClose() : navigate('/fetch'))
    });

    openContextMenu(e, items);
  }, [
    currentEp,
    computeComputedUrl,
    bodyPayload,
    simulatedResponse,
    executeApiCall,
    handleOpenInNewTab,
    handleResetParameters,
    handlePrettifyBody,
    onClose,
    navigate,
    openContextMenu,
    copyToClipboard
  ]);

  return (
    <div className="api-container u-flex u-flex-1 u-overflow-hidden u-sans" onContextMenu={handleContentContextMenu}>
      <div
        className={`api-sidebar-backdrop ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside className={`api-sidebar t-input u-shrink-0 u-flex u-flex-col ${isSidebarOpen ? 'open' : ''}`}>
        <div className="u-flex u-items-start u-justify-between u-gap-2" style={{ marginBottom: 4 }}>
          <h2 className="u-text-lg u-bold t-text" style={{ margin: 0 }}>{title}</h2>
          <button
            type="button"
            className="api-sidebar-close p-btn p-btn-sm p-btn-ghost u-shrink-0"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close endpoints menu"
          >
            <X size={16} />
          </button>
        </div>
        <p className="api-base-url u-text-xs u-muted">Base URL: <code className="p-code t-brand u-break-all">{baseUrl}</code></p>
        <div className="u-flex u-items-center u-justify-between u-mb-2">
          <span className="p-label">Endpoints</span>
          <span className="p-pill p-pill-sm">{endpoints.length}</span>
        </div>
        <nav className="api-nav u-flex u-flex-col u-gap-2 u-flex-1 u-scroll-y">
          {endpoints.map((ep) => (
            <button 
              key={ep.id} 
              className={`api-nav-item u-flex u-items-center u-w-full u-pointer ${activeTab === ep.id ? 'active' : ''}`}
              onClick={() => handleTabChange(ep)}
              onContextMenu={(e) => handleEndpointItemContextMenu(e, ep)}
            >
              <span className={`p-badge m-${String(ep.method || 'GET').toLowerCase()} u-shrink-0`} style={{ minWidth: 45, justifyContent: 'center' }}>{ep.method}</span>
              <span className="api-nav-path u-mono u-truncate">{ep.path}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="api-main-wrapper u-flex u-flex-col u-flex-1 u-min-w-0 u-overflow-hidden">
        <div className="api-mobile-bar t-input u-border-b u-items-center u-gap-2 u-shrink-0">
          <button
            type="button"
            className="p-btn p-btn-icon u-shrink-0"
            onClick={() => setIsSidebarOpen(true)}
            aria-label={`Open endpoints menu (${endpoints.length})`}
            title={`Endpoints (${endpoints.length})`}
          >
            <Menu size={16} />
          </button>
          <span className="u-text-sm u-bold t-text u-truncate">{title}</span>
        </div>

        <div className="api-main-content t-card u-flex-1 u-min-w-0 u-scroll-y">
        {activeTab && currentEp ? (
          <div className="u-w-full u-min-w-0">
            <div className="api-doc-header u-flex u-items-center u-gap-3 u-border-b u-mb-4">
              <span className={`p-badge m-${String(currentEp.method || 'GET').toLowerCase()} u-text-sm`}>{currentEp.method}</span>
              <h2 className="u-mono t-text u-break-all" style={{ margin: 0, fontSize: '1.25rem' }}>{currentEp.path}</h2>
            </div>
            
            <p className="u-muted u-text-sm u-mb-4" style={{ lineHeight: 1.6, marginTop: 0 }}>{currentEp.description}</p>

            {/* 1. Render Path Variables Inputs */}
            {Object.keys(pathParams).length > 0 && (
              <div className="u-mb-4">
                <h4 className="p-label u-mb-2" style={{ marginTop: 0 }}>Path Variables</h4>
                <div className="api-param-grid p-panel">
                  {Object.keys(pathParams).map((param) => (
                    <div key={param} className="u-flex u-flex-col u-gap-1">
                      <label className="p-label">{param}</label>
                      <input 
                        type="text" 
                        value={pathParams[param]} 
                        onChange={(e) => handlePathParamChange(param, e.target.value)}
                        className="p-input u-mono u-text-xs t-card"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Render Dynamic Query Parameters Inputs */}
            {Object.keys(queryParams).length > 0 && (
              <div className="u-mb-4">
                <h4 className="p-label u-mb-2" style={{ marginTop: 0 }}>Query Parameters</h4>
                <div className="api-param-grid p-panel">
                  {Object.keys(queryParams).map((param) => (
                    <div key={param} className="u-flex u-flex-col u-gap-1">
                      <label className="p-label">
                        {param} <span className="t-green" style={{ fontSize: '9px' }}>?</span>
                      </label>
                      <input 
                        type="text" 
                        value={queryParams[param]} 
                        placeholder={currentEp.queryParams.find(q => q.name === param)?.placeholder || ''}
                        onChange={(e) => handleQueryParamChange(param, e.target.value)}
                        className="p-input u-mono u-text-xs t-card"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Render JSON Payload Request Modification */}
            {currentEp.body && (
              <div className="u-mb-4">
                <h4 className="p-label u-mb-2" style={{ marginTop: 0 }}>Interactive JSON Payload Body</h4>
                <textarea
                  value={bodyPayload}
                  onChange={(e) => setBodyPayload(e.target.value)}
                  className="p-input u-mono u-text-xs t-code"
                  style={{ resize: 'vertical' }}
                  rows={8}
                />
              </div>
            )}

            {/* Dynamic Live Compilation Preview Target */}
            <div className="api-execution-bar p-panel u-flex u-justify-between u-items-center u-gap-4 u-mb-4">
              <div className="u-flex u-flex-col u-gap-2 u-min-w-0 u-flex-1">
                <span className="p-label">Target Request Endpoint:</span>
                <code className="u-mono t-brand u-text-xs u-scroll-x" style={{ whiteSpace: 'nowrap' }}>{computeComputedUrl()}</code>
              </div>
              <button onClick={executeApiCall} disabled={isLoading} className="p-btn p-btn-primary u-shrink-0">
                {isLoading ? "Executing..." : "Configure To Endpoints"}
              </button>
            </div>

            {/* Response Console Display Panel */}
            <div className="u-mb-4">
              <h4 className="p-label u-flex u-justify-between u-items-center u-mb-2" style={{ marginTop: 0 }}>
                <span>Server Response Output</span>
                {simulatedResponse && !simulatedResponse.error && <span className="p-pill p-pill-sm c-ok">200 OK</span>}
              </h4>
              <pre
                className="api-json-response p-panel t-code u-mono u-text-xs u-scroll-x"
                style={{
                  margin: 0,
                  padding: 16,
                  ...(simulatedResponse ? {} : { whiteSpace: 'pre-wrap', wordBreak: 'break-word' })
                }}
              >
                {simulatedResponse 
                  ? JSON.stringify(simulatedResponse, null, 2) 
                  : "// Click \"Configure To Endpoints\" above to seed active sandbox arguments."
                }
              </pre>
            </div>
          </div>
        ) : (
          <div className="p-empty u-flex u-flex-col u-justify-center u-items-center u-h-full">
            <h3 className="t-text" style={{ margin: '0 0 8px 0' }}>API Documentation Portal</h3>
            <p className="u-muted u-text-sm" style={{ margin: 0 }}>Select an endpoint from the menu to explore its properties, parameters, and interactive structural outputs.</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}