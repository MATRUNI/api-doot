import { useState, useEffect } from 'react';
import { Plus, Trash2, Menu, Play, X, FileCode, Copy, Check } from 'lucide-react';
import CodeMirrorEditor from '../utility_Components/CodeMirrorEditor';
import { CustomDropdown } from '../utility_Components/CustomDropdown';
import EndpointSidebar from './EndpointSidebar';
import { METHOD_OPTIONS, runEndpointTest, buildEndpointDootJson } from './apiEditorHelpers';

export default function EndpointEditorTab({
  configForm,
  setConfigForm,
  endpoints,
  selectedEpIdx,
  setSelectedEpIdx,
  onAddEndpoint,
  onRemoveEndpoint,
  onUpdateEndpointField,
  responseType,
  isMobile
}) {
  const [epFilter, setEpFilter] = useState('');
  const [epCodeSection, setEpCodeSection] = useState('response');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [testingEp, setTestingEp] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [showDoot, setShowDoot] = useState(false);
  const [copiedDoot, setCopiedDoot] = useState(false);

  const activeEp = endpoints[selectedEpIdx] || endpoints[0];

  useEffect(() => {
    setTestResult(null);
  }, [selectedEpIdx]);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  const handleTest = async () => {
    if (!activeEp) return;
    setTestingEp(true);
    setTestResult(null);
    const result = await runEndpointTest(configForm.baseUrl, activeEp);
    setTestResult(result);
    setTestingEp(false);
  };

  const responseLang =
    responseType === 'HTML' ? 'html' : responseType === 'XML' ? 'xml' : responseType === 'TEXT' ? 'text' : 'json';

  const sectionMap = {
    defaultParams: {
      label: 'Default Path Params (JSON)',
      field: 'defaultParamsText',
      placeholder: '{}',
      lang: 'json'
    },
    queryParams: {
      label: 'Query Params (JSON Array)',
      field: 'queryParamsText',
      placeholder: '[{"name": "q", "placeholder": "octocat"}]',
      lang: 'json'
    },
    body: {
      label: 'Request Body (Optional JSON)',
      field: 'bodyText',
      placeholder: 'Leave blank for GET/HEAD',
      lang: 'json'
    },
    response: {
      label: `Sample Response (${responseType || 'JSON'})`,
      field: 'responseText',
      placeholder: '{"ok": true}',
      lang: responseLang
    }
  };

  const activeSection = sectionMap[epCodeSection] || sectionMap.response;

  return (
    <div className="u-flex u-flex-col u-gap-4">
      <div className="p-panel u-p-4 u-grid u-grid-2 u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Docs Title</label>
          <input
            type="text"
            className="p-input"
            placeholder="GitHub Profile API"
            value={configForm.title}
            onChange={(e) => setConfigForm((c) => ({ ...c, title: e.target.value }))}
          />
        </div>

        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Base URL *</label>
          <input
            type="text"
            className="p-input u-mono"
            placeholder="https://api.github.com"
            value={configForm.baseUrl}
            onChange={(e) => setConfigForm((c) => ({ ...c, baseUrl: e.target.value }))}
          />
        </div>
      </div>

      {/* Mobile Hamburger Trigger */}
      {isMobile && activeEp && (
        <div className="p-panel u-p-2 u-flex u-items-center u-justify-between u-gap-2">
          <button
            type="button"
            className="p-btn p-btn-sm"
            style={{ flex: 1, justifyContent: 'flex-start', overflow: 'hidden', gap: 8 }}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={15} style={{ flexShrink: 0 }} />
            <span className={`p-badge m-${String(activeEp.method || 'GET').toLowerCase()}`} style={{ flexShrink: 0 }}>
              {activeEp.method}
            </span>
            <span className="u-mono u-text-xs" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeEp.path || '/'}
            </span>
            <span className="u-muted u-mono u-text-xs" style={{ marginLeft: 'auto', flexShrink: 0 }}>
              ({endpoints.length})
            </span>
          </button>
          <button type="button" className="p-btn p-btn-sm c-ok" onClick={onAddEndpoint}>
            <Plus size={13} /> Add
          </button>
        </div>
      )}

      {/* Mobile Slide-Over Endpoints Drawer */}
      {isMobile && drawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10050,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex'
          }}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="p-card u-p-4 u-flex u-flex-col u-gap-3"
            style={{ width: 'min(310px, 85vw)', height: '100dvh', borderRadius: 0, boxSizing: 'border-box', overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <EndpointSidebar
              endpoints={endpoints}
              selectedEpIdx={selectedEpIdx}
              epFilter={epFilter}
              onFilterChange={setEpFilter}
              onSelect={(idx) => {
                setSelectedEpIdx(idx);
                setDrawerOpen(false);
              }}
              onAdd={onAddEndpoint}
              onClose={() => setDrawerOpen(false)}
              isDrawer={true}
            />
          </div>
        </div>
      )}

      {/* Desktop Split-Pane / Mobile Active Editor */}
      <div className="u-flex u-gap-4" style={{ alignItems: 'flex-start', flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
        {!isMobile && (
          <div
            className="p-panel u-p-3 u-flex u-flex-col u-gap-2"
            style={{ width: 280, minWidth: 220, maxWidth: 520, flexShrink: 0, resize: 'horizontal', overflow: 'hidden' }}
          >
            <EndpointSidebar
              endpoints={endpoints}
              selectedEpIdx={selectedEpIdx}
              epFilter={epFilter}
              onFilterChange={setEpFilter}
              onSelect={setSelectedEpIdx}
              onAdd={onAddEndpoint}
            />
          </div>
        )}

        {activeEp && (
          <div className="p-panel u-p-4 u-flex u-flex-col u-gap-3" style={{ flex: 1, minWidth: 0, width: '100%' }}>
            <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-2">
              <span className="p-label">Endpoint #{selectedEpIdx + 1}</span>
              <div className="u-flex u-items-center u-gap-2">
                <button
                  type="button"
                  className={`p-btn p-btn-sm ${showDoot ? 'c-brand' : ''}`}
                  onClick={() => setShowDoot((v) => !v)}
                  title="Preview compiled .doot JSON for this endpoint"
                >
                  <FileCode size={13} /> {showDoot ? 'Hide .doot' : 'View .doot'}
                </button>
                <button
                  type="button"
                  className="p-btn p-btn-sm c-brand"
                  disabled={testingEp || !configForm.baseUrl.trim()}
                  onClick={handleTest}
                  title={!configForm.baseUrl.trim() ? 'Set Base URL first' : 'Send live request to preview output'}
                >
                  <Play size={13} /> {testingEp ? 'Running...' : 'Test Output'}
                </button>
                {endpoints.length > 1 && (
                  <button
                    type="button"
                    className="p-btn p-btn-sm p-btn-danger"
                    onClick={() => onRemoveEndpoint(selectedEpIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
            </div>

            <div className="u-grid u-grid-3 u-gap-3">
              <div className="u-flex u-flex-col u-gap-1">
                <label className="p-label">ID</label>
                <input
                  type="text"
                  className="p-input u-mono"
                  value={activeEp.id}
                  onChange={(e) => onUpdateEndpointField(selectedEpIdx, 'id', e.target.value)}
                />
              </div>

              <div className="u-flex u-flex-col u-gap-1">
                <label className="p-label">Method</label>
                <CustomDropdown
                  value={activeEp.method}
                  options={METHOD_OPTIONS}
                  onChange={(e) => onUpdateEndpointField(selectedEpIdx, 'method', e.target.value)}
                />
              </div>

              <div className="u-flex u-flex-col u-gap-1">
                <label className="p-label">Path *</label>
                <input
                  type="text"
                  className="p-input u-mono"
                  placeholder="/users/:username"
                  value={activeEp.path}
                  onChange={(e) => onUpdateEndpointField(selectedEpIdx, 'path', e.target.value)}
                />
              </div>
            </div>

            <div className="u-flex u-flex-col u-gap-1">
              <label className="p-label">Description</label>
              <input
                type="text"
                className="p-input"
                placeholder="What this endpoint does..."
                value={activeEp.description}
                onChange={(e) => onUpdateEndpointField(selectedEpIdx, 'description', e.target.value)}
              />
            </div>

            <div className="u-flex u-flex-col u-gap-2">
              <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-2">
                <label className="p-label">{activeSection.label}</label>
                <div style={{ minWidth: 230 }}>
                  <CustomDropdown
                    value={epCodeSection}
                    options={Object.entries(sectionMap).map(([key, cfg]) => ({
                      value: key,
                      label: cfg.label
                    }))}
                    onChange={(e) => setEpCodeSection(e.target.value)}
                  />
                </div>
              </div>
              <div
                className="p-panel"
                style={{ height: 400, minHeight: 200, maxHeight: '85vh', resize: 'vertical', overflow: 'hidden', borderRadius: 6 }}
              >
                <CodeMirrorEditor
                  lang={activeSection.lang}
                  value={activeEp[activeSection.field]}
                  onChange={(val) => onUpdateEndpointField(selectedEpIdx, activeSection.field, val)}
                  placeholderText={activeSection.placeholder}
                />
              </div>

              {showDoot && (() => {
                const dootText = buildEndpointDootJson(configForm, activeEp);
                return (
                  <div className="p-panel u-p-3 u-flex u-flex-col u-gap-2" style={{ marginTop: 4 }}>
                    <div className="u-flex u-items-center u-justify-between u-gap-2">
                      <span className="p-label t-brand">Endpoint .doot Preview</span>
                      <div className="u-flex u-items-center u-gap-1">
                        <button
                          type="button"
                          className="p-btn p-btn-sm"
                          onClick={() => {
                            navigator.clipboard?.writeText(dootText);
                            setCopiedDoot(true);
                            setTimeout(() => setCopiedDoot(false), 1500);
                          }}
                        >
                          {copiedDoot ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                        </button>
                        <button type="button" className="p-btn p-btn-sm" onClick={() => setShowDoot(false)}>
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                    <div
                      className="p-panel"
                      style={{ height: 280, minHeight: 160, maxHeight: '80vh', resize: 'vertical', overflow: 'hidden', borderRadius: 6 }}
                    >
                      <CodeMirrorEditor lang="json" value={dootText} editable={false} />
                    </div>
                  </div>
                );
              })()}

              {testResult && (
                <div className="p-panel u-p-3 u-flex u-flex-col u-gap-2" style={{ marginTop: 4 }}>
                  <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-2">
                    <div className="u-flex u-items-center u-gap-2 u-flex-wrap" style={{ minWidth: 0, flex: 1 }}>
                      <span className={`p-badge u-mono ${testResult.ok ? 'c-ok' : 'c-err'}`}>
                        {testResult.status}
                      </span>
                      <span className="p-badge u-mono">{testResult.ms} ms</span>
                      <span className="u-mono u-text-xs u-muted" style={{ wordBreak: 'break-all' }}>
                        {testResult.url}
                      </span>
                    </div>
                    <button type="button" className="p-btn p-btn-sm" onClick={() => setTestResult(null)}>
                      <X size={13} />
                    </button>
                  </div>
                  <div
                    className="p-panel"
                    style={{ height: 280, minHeight: 160, maxHeight: '80vh', resize: 'vertical', overflow: 'hidden', borderRadius: 6 }}
                  >
                    <CodeMirrorEditor lang={testResult.lang} value={testResult.body} editable={false} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
