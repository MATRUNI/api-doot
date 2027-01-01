import { useState, useEffect } from 'react';
import { Save, X, FileCode, Layers, Settings, AlertTriangle } from 'lucide-react';
import ApiSummaryTab from './apiEditor/ApiSummaryTab';
import EndpointEditorTab from './apiEditor/EndpointEditorTab';
import DootImportTab from './apiEditor/DootImportTab';
import {
  createEmptyEndpoint,
  mapEndpointToDraft,
  parseJsonField
} from './apiEditor/apiEditorHelpers';

export default function ApiConfigEditor({
  initialData = null,
  isAdmin = false,
  isSaving = false,
  onSave,
  onCancel,
  onImportDootfile
}) {
  const [activeTab, setActiveTab] = useState('summary');
  const [error, setError] = useState('');
  const [rawImportText, setRawImportText] = useState('');

  const [apiForm, setApiForm] = useState({
    name: '',
    description: '',
    method: 'GET',
    endpoint: '',
    category: 'Developer',
    responseType: 'JSON',
    status: 'published'
  });

  const [configForm, setConfigForm] = useState({
    title: '',
    baseUrl: ''
  });

  const [endpoints, setEndpoints] = useState([createEmptyEndpoint(1)]);
  const [selectedEpIdx, setSelectedEpIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!initialData) {
      setApiForm({
        name: '',
        description: '',
        method: 'GET',
        endpoint: '',
        category: 'Developer',
        responseType: 'JSON',
        status: 'published'
      });
      setConfigForm({ title: '', baseUrl: '' });
      setEndpoints([createEmptyEndpoint(1)]);
      setSelectedEpIdx(0);
      setError('');
      return;
    }

    const api = initialData.api || initialData;
    const cfg = initialData.config || {};

    let inferredBase = cfg.baseUrl || '';
    if (!inferredBase && api.endpoint) {
      try {
        inferredBase = new URL(api.endpoint).origin;
      } catch {
        inferredBase = '';
      }
    }

    setApiForm({
      name: api.name || '',
      description: api.description || '',
      method: (api.method || 'GET').toUpperCase(),
      endpoint: api.endpoint || '',
      category: api.category || 'Developer',
      responseType: api.responseType || 'JSON',
      status: api.status || 'published'
    });

    setConfigForm({
      title: cfg.title || api.name || '',
      baseUrl: inferredBase
    });

    const eps = Array.isArray(cfg.endpoints) && cfg.endpoints.length > 0
      ? cfg.endpoints.map(mapEndpointToDraft)
      : [createEmptyEndpoint(1)];
    setEndpoints(eps);
    setSelectedEpIdx(0);
    setError('');
  }, [initialData]);

  const handleApiChange = (field, value) => {
    setApiForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'name' && (!configForm.title || configForm.title === prev.name)) {
        setConfigForm((c) => ({ ...c, title: value }));
      }
      if (field === 'endpoint' && !configForm.baseUrl) {
        try {
          const origin = new URL(value).origin;
          if (origin && origin !== 'null') {
            setConfigForm((c) => ({ ...c, baseUrl: origin }));
          }
        } catch {
          // ignore partial URL while typing
        }
      }
      return next;
    });
  };

  const updateEndpointField = (idx, field, value) => {
    setEndpoints((prev) => prev.map((ep, i) => (i === idx ? { ...ep, [field]: value } : ep)));
  };

  const addEndpoint = () => {
    setEndpoints((prev) => {
      const next = [...prev, createEmptyEndpoint(prev.length + 1)];
      setSelectedEpIdx(next.length - 1);
      return next;
    });
  };

  const removeEndpoint = (idx) => {
    setEndpoints((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== idx);
      setSelectedEpIdx((curr) => Math.max(0, Math.min(curr, next.length - 1)));
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!apiForm.name.trim()) {
      setError('API Name is required.');
      setActiveTab('summary');
      return;
    }
    if (!apiForm.endpoint.trim()) {
      setError('Sample Endpoint URL is required.');
      setActiveTab('summary');
      return;
    }
    if (!configForm.baseUrl.trim()) {
      setError('Config Base URL is required.');
      setActiveTab('endpoints');
      return;
    }

    try {
      const parsedEndpoints = endpoints.map((ep, idx) => {
        if (!ep.path.trim()) {
          throw new Error(`Endpoint #${idx + 1} is missing a path.`);
        }
        const built = {
          id: ep.id.trim() || `endpoint-${idx + 1}`,
          method: ep.method || 'GET',
          path: ep.path.trim(),
          description: ep.description.trim(),
          defaultParams: parseJsonField(ep.defaultParamsText, `Endpoint #${idx + 1} Default Params`, {}),
          queryParams: parseJsonField(ep.queryParamsText, `Endpoint #${idx + 1} Query Params`, []),
          response: parseJsonField(ep.responseText, `Endpoint #${idx + 1} Response`, {})
        };
        if (ep.bodyText && ep.bodyText.trim()) {
          built.body = parseJsonField(ep.bodyText, `Endpoint #${idx + 1} Body`, {});
        }
        return built;
      });

      await onSave({
        api: {
          ...apiForm,
          name: apiForm.name.trim(),
          description: apiForm.description.trim(),
          endpoint: apiForm.endpoint.trim(),
          category: apiForm.category.trim() || 'General',
          hasConfig: parsedEndpoints.length > 0
        },
        config: {
          title: configForm.title.trim() || apiForm.name.trim(),
          baseUrl: configForm.baseUrl.trim(),
          endpoints: parsedEndpoints
        }
      });
    } catch (err) {
      setError(err.message || 'Failed to save API configuration.');
    }
  };

  const handleApplyRawJson = () => {
    setError('');
    try {
      const parsed = JSON.parse(rawImportText);
      const rawTitle = parsed['!title'] || parsed.title || parsed.api?.name || parsed.config?.title || '';
      const rawBaseUrl = parsed['!baseUrl'] || parsed.baseUrl || parsed.config?.baseUrl || '';
      const rawEndpoints = parsed['!endpoints'] || parsed.endpoints || parsed.config?.endpoints || [];

      const firstEp = rawEndpoints[0];
      const firstPath = firstEp?.path || '';
      const sampleEndpoint = parsed.api?.endpoint || (rawBaseUrl ? `${rawBaseUrl.replace(/\/$/, '')}${firstPath}` : '');

      setApiForm((prev) => ({
        ...prev,
        name: parsed.api?.name || rawTitle || prev.name,
        description: parsed.api?.description || firstEp?.description || prev.description,
        method: (parsed.api?.method || firstEp?.method || prev.method || 'GET').toUpperCase(),
        endpoint: sampleEndpoint || prev.endpoint,
        category: parsed.api?.category || prev.category
      }));

      setConfigForm({
        title: rawTitle || configForm.title,
        baseUrl: rawBaseUrl || configForm.baseUrl
      });

      if (Array.isArray(rawEndpoints) && rawEndpoints.length > 0) {
        setEndpoints(rawEndpoints.map(mapEndpointToDraft));
        setSelectedEpIdx(0);
      }

      setActiveTab('endpoints');
    } catch (err) {
      setError(`Invalid JSON / Dootfile: ${err.message}`);
    }
  };

  const handleDirectDootfileImport = async () => {
    if (!onImportDootfile) return;
    setError('');
    try {
      const parsed = JSON.parse(rawImportText);
      await onImportDootfile(parsed, apiForm.category || 'Developer');
    } catch (err) {
      setError(err.message || 'Failed to import dootfile.');
    }
  };

  return (
    <form className={`p-card u-flex u-flex-col u-gap-4 ${isMobile ? 'u-p-3' : 'u-p-6'}`} onSubmit={handleSubmit}>
      <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-3 u-border-b" style={{ paddingBottom: 12 }}>
        <div>
          <span className="p-label t-brand">
            {initialData ? 'EDIT_UNIFIED_SPEC' : 'CREATE_UNIFIED_SPEC'}
          </span>
          <h2 className="u-text-lg u-bold t-text" style={{ margin: '2px 0 0' }}>
            {apiForm.name || 'Untitled API'}
          </h2>
        </div>

        <div className="u-flex u-items-center u-flex-wrap u-gap-2">
          {onCancel && (
            <button type="button" className="p-btn p-btn-sm" onClick={onCancel} disabled={isSaving}>
              <X size={14} /> Cancel
            </button>
          )}
          <button type="submit" className="p-btn p-btn-sm p-btn-primary" disabled={isSaving}>
            <Save size={14} /> {isSaving ? 'Saving...' : 'Save API & Config'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-panel u-p-3 u-flex u-items-center u-gap-2 c-err u-text-xs">
          <AlertTriangle size={14} />
          <span>{error}</span>
        </div>
      )}

      <div className="p-tabs" style={isMobile ? { flexWrap: 'wrap' } : undefined}>
        <button type="button" className={`p-tab ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
          <Settings size={13} /> 1. API Summary
        </button>
        <button type="button" className={`p-tab ${activeTab === 'endpoints' ? 'active' : ''}`} onClick={() => setActiveTab('endpoints')}>
          <Layers size={13} /> 2. Config &amp; Endpoints ({endpoints.length})
        </button>
        <button type="button" className={`p-tab ${activeTab === 'import' ? 'active' : ''}`} onClick={() => setActiveTab('import')}>
          <FileCode size={13} /> 3. Import .doot / JSON
        </button>
      </div>

      {activeTab === 'summary' && (
        <ApiSummaryTab apiForm={apiForm} isAdmin={isAdmin} onChange={handleApiChange} />
      )}

      {activeTab === 'endpoints' && (
        <EndpointEditorTab
          configForm={configForm}
          setConfigForm={setConfigForm}
          endpoints={endpoints}
          selectedEpIdx={selectedEpIdx}
          setSelectedEpIdx={setSelectedEpIdx}
          onAddEndpoint={addEndpoint}
          onRemoveEndpoint={removeEndpoint}
          onUpdateEndpointField={updateEndpointField}
          responseType={apiForm.responseType}
          isMobile={isMobile}
        />
      )}

      {activeTab === 'import' && (
        <DootImportTab
          rawImportText={rawImportText}
          setRawImportText={setRawImportText}
          onApplyRawJson={handleApplyRawJson}
          onDirectDootfileImport={handleDirectDootfileImport}
          showDirectImport={Boolean(onImportDootfile && !initialData)}
          isSaving={isSaving}
        />
      )}
    </form>
  );
}
