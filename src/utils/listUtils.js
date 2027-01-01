/**
 * Resolve a dot-separated field path or accessor function on an item.
 */
export function resolveField(item, keyOrAccessor) {
  if (!item) return undefined;
  if (typeof keyOrAccessor === 'function') return keyOrAccessor(item);
  if (typeof keyOrAccessor !== 'string' || !keyOrAccessor) return undefined;
  if (!keyOrAccessor.includes('.')) return item[keyOrAccessor];
  return keyOrAccessor.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), item);
}

function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;

  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }

  return String(a).toLowerCase().localeCompare(String(b).toLowerCase(), undefined, { numeric: true });
}

/**
 * Generic client-side sorter for any array of objects (APIs, users, logs, etc.).
 *
 * @param {Array} items - Source array (not mutated).
 * @param {Object} [options]
 * @param {string} [options.sortBy='default'] - Key in `accessors`, dot-path, or `'default'` to keep original order.
 * @param {'asc'|'desc'} [options.sortDir='asc'] - Sort direction.
 * @param {Object<string, Function|string>} [options.accessors] - Optional map of sortKey -> field path or `(item) => value`.
 */
export function sortList(items = [], { sortBy = 'default', sortDir = 'asc', accessors = {} } = {}) {
  if (!Array.isArray(items) || !sortBy || sortBy === 'default') return items;

  const accessor = accessors[sortBy] || sortBy;
  const dir = sortDir === 'desc' ? -1 : 1;

  return [...items].sort((a, b) => compareValues(resolveField(a, accessor), resolveField(b, accessor)) * dir);
}

/**
 * Generic client-side filter for any array of objects.
 *
 * @param {Array} items - Source array.
 * @param {Object} [options]
 * @param {Array<{ value: any, accessor: string|Function, allValue?: any }>} [options.filters] - Exact-match filters (case-insensitive for strings).
 * @param {string} [options.search=''] - Free-text search query.
 * @param {Array<string|Function>} [options.searchFields=[]] - Field paths or extractors searched by `search`.
 */
export function filterList(items = [], { filters = [], search = '', searchFields = [] } = {}) {
  if (!Array.isArray(items)) return [];
  const q = String(search || '').trim().toLowerCase();

  return items.filter((item) => {
    for (const f of filters) {
      const allVal = f.allValue !== undefined ? f.allValue : 'all';
      if (f.value === undefined || f.value === '' || f.value === allVal) continue;
      const actual = resolveField(item, f.accessor);
      if (String(actual ?? '').toLowerCase() !== String(f.value).toLowerCase()) {
        return false;
      }
    }

    if (q && searchFields.length > 0) {
      const haystack = searchFields
        .map((field) => resolveField(item, field))
        .filter((v) => v !== undefined && v !== null && v !== '')
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Count items per distinct value for a given field/accessor, including `'all'`.
 */
export function countByKey(items = [], keyOrAccessor, keys = []) {
  const counts = {};
  keys.forEach((k) => {
    counts[k] = k === 'all' ? items.length : 0;
  });
  items.forEach((item) => {
    const val = String(resolveField(item, keyOrAccessor) ?? '').toLowerCase();
    if (counts[val] !== undefined) {
      counts[val] += 1;
    }
  });
  return counts;
}
