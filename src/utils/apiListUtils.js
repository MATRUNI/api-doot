import { sortList, filterList, countByKey } from './listUtils';

export const API_STATUS_FILTERS = ['all', 'published', 'pending', 'draft', 'rejected'];

export const API_SORT_OPTIONS = [
  { value: 'default', label: 'Sort: Default' },
  { value: 'name', label: 'Sort: Name' },
  { value: 'developer', label: 'Sort: Developer' },
  { value: 'status', label: 'Sort: Status' },
  { value: 'endpoints', label: 'Sort: Endpoints' }
];

const API_SORT_ACCESSORS = {
  name: 'name',
  developer: (api) => getDeveloperName(api),
  status: 'status',
  endpoints: (api) => getEndpointCount(api)
};

const API_SEARCH_FIELDS = [
  'name',
  'endpoint',
  'category',
  'method',
  'description',
  (api) => getDeveloperName(api)
];

/**
 * Return the CSS tone class for an API or user status badge.
 */
export function statusBadgeClass(status) {
  switch (String(status || '').toLowerCase()) {
    case 'published':
    case 'active':
      return 'c-ok';
    case 'pending':
      return 'c-warn';
    case 'rejected':
    case 'suspended':
    case 'banned':
      return 'c-err';
    default:
      return '';
  }
}

/**
 * Return the CSS tone class for a user role badge.
 */
export function roleBadgeClass(role) {
  switch (String(role || 'user').toLowerCase()) {
    case 'admin':
      return 'c-err';
    case 'dev':
      return 'c-brand';
    default:
      return '';
  }
}

/**
 * Resolve the developer display name from an API record.
 */
export function getDeveloperName(api) {
  const dev = typeof api?.developer === 'string'
    ? api.developer
    : (api?.developer?.username || api?.developer?.name || api?.developer?.email);
  return dev || api?.owner?.username || api?.owner?.email || api?.author || 'system';
}

/**
 * Resolve the endpoint count from an API record.
 */
export function getEndpointCount(api) {
  if (typeof api?.endpointsCount === 'number') return api.endpointsCount;
  if (typeof api?.endpointCount === 'number') return api.endpointCount;
  if (Array.isArray(api?.endpoints)) return api.endpoints.length;
  if (Array.isArray(api?.config?.endpoints)) return api.config.endpoints.length;
  return 0;
}

export function countApisByStatus(apis = [], statuses = API_STATUS_FILTERS) {
  return countByKey(apis, 'status', statuses);
}

export function filterApis(apis = [], { statusFilter = 'all', search = '' } = {}) {
  return filterList(apis, {
    filters: [{ value: statusFilter, accessor: 'status' }],
    search,
    searchFields: API_SEARCH_FIELDS
  });
}

export function sortApis(apis = [], { sortBy = 'default', sortDir = 'asc' } = {}) {
  return sortList(apis, { sortBy, sortDir, accessors: API_SORT_ACCESSORS });
}

export function filterAndSortApis(apis = [], options = {}) {
  return sortApis(filterApis(apis, options), options);
}

export function filterUsers(users = [], { roleFilter = 'all', search = '' } = {}) {
  return filterList(users, {
    filters: [{ value: roleFilter, accessor: (u) => u?.role || 'user' }],
    search,
    searchFields: ['username', 'name', 'email', 'role']
  });
}
