import { useState, useEffect, useCallback, useMemo } from 'react';
import { Code2, Plus, RefreshCw, Pencil, Trash2, Search, AlertTriangle, CheckCircle2, ExternalLink, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
  fetchDevApis,
  fetchDevApiDetail,
  createDevApi,
  updateDevApi,
  deleteDevApi,
  importDootfileDev
} from '../services/devAdminApi';
import ApiConfigEditor from './ApiConfigEditor';
import { CustomDropdown } from './utility_Components/CustomDropdown';
import { useDebouncedValue } from './search/searchService';
import {
  API_STATUS_FILTERS as STATUS_FILTERS,
  API_SORT_OPTIONS,
  statusBadgeClass,
  countApisByStatus,
  filterAndSortApis
} from '../utils/apiListUtils';

export default function DevStudio() {
  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [sortDir, setSortDir] = useState('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  const [mode, setMode] = useState('list'); // 'list' | 'create' | 'edit'
  const [editingData, setEditingData] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingDetailId, setLoadingDetailId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadApis = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDevApis();
      const list = Array.isArray(data) ? data : (data.apis || data.items || []);
      setApis(list);
    } catch (err) {
      setError(err.message || 'Failed to load your APIs.');
    } finally {
      setLoading(false);
    }
  }, []);

  const statusCounts = useMemo(() => countApisByStatus(apis, STATUS_FILTERS), [apis]);

  const filteredApis = useMemo(
    () => filterAndSortApis(apis, { statusFilter, search: debouncedSearch, sortBy, sortDir }),
    [apis, statusFilter, debouncedSearch, sortBy, sortDir]
  );

  useEffect(() => {
    if (mode === 'list') {
      loadApis();
    }
  }, [mode, loadApis]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setEditingData(null);
    setError('');
    setNotice('');
    setMode('create');
  };

  const handleOpenEdit = async (api) => {
    const id = api._id || api.id;
    setLoadingDetailId(id);
    setError('');
    setNotice('');
    try {
      const detail = await fetchDevApiDetail(id);
      setEditingId(id);
      setEditingData(detail);
      setMode('edit');
    } catch (err) {
      setError(err.message || 'Failed to load API details.');
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (mode === 'edit' && editingId) {
        await updateDevApi(editingId, payload);
        setNotice('API and ConfigAPI updated successfully.');
      } else {
        await createDevApi(payload);
        setNotice('New API published to your studio.');
      }
      setMode('list');
      setEditingId(null);
      setEditingData(null);
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to save API.');
    } finally {
      setSaving(false);
    }
  };

  const handleImportDootfile = async (dootfile, category) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await importDootfileDev(dootfile, category);
      setNotice('Dootfile imported and published successfully.');
      setMode('list');
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to import dootfile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setNotice('');
    try {
      await deleteDevApi(id);
      setConfirmDeleteId(null);
      setNotice('API deleted.');
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to delete API.');
    }
  };

  return (
    <div
      className="t-bg t-text u-flex u-flex-col u-gap-4 u-w-full"
      style={{ padding: '92px 24px 96px', boxSizing: 'border-box', overflowX: 'hidden' }}
    >
      {/* Header */}
      <div className="p-card u-p-6 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <div className="u-flex u-items-center u-gap-2 t-brand u-mono u-text-xs u-bold">
            <Code2 size={16} />
            <span>DEV_STUDIO</span>
          </div>
          <h1 className="u-text-lg u-bold" style={{ margin: 0 }}>Developer Studio</h1>
          <p className="u-muted u-text-xs" style={{ margin: 0 }}>
            Create, edit, and import unified API cards &amp; ConfigAPI docs.
          </p>
        </div>

        {mode === 'list' && (
          <div className="u-flex u-items-center u-gap-2">
            <button type="button" className="p-btn p-btn-sm" onClick={loadApis} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'u-spin' : ''} /> Refresh
            </button>
            <button type="button" className="p-btn p-btn-sm c-brand" onClick={handleOpenCreate}>
              <Plus size={14} /> New API
            </button>
          </div>
        )}
      </div>

      {/* Feedback banners */}
      {error && (
        <div className="p-panel u-p-3 u-flex u-items-center u-gap-2 c-err u-text-xs">
          <AlertTriangle size={14} />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-panel u-p-3 u-flex u-items-center u-gap-2 c-ok u-text-xs">
          <CheckCircle2 size={14} />
          <span>{notice}</span>
        </div>
      )}

      {/* Editor Mode */}
      {mode !== 'list' ? (
        <ApiConfigEditor
          initialData={editingData}
          isAdmin={false}
          isSaving={saving}
          onSave={handleSave}
          onCancel={() => {
            setMode('list');
            setEditingId(null);
            setEditingData(null);
          }}
          onImportDootfile={handleImportDootfile}
        />
      ) : (
        <>
          {/* Filters & Search */}
          <div className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
            <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`p-btn p-btn-sm u-mono ${statusFilter === st ? 'c-brand' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st.toUpperCase()} ({statusCounts[st] ?? 0})
                </button>
              ))}
            </div>

            <div className="u-flex u-items-center u-gap-2 u-flex-wrap" style={{ flex: '1 1 320px', justifyContent: 'flex-end' }}>
              <div className="u-flex u-items-center u-gap-1">
                <div style={{ minWidth: 155 }}>
                  <CustomDropdown
                    value={sortBy}
                    options={API_SORT_OPTIONS}
                    icon={<ArrowUpDown size={13} />}
                    onChange={(e) => {
                      const nextSort = e.target.value;
                      setSortBy(nextSort);
                      setSortDir(nextSort === 'endpoints' ? 'desc' : 'asc');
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

              <div className="u-flex u-items-center u-gap-2" style={{ minWidth: 200, flex: '1 1 220px', maxWidth: 320 }}>
                <Search size={14} className="u-muted" />
                <input
                  type="text"
                  className="p-input u-text-xs"
                  placeholder="Search your APIs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* API List */}
          {loading ? (
            <div className="p-card u-p-6 u-muted u-mono u-text-xs">LOADING_DEV_APIS...</div>
          ) : filteredApis.length === 0 ? (
            <div className="p-card u-p-6 u-flex u-flex-col u-items-center u-gap-3 u-text-center">
              <p className="u-muted u-text-sm" style={{ margin: 0 }}>
                No APIs found{statusFilter !== 'all' ? ` with status "${statusFilter}"` : ''}.
              </p>
              <button type="button" className="p-btn p-btn-sm c-brand" onClick={handleOpenCreate}>
                <Plus size={14} /> Create your first API
              </button>
            </div>
          ) : (
            <div className="u-flex u-flex-col u-gap-3">
              {filteredApis.map((api) => {
                const id = api._id || api.id;
                const isConfirming = confirmDeleteId === id;
                const isLoadingThis = loadingDetailId === id;

                return (
                  <div key={id} className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
                    <div className="u-flex u-flex-col u-gap-1" style={{ minWidth: 240, flex: 1 }}>
                      <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                        <span className={`p-badge m-${String(api.method || 'GET').toLowerCase()}`}>
                          {api.method || 'GET'}
                        </span>
                        <span className="u-bold u-text-sm">{api.name}</span>
                        {api.category && (
                          <span className="p-badge u-mono">{api.category}</span>
                        )}
                        {api.status && (
                          <span className={`p-badge u-mono ${statusBadgeClass(api.status)}`}>
                            {String(api.status).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="u-mono u-text-xs u-muted u-flex u-items-center u-gap-1">
                        <ExternalLink size={11} />
                        <span style={{ wordBreak: 'break-all' }}>{api.endpoint}</span>
                      </div>
                      {api.description && (
                        <p className="u-muted u-text-xs" style={{ margin: 0 }}>
                          {api.description}
                        </p>
                      )}
                    </div>

                    <div className="u-flex u-items-center u-gap-2">
                      <button
                        type="button"
                        className="p-btn p-btn-sm"
                        disabled={isLoadingThis}
                        onClick={() => handleOpenEdit(api)}
                      >
                        <Pencil size={13} /> {isLoadingThis ? 'Loading...' : 'Edit'}
                      </button>

                      {isConfirming ? (
                        <div className="u-flex u-items-center u-gap-1">
                          <button
                            type="button"
                            className="p-btn p-btn-sm p-btn-danger"
                            onClick={() => handleDelete(id)}
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            className="p-btn p-btn-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="p-btn p-btn-sm p-btn-danger"
                          onClick={() => setConfirmDeleteId(id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
