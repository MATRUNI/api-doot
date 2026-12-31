import { Plus, X } from 'lucide-react';
import { searchItems } from '../search/searchService';

export default function EndpointSidebar({
  endpoints,
  selectedEpIdx,
  epFilter,
  onFilterChange,
  onSelect,
  onAdd,
  onClose,
  isDrawer = false
}) {
  const indexed = endpoints.map((ep, idx) => ({ ep, idx }));
  const visible = epFilter.trim()
    ? searchItems(indexed, epFilter, [
        { name: 'path', weight: 3, get: (x) => x.ep.path },
        { name: 'method', weight: 2, get: (x) => x.ep.method },
        { name: 'description', weight: 1, get: (x) => x.ep.description }
      ])
    : indexed;

  return (
    <>
      <div className="u-flex u-items-center u-justify-between u-gap-2">
        <span className="p-label">Endpoints ({endpoints.length})</span>
        {isDrawer ? (
          <button type="button" className="p-btn p-btn-sm" onClick={onClose}>
            <X size={14} />
          </button>
        ) : (
          <button type="button" className="p-btn p-btn-sm c-ok" onClick={onAdd}>
            <Plus size={13} /> Add
          </button>
        )}
      </div>

      {endpoints.length > 6 && (
        <input
          type="text"
          className="p-input u-text-xs u-mono"
          placeholder="Filter path or method..."
          value={epFilter}
          onChange={(e) => onFilterChange(e.target.value)}
        />
      )}

      <div
        className="u-flex u-flex-col u-gap-1"
        style={isDrawer ? { flex: 1, overflowY: 'auto', paddingRight: 2 } : { maxHeight: 'clamp(440px, 65vh, 760px)', overflowY: 'auto', paddingRight: 2 }}
      >
        {visible.map(({ ep, idx }) => (
            <button
              key={idx}
              type="button"
              className={`p-btn p-btn-sm ${idx === selectedEpIdx ? 'c-brand' : ''}`}
              style={{
                width: '100%',
                flexShrink: 0,
                justifyContent: 'flex-start',
                padding: '7px 10px',
                gap: 8,
                textAlign: 'left',
                overflow: 'hidden'
              }}
              onClick={() => onSelect(idx)}
            >
              <span className={`p-badge m-${String(ep.method || 'GET').toLowerCase()}`} style={{ flexShrink: 0 }}>
                {ep.method}
              </span>
              <span
                className="u-mono u-text-xs"
                style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                title={ep.path || '/'}
              >
                {ep.path || '/'}
              </span>
            </button>
          ))}
      </div>
    </>
  );
}
