import React, { useState, useMemo } from 'react';
import { 
  TbListDetails, 
  TbSearch, 
  TbCheck, 
  TbCopy, 
  TbFileCode, 
  TbClock,
  TbAlertTriangle,
  TbCircleCheck,
  TbKey,
  TbGauge
} from 'react-icons/tb';
import '../style/StressMode.css';

const HTTP_STATUS_TEXTS = {
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  204: 'No Content',
  301: 'Moved',
  302: 'Found',
  304: 'Not Modified',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Not Allowed',
  408: 'Timeout',
  409: 'Conflict',
  422: 'Unprocessable',
  429: 'Rate Limited',
  500: 'Server Error',
  502: 'Bad Gateway',
  503: 'Unavailable',
  504: 'Timeout'
};

export default function StressSamplesViewer({ samples = [], onSelectSample }) {
  const [search, setSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const [expandedHeadersKey, setExpandedHeadersKey] = useState(null);

  const totalRequests = useMemo(() => {
    return samples.reduce((acc, curr) => acc + (curr.count || 1), 0);
  }, [samples]);

  const filteredSamples = useMemo(() => {
    return samples.filter(item => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      const matchStatus = `${item.status}`.toLowerCase().includes(q);
      const matchLabel = (HTTP_STATUS_TEXTS[item.status] || '').toLowerCase().includes(q);
      const matchError = item.error ? item.error.toLowerCase().includes(q) : false;
      const matchData = item.data ? (typeof item.data === 'string' ? item.data : JSON.stringify(item.data)).toLowerCase().includes(q) : false;
      return matchStatus || matchLabel || matchError || matchData;
    });
  }, [samples, search]);

  const handleCopy = (data, key) => {
    const text = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data || '');
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const getStatusClass = (status) => {
    const num = Number(status);
    if (isNaN(num)) return 'error';
    if (num >= 200 && num < 300) return 'success';
    if (num >= 400 && num < 500) return 'warning';
    return 'error';
  };

  if (!samples || samples.length === 0) {
    return (
      <div className="p-empty u-flex u-flex-col u-items-center u-justify-center u-h-full">
        <TbListDetails size={32} className="t-brand u-mb-2" />
        <h3 className="u-text-base u-bold t-text" style={{ margin: '0 0 6px 0' }}>No Response Samples Recorded</h3>
        <p className="u-muted u-text-xs" style={{ maxWidth: 420, margin: 0, lineHeight: 1.5 }}>Start a stress benchmark run to capture representative response samples grouped by HTTP status code (200, 429, 500, etc.).</p>
      </div>
    );
  }

  return (
    <div className="u-flex u-flex-col u-gap-3 u-p-4 u-scroll-y u-h-full">
      {/* Top Search & Summary Bar */}
      <div className="u-flex u-justify-between u-items-center u-flex-wrap u-gap-3">
        <div className="p-pill p-pill-sm">
          <TbGauge size={14} className="t-brand" />
          <span>{samples.length} Unique Status Group{samples.length === 1 ? '' : 's'}</span>
          <span className="u-muted">•</span>
          <span>{totalRequests.toLocaleString()} Total Requests</span>
        </div>

        <div className="u-relative u-flex u-items-center" style={{ minWidth: 260, flex: '1 1 260px', maxWidth: 420 }}>
          <TbSearch size={14} className="u-muted" style={{ position: 'absolute', left: 10, pointerEvents: 'none' }} />
          <input
            type="text"
            className="p-input u-text-xs"
            style={{ paddingLeft: 30 }}
            placeholder="Search status code (e.g. 200, 429), error, payload..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Samples List Table */}
      <div className="p-card u-w-full u-min-w-0 u-scroll-x" style={{ flexShrink: 0 }}>
        <table className="p-table">
          <thead>
            <tr>
              <th style={{ whiteSpace: 'nowrap' }}>Status</th>
              <th style={{ whiteSpace: 'nowrap' }}>Count</th>
              <th style={{ whiteSpace: 'nowrap' }}>Latency</th>
              <th>Sample Payload</th>
              <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSamples.map((sample) => {
              const statusClass = getStatusClass(sample.status);
              const statusText = HTTP_STATUS_TEXTS[sample.status] || (isNaN(Number(sample.status)) ? sample.status : 'Status');
              const previewText = sample.error 
                ? sample.error 
                : sample.data 
                  ? (typeof sample.data === 'object' ? JSON.stringify(sample.data) : String(sample.data)) 
                  : '[No Body Returned]';

              const pct = totalRequests > 0 ? Math.round((sample.count / totalRequests) * 100) : 0;
              const isExpandedHeaders = expandedHeadersKey === sample.status;

              return (
                <React.Fragment key={sample.status}>
                  <tr className="stress-sample-row">
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="u-flex u-items-center u-gap-2">
                        <span className={`p-pill p-pill-sm ${statusClass === 'success' ? 'c-ok' : statusClass === 'warning' ? 'c-warn' : 'c-err'}`}>
                          {statusClass === 'success' ? <TbCircleCheck size={12} /> : <TbAlertTriangle size={12} />}
                          <span>{sample.status}</span>
                        </span>
                        <span className="u-text-xs u-muted">{statusText}</span>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="u-flex u-items-center u-gap-1">
                        <strong className="t-text">{sample.count.toLocaleString()}</strong>
                        <span className="u-muted u-text-xs">({pct}%)</span>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="u-flex u-flex-col" style={{ gap: 2 }}>
                        <span className="u-flex u-items-center u-gap-1 u-text-xs t-text">
                          <TbClock size={12} className="t-brand" /> avg: <strong>{sample.avgLatency}ms</strong>
                        </span>
                        <span className="u-muted" style={{ fontSize: '0.68rem' }}>
                          min: {sample.minLatency}ms • max: {sample.maxLatency}ms
                        </span>
                      </div>
                    </td>
                    <td className="stress-sample-preview-cell">
                      <div className="u-truncate u-mono u-text-xs u-muted" style={{ maxWidth: 190 }} title={previewText}>
                        {previewText.slice(0, 160)}
                        {previewText.length > 160 ? '…' : ''}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div className="u-flex u-items-center u-justify-end u-gap-1">
                        {sample.headers && Object.keys(sample.headers).length > 0 && (
                          <button
                            type="button"
                            className={`p-btn p-btn-sm ${isExpandedHeaders ? 'c-brand' : ''}`}
                            onClick={() => setExpandedHeadersKey(isExpandedHeaders ? null : sample.status)}
                            title="Toggle response headers for this status"
                          >
                            <TbKey size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="p-btn p-btn-sm"
                          onClick={() => handleCopy(sample.data || sample.error, sample.status)}
                          title="Copy response payload"
                        >
                          {copiedKey === sample.status ? <TbCheck size={13} className="t-green" /> : <TbCopy size={13} />}
                        </button>
                        {onSelectSample && (
                          <button
                            type="button"
                            className="p-btn p-btn-sm p-btn-primary"
                            onClick={() => onSelectSample(sample)}
                            title="Inspect this response in full CodeMirror viewer"
                          >
                            <TbFileCode size={13} />
                            <span>Inspect</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpandedHeaders && sample.headers && (
                    <tr className="stress-sample-expanded-headers-row">
                      <td colSpan="5">
                        <div className="p-panel u-p-3 u-flex u-flex-col u-gap-2">
                          <div className="p-label u-flex u-items-center u-gap-1">
                            <TbKey size={13} /> Representative Response Headers ({sample.status} {statusText}):
                          </div>
                          <div className="u-grid u-grid-2 u-gap-2">
                            {Object.entries(sample.headers).map(([k, v]) => (
                              <div key={k} className="u-flex u-gap-2 u-mono u-text-xs u-min-w-0">
                                <span className="t-brand u-shrink-0">{k}:</span>
                                <span className="t-green u-break-all">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
