import { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import {
  Shield,
  BarChart3,
  Layers,
  Users,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Ban,
  UserCheck,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { UserContext } from '../context/UserContext';
import {
  fetchAdminStats,
  fetchAdminApis,
  fetchAdminApiDetail,
  updateAdminApi,
  updateAdminApiStatus,
  deleteAdminApi,
  fetchAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus
} from '../services/devAdminApi';
import ApiConfigEditor from './ApiConfigEditor';
import { CustomDropdown } from './utility_Components/CustomDropdown';
import { useDebouncedValue } from './search/searchService';
import {
  API_STATUS_FILTERS,
  API_SORT_OPTIONS,
  statusBadgeClass,
  roleBadgeClass,
  getDeveloperName,
  getEndpointCount,
  countApisByStatus,
  filterAndSortApis,
  filterUsers
} from '../utils/apiListUtils';
import { sortList, countByKey } from '../utils/listUtils';

const ROLE_FILTERS = ['all', 'user', 'dev', 'admin'];
const ROLES = ['user', 'dev', 'admin'];
const USER_SORT_OPTIONS = [
  { value: 'default', label: 'Sort: Default' },
  { value: 'name', label: 'Sort: Name' },
  { value: 'email', label: 'Sort: Email' },
  { value: 'role', label: 'Sort: Role' },
  { value: 'status', label: 'Sort: Status' }
];
const USER_SORT_ACCESSORS = {
  name: (u) => u?.username || u?.name || '',
  email: 'email',
  role: (u) => u?.role || 'user',
  status: (u) => (u?.isActive !== false && u?.status !== 'suspended' && u?.status !== 'banned' ? 'active' : 'suspended')
};

export default function AdminPanel() {
  const { user: currentUser } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'apis' | 'users'
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Overview state
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // APIs state
  const [apis, setApis] = useState([]);
  const [loadingApis, setLoadingApis] = useState(false);
  const [apiStatusFilter, setApiStatusFilter] = useState('all');
  const [apiSort, setApiSort] = useState('default');
  const [apiSortDir, setApiSortDir] = useState('asc');
  const [apiSearch, setApiSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState(null);
  const [loadingDetailId, setLoadingDetailId] = useState(null);
  const [savingApi, setSavingApi] = useState(false);
  const [confirmDeleteApiId, setConfirmDeleteApiId] = useState(null);
  const [updatingApiId, setUpdatingApiId] = useState(null);

  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [roleFilter, setRoleFilter] = useState('all');
  const [userSort, setUserSort] = useState('default');
  const [userSortDir, setUserSortDir] = useState('asc');
  const [userSearch, setUserSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const debouncedApiSearch = useDebouncedValue(apiSearch, 300);
  const debouncedUserSearch = useDebouncedValue(userSearch, 300);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    setError('');
    try {
      const data = await fetchAdminStats();
      setStats(data.stats || data);
    } catch (err) {
      setError(err.message || 'Failed to load admin stats.');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadApis = useCallback(async () => {
    setLoadingApis(true);
    setError('');
    try {
      const data = await fetchAdminApis();
      const list = Array.isArray(data) ? data : (data.apis || data.items || []);
      setApis(list);
    } catch (err) {
      setError(err.message || 'Failed to load platform APIs.');
    } finally {
      setLoadingApis(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setError('');
    try {
      const data = await fetchAdminUsers();
      const list = Array.isArray(data) ? data : (data.users || data.items || []);
      setUsers(list);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const apiStatusCounts = useMemo(() => countApisByStatus(apis, API_STATUS_FILTERS), [apis]);

  const filteredApis = useMemo(
    () =>
      filterAndSortApis(apis, {
        statusFilter: apiStatusFilter,
        search: debouncedApiSearch,
        sortBy: apiSort,
        sortDir: apiSortDir
      }),
    [apis, apiStatusFilter, debouncedApiSearch, apiSort, apiSortDir]
  );

  const userRoleCounts = useMemo(
    () => countByKey(users, (u) => u?.role || 'user', ROLE_FILTERS),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const list = filterUsers(users, { roleFilter, search: debouncedUserSearch });
    return sortList(list, { sortBy: userSort, sortDir: userSortDir, accessors: USER_SORT_ACCESSORS });
  }, [users, roleFilter, debouncedUserSearch, userSort, userSortDir]);

  useEffect(() => {
    if (activeTab === 'overview') loadStats();
    else if (activeTab === 'apis' && !editingId) loadApis();
    else if (activeTab === 'users') loadUsers();
  }, [activeTab, editingId, loadStats, loadApis, loadUsers]);

  const handleOpenEditApi = async (api) => {
    const id = api._id || api.id;
    setLoadingDetailId(id);
    setError('');
    setNotice('');
    try {
      const detail = await fetchAdminApiDetail(id);
      setEditingId(id);
      setEditingData(detail);
    } catch (err) {
      setError(err.message || 'Failed to load API details.');
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleSaveApi = async (payload) => {
    if (!editingId) return;
    setSavingApi(true);
    setError('');
    setNotice('');
    try {
      await updateAdminApi(editingId, payload);
      setNotice('API and ConfigAPI updated by admin.');
      setEditingId(null);
      setEditingData(null);
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to update API.');
    } finally {
      setSavingApi(false);
    }
  };

  const handleQuickStatus = async (id, status) => {
    setUpdatingApiId(id);
    setError('');
    setNotice('');
    try {
      await updateAdminApiStatus(id, status);
      setNotice(`API status changed to "${status}".`);
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to change API status.');
    } finally {
      setUpdatingApiId(null);
    }
  };

  const handleDeleteApi = async (id) => {
    setError('');
    setNotice('');
    try {
      await deleteAdminApi(id);
      setConfirmDeleteApiId(null);
      setNotice('API permanently deleted.');
      await loadApis();
    } catch (err) {
      setError(err.message || 'Failed to delete API.');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUserId(userId);
    setError('');
    setNotice('');
    try {
      await updateAdminUserRole(userId, newRole);
      setNotice(`User role updated to "${newRole}".`);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Failed to update user role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleUserStatus = async (u) => {
    const userId = u._id || u.id;
    const currentlyActive = u.isActive !== false && u.status !== 'suspended' && u.status !== 'banned';
    setUpdatingUserId(userId);
    setError('');
    setNotice('');
    try {
      await updateAdminUserStatus(userId, { isActive: !currentlyActive });
      setNotice(`User ${currentlyActive ? 'suspended' : 'reactivated'}.`);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Failed to update user status.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const statEntries = stats
    ? Object.entries(stats).flatMap(([key, val]) => {
      if (typeof val === 'number' || typeof val === 'string') {
        return [[key, val]];
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return Object.entries(val)
          .filter(([, subVal]) => typeof subVal === 'number' || typeof subVal === 'string')
          .map(([subKey, subVal]) => [`${key}_${subKey}`, subVal]);
      }
      return [];
    })
    : [];

  return (
    <div
      className="t-bg t-text u-flex u-flex-col u-gap-4 u-w-full"
      style={{ padding: '8px clamp(10px, 3vw, 24px) 96px', boxSizing: 'border-box', overflowX: 'hidden' }}
    >
      {/* Header */}
      <div className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <div className="u-flex u-items-center u-gap-2 t-brand u-mono u-text-xs u-bold">
            <Shield size={16} />
            <span>ADMIN_PANEL</span>
          </div>
          <h1 className="u-text-lg u-bold" style={{ margin: 0 }}>Admin Panel</h1>
          <p className="u-muted u-text-xs" style={{ margin: 0 }}>
            Platform telemetry, API moderation, and user role governance.
          </p>
        </div>

        <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
          <button
            type="button"
            className={`p-btn p-btn-sm ${activeTab === 'overview' ? 'c-brand' : ''}`}
            onClick={() => {
              setEditingId(null);
              setEditingData(null);
              setActiveTab('overview');
            }}
          >
            <BarChart3 size={14} /> Overview
          </button>
          <button
            type="button"
            className={`p-btn p-btn-sm ${activeTab === 'apis' ? 'c-brand' : ''}`}
            onClick={() => {
              setEditingId(null);
              setEditingData(null);
              setActiveTab('apis');
            }}
          >
            <Layers size={14} /> APIs
          </button>
          <button
            type="button"
            className={`p-btn p-btn-sm ${activeTab === 'users' ? 'c-brand' : ''}`}
            onClick={() => {
              setEditingId(null);
              setEditingData(null);
              setActiveTab('users');
            }}
          >
            <Users size={14} /> Users
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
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

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="u-flex u-flex-col u-gap-3">
          <div className="u-flex u-items-center u-justify-between">
            <span className="p-label">Platform Metrics</span>
            <button type="button" className="p-btn p-btn-sm" onClick={loadStats} disabled={loadingStats}>
              <RefreshCw size={14} className={loadingStats ? 'u-spin' : ''} /> Refresh
            </button>
          </div>

          {loadingStats ? (
            <div className="p-card u-p-6 u-muted u-mono u-text-xs">LOADING_PLATFORM_STATS...</div>
          ) : statEntries.length === 0 ? (
            <div className="p-card u-p-6 u-muted u-text-xs">No metrics available yet.</div>
          ) : (
            <div className="u-grid u-grid-3 u-gap-3">
              {statEntries.map(([key, val]) => (
                <div key={key} className="p-card u-p-4 u-flex u-flex-col u-gap-1">
                  <span className="p-label u-mono">{key.replace(/([A-Z])/g, '_$1').toUpperCase()}</span>
                  <span className="u-text-xl u-bold u-mono t-brand">{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: APIS MODERATION */}
      {activeTab === 'apis' && (
        editingId ? (
          <ApiConfigEditor
            initialData={editingData}
            isAdmin={true}
            isSaving={savingApi}
            onSave={handleSaveApi}
            onCancel={() => {
              setEditingId(null);
              setEditingData(null);
            }}
          />
        ) : (
          <div className="u-flex u-flex-col u-gap-3">
            <div className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
              <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                {API_STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`p-btn p-btn-sm u-mono ${apiStatusFilter === st ? 'c-brand' : ''}`}
                    onClick={() => setApiStatusFilter(st)}
                  >
                    {st.toUpperCase()} ({apiStatusCounts[st] ?? 0})
                  </button>
                ))}
              </div>

              <div className="u-flex u-items-center u-gap-2 u-flex-wrap" style={{ flex: '1 1 320px', justifyContent: 'flex-end' }}>
                <div className="u-flex u-items-center u-gap-1">
                  <div style={{ minWidth: 155 }}>
                    <CustomDropdown
                      value={apiSort}
                      options={API_SORT_OPTIONS}
                      icon={<ArrowUpDown size={13} />}
                      onChange={(e) => {
                        const nextSort = e.target.value;
                        setApiSort(nextSort);
                        setApiSortDir(nextSort === 'endpoints' ? 'desc' : 'asc');
                      }}
                    />
                  </div>
                  {apiSort !== 'default' && (
                    <button
                      type="button"
                      className="p-btn p-btn-icon"
                      onClick={() => setApiSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                      title={apiSortDir === 'asc' ? 'Ascending (click to reverse)' : 'Descending (click to reverse)'}
                    >
                      {apiSortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                    </button>
                  )}
                </div>

                <div className="u-flex u-items-stretch u-gap-2" style={{ flex: '1 1 200px', maxWidth: 320 }}>
                  <div className="u-flex u-items-center u-gap-2 u-flex-1">
                    <Search size={14} className="u-muted" style={{ flexShrink: 0 }} />
                    <input
                      type="text"
                      className="p-input u-text-xs"
                      placeholder="Search all APIs..."
                      value={apiSearch}
                      onChange={(e) => setApiSearch(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="p-btn"
                    style={{ padding: '0 12px' }}
                    onClick={loadApis}
                    disabled={loadingApis}
                    title="Refresh APIs"
                  >
                    <RefreshCw size={14} className={loadingApis ? 'u-spin' : ''} />
                  </button>
                </div>
              </div>
            </div>

            {loadingApis ? (
              <div className="p-card u-p-6 u-muted u-mono u-text-xs">LOADING_ALL_APIS...</div>
            ) : filteredApis.length === 0 ? (
              <div className="p-card u-p-6 u-muted u-text-sm u-text-center">No APIs match the current filter.</div>
            ) : (
              <div className="u-flex u-flex-col u-gap-3">
                {filteredApis.map((api) => {
                  const id = api._id || api.id;
                  const ownerLabel = getDeveloperName(api);
                  const epCount = getEndpointCount(api);
                  const isBusy = updatingApiId === id || loadingDetailId === id;
                  const isConfirming = confirmDeleteApiId === id;

                  return (
                    <div key={id} className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
                      <div className="u-flex u-flex-col u-gap-1" style={{ minWidth: 240, flex: 1 }}>
                        <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                          <span className={`p-badge m-${String(api.method || 'GET').toLowerCase()}`}>
                            {api.method || 'GET'}
                          </span>
                          <span className="u-bold u-text-sm">{api.name}</span>
                          {api.category && <span className="p-badge u-mono">{api.category}</span>}
                          {epCount > 0 && <span className="p-badge u-mono">{epCount} ep</span>}
                          {api.status && (
                            <span className={`p-badge u-mono ${statusBadgeClass(api.status)}`}>
                              {String(api.status).toUpperCase()}
                            </span>
                          )}
                          <span className="u-muted u-mono u-text-xs">by {ownerLabel}</span>
                        </div>
                        <div className="u-mono u-text-xs u-muted u-flex u-items-center u-gap-1">
                          <ExternalLink size={11} />
                          <span style={{ wordBreak: 'break-all' }}>{api.endpoint}</span>
                        </div>
                      </div>

                      <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                        {api.status !== 'published' && (
                          <button
                            type="button"
                            className="p-btn p-btn-sm c-ok"
                            disabled={isBusy}
                            onClick={() => handleQuickStatus(id, 'published')}
                          >
                            Publish
                          </button>
                        )}
                        {api.status !== 'rejected' && (
                          <button
                            type="button"
                            className="p-btn p-btn-sm c-warn"
                            disabled={isBusy}
                            onClick={() => handleQuickStatus(id, 'rejected')}
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          className="p-btn p-btn-sm"
                          disabled={isBusy}
                          onClick={() => handleOpenEditApi(api)}
                        >
                          <Pencil size={13} /> {loadingDetailId === id ? 'Loading...' : 'Edit'}
                        </button>

                        {isConfirming ? (
                          <div className="u-flex u-items-center u-gap-1">
                            <button
                              type="button"
                              className="p-btn p-btn-sm p-btn-danger"
                              onClick={() => handleDeleteApi(id)}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="p-btn p-btn-sm"
                              onClick={() => setConfirmDeleteApiId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="p-btn p-btn-sm p-btn-danger"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteApiId(id)}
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
          </div>
        )
      )}

      {/* TAB 3: USERS & ROLES */}
      {activeTab === 'users' && (
        <div className="u-flex u-flex-col u-gap-3">
          <div className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
            <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
              {ROLE_FILTERS.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`p-btn p-btn-sm u-mono ${roleFilter === r ? 'c-brand' : ''}`}
                  onClick={() => setRoleFilter(r)}
                >
                  {r.toUpperCase()} ({userRoleCounts[r] ?? 0})
                </button>
              ))}
            </div>

            <div className="u-flex u-items-center u-gap-2 u-flex-wrap" style={{ flex: '1 1 320px', justifyContent: 'flex-end' }}>
              <div className="u-flex u-items-center u-gap-1">
                <div style={{ minWidth: 150 }}>
                  <CustomDropdown
                    value={userSort}
                    options={USER_SORT_OPTIONS}
                    icon={<ArrowUpDown size={13} />}
                    onChange={(e) => {
                      setUserSort(e.target.value);
                      setUserSortDir('asc');
                    }}
                  />
                </div>
                {userSort !== 'default' && (
                  <button
                    type="button"
                    className="p-btn p-btn-icon"
                    onClick={() => setUserSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                    title={userSortDir === 'asc' ? 'Ascending (click to reverse)' : 'Descending (click to reverse)'}
                  >
                    {userSortDir === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                  </button>
                )}
              </div>

              <div className="u-flex u-items-stretch u-gap-2" style={{ flex: '1 1 200px', maxWidth: 320 }}>
                <div className="u-flex u-items-center u-gap-2 u-flex-1">
                  <Search size={14} className="u-muted" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    className="p-input u-text-xs"
                    placeholder="Search users by name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="p-btn"
                  style={{ padding: '0 12px' }}
                  onClick={loadUsers}
                  disabled={loadingUsers}
                  title="Refresh Users"
                >
                  <RefreshCw size={14} className={loadingUsers ? 'u-spin' : ''} />
                </button>
              </div>
            </div>
          </div>

          {loadingUsers ? (
            <div className="p-card u-p-6 u-muted u-mono u-text-xs">LOADING_USERS...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-card u-p-6 u-muted u-text-sm u-text-center">No users found.</div>
          ) : (
            <div className="u-flex u-flex-col u-gap-3">
              {filteredUsers.map((u) => {
                const uid = u._id || u.id;
                const isSelf = currentUser && (currentUser.email === u.email || currentUser._id === uid || currentUser.id === uid);
                const isActive = u.isActive !== false && u.status !== 'suspended' && u.status !== 'banned';
                const isBusy = updatingUserId === uid;

                return (
                  <div key={uid} className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-4">
                    <div className="u-flex u-flex-col u-gap-1" style={{ minWidth: 220, flex: '1 1 220px' }}>
                      <div className="u-flex u-items-center u-gap-2">
                        <span className="u-bold u-text-sm">{u.username || u.name || 'Unnamed'}</span>
                        {isSelf && <span className="p-badge u-mono">YOU</span>}
                      </div>
                      <span className="u-muted u-mono u-text-xs">{u.email}</span>
                    </div>

                    <div className="u-flex u-items-center u-gap-2" style={{ minWidth: 170 }}>
                      <span className={`p-badge u-mono ${roleBadgeClass(u.role)}`}>
                        {String(u.role || 'user').toUpperCase()}
                      </span>
                      <span className={`p-badge u-mono ${isActive ? 'c-ok' : 'c-err'}`}>
                        {isActive ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </div>

                    <div className="u-flex u-items-stretch u-gap-2">
                      {!(isBusy || isSelf) && (
                        <CustomDropdown
                          value={u.role || 'user'}
                          options={ROLES.map((r) => ({ value: r, label: r.toUpperCase() }))}
                          onChange={(e) => handleRoleChange(uid, e.target.value)}
                        />
                      )}

                      <button
                        type="button"
                        className={`p-btn ${isActive ? 'p-btn-danger' : 'c-ok'}`}
                        style={{ padding: '0 14px' }}
                        disabled={isBusy || isSelf}
                        onClick={() => handleToggleUserStatus(u)}
                      >
                        {isActive ? <><Ban size={13} /> Suspend</> : <><UserCheck size={13} /> Activate</>}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
