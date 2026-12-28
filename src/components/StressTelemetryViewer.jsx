import React, { useContext, useState, useMemo } from 'react';
import { RequestContext } from '../context/RequestContext';
import { ContextMenuContext } from '../context/ContextMenuContext';
import { 
  TbGauge, 
  TbActivity, 
  TbClock, 
  TbCircleCheck, 
  TbAlertTriangle, 
  TbTrendingUp, 
  TbCopy, 
  TbCheck, 
  TbPlayerStop,
  TbFlame,
  TbServer,
  TbFileCode,
  TbKey,
  TbListDetails
} from 'react-icons/tb';
import '../style/StressMode.css';

export default function StressTelemetryViewer({ onSelectTab }) {
  const { 
    stressTelemetry, 
    stressConfig, 
    abortStressTest, 
    url, 
    method 
  } = useContext(RequestContext);

  const { copyToClipboard } = useContext(ContextMenuContext) || {};
  const [copied, setCopied] = useState(false);

  const {
    isRunning,
    completed,
    total,
    inFlight,
    percent,
    elapsedMs,
    currentRps,
    successCount,
    failureCount,
    statusCounts,
    recentLatencies,
    lastLatency,
    aborted,
    sampleResponse,
    storedResponses,
    sampleErrors,
    finalReport
  } = stressTelemetry;

  const sampleRes = finalReport?.sampleResponse || sampleResponse;

  const hasStarted = completed > 0 || isRunning || finalReport;
  const isFinished = !isRunning && (completed === total || Boolean(finalReport));

  const formatMs = (ms) => {
    if (!ms) return '0.0s';
    return (ms / 1000).toFixed(2) + 's';
  };

  const { count2xx, count4xx, count5xx } = useMemo(() => {
    let c2 = 0;
    let c4 = 0;
    let c5 = 0;
    Object.entries(statusCounts || {}).forEach(([code, count]) => {
      const num = Number(code);
      if (!isNaN(num) && num >= 200 && num < 400) {
        c2 += count;
      } else if (!isNaN(num) && num >= 400 && num < 500) {
        c4 += count;
      } else {
        c5 += count;
      }
    });
    return { count2xx: c2, count4xx: c4, count5xx: c5 };
  }, [statusCounts]);

  const handleCopyReport = () => {
    const data = finalReport || {
      target: { method, url },
      total,
      completed,
      successCount,
      failureCount,
      throughputRps: currentRps,
      statusCounts
    };
    const jsonStr = JSON.stringify(data, null, 2);
    if (copyToClipboard) {
      copyToClipboard(jsonStr, 'Copied benchmark report!');
    } else {
      navigator.clipboard?.writeText(jsonStr);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusEntries = Object.entries(statusCounts || {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="u-flex u-flex-col u-gap-4 u-p-4 u-scroll-y u-h-full">
      {/* Top Telemetry Header */}
      <div className="u-flex u-justify-between u-items-center u-flex-wrap u-gap-2">
        <div className="u-flex u-items-center u-gap-3">
          {isRunning ? (
            <div className="p-pill p-pill-sm c-brand">
              <span className="p-pulse-dot" />
              <span>RUNNING BENCHMARK</span>
            </div>
          ) : isFinished ? (
            <div className={`p-pill p-pill-sm ${aborted ? 'c-err' : 'c-ok'}`}>
              {aborted ? <TbAlertTriangle size={14} /> : <TbCircleCheck size={14} />}
              <span>{aborted ? 'BENCHMARK ABORTED' : 'BENCHMARK COMPLETED'}</span>
            </div>
          ) : (
            <div className="p-pill p-pill-sm">
              <TbActivity size={14} />
              <span>STRESS ENGINE READY</span>
            </div>
          )}
          <span className="u-flex u-items-center u-gap-1 u-mono u-text-xs u-muted">
            <TbClock size={14} /> {formatMs(finalReport?.elapsedMs || elapsedMs)}
          </span>
        </div>

        <div className="u-flex u-items-center u-gap-2">
          {isRunning ? (
            <button
              type="button"
              className="p-btn p-btn-sm p-btn-danger"
              onClick={abortStressTest}
              title="Abort ongoing stress test"
            >
              <TbPlayerStop size={14} />
              <span>Stop</span>
            </button>
          ) : hasStarted ? (
            <button
              type="button"
              className="p-btn p-btn-sm"
              onClick={handleCopyReport}
              title="Copy benchmark telemetry JSON"
            >
              {copied ? <TbCheck size={14} className="t-green" /> : <TbCopy size={14} />}
              <span>{copied ? 'Copied JSON' : 'Export Report'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Hero Metrics Row */}
      <div className="stress-hero-grid u-grid u-gap-3">
        <div className="stress-hero-card p-card u-flex u-items-center u-gap-3 u-p-4">
          <div className="stress-hero-icon t-brand">
            <TbGauge size={22} />
          </div>
          <div className="u-min-w-0">
            <div className="p-label">THROUGHPUT</div>
            <div className="stress-hero-value u-mono u-bold t-text">
              {finalReport ? finalReport.throughputRps : currentRps}
              <span className="u-text-xs u-muted" style={{ fontWeight: 400, marginLeft: 4 }}>req/sec</span>
            </div>
          </div>
        </div>

        <div className="stress-hero-card p-card u-flex u-items-center u-gap-3 u-p-4">
          <div className="stress-hero-icon t-brand">
            <TbClock size={22} />
          </div>
          <div className="u-min-w-0">
            <div className="p-label">{finalReport ? 'TOTAL DURATION' : 'ELAPSED TIME'}</div>
            <div className="stress-hero-value u-mono u-bold t-text">
              {formatMs(finalReport?.elapsedMs || elapsedMs)}
            </div>
          </div>
        </div>

        <div className="stress-hero-card p-card u-flex u-items-center u-gap-3 u-p-4">
          <div className="stress-hero-icon t-brand">
            <TbServer size={22} />
          </div>
          <div className="u-min-w-0">
            <div className="p-label">CONCURRENCY</div>
            <div className="stress-hero-value u-mono u-bold t-text">
              {isRunning ? inFlight : (finalReport?.concurrency || stressConfig.concurrency)}
              <span className="u-text-xs u-muted" style={{ fontWeight: 400, marginLeft: 4 }}>
                {isRunning ? `/ ${stressConfig.concurrency} active` : (stressConfig.concurrency === 1 ? 'serial' : 'workers')}
              </span>
            </div>
          </div>
        </div>

        <div className="stress-hero-card p-card u-flex u-items-center u-gap-3 u-p-4">
          <div className="stress-hero-icon t-brand">
            <TbTrendingUp size={22} />
          </div>
          <div className="u-min-w-0">
            <div className="p-label">{finalReport ? 'AVERAGE LATENCY' : 'LAST LATENCY'}</div>
            <div className="stress-hero-value u-mono u-bold t-text">
              {finalReport ? finalReport.latencies?.avg : lastLatency}
              <span className="u-text-xs u-muted" style={{ fontWeight: 400, marginLeft: 4 }}>ms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Captured Sample Response Quick Card */}
      {sampleRes && (
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
          <div className="u-flex u-justify-between u-items-center u-flex-wrap u-gap-2">
            <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
              <TbFileCode size={18} className="t-brand" />
              <span className="p-label">CAPTURED SAMPLE RESPONSE</span>
              <span className={`p-pill p-pill-sm ${sampleRes.status >= 200 && sampleRes.status < 300 ? 'c-ok' : sampleRes.status >= 400 ? 'c-warn' : 'c-info'}`}>
                {sampleRes.status}
              </span>
              <span className="u-flex u-items-center u-gap-1 u-mono u-text-xs u-muted">
                <TbClock size={13} /> {sampleRes.time || 0}ms
              </span>
              {sampleRes.length ? (
                <span className="u-mono u-text-xs u-muted">{sampleRes.length} bytes</span>
              ) : null}
            </div>
            <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
              <button
                type="button"
                className="p-btn p-btn-sm p-btn-primary"
                onClick={() => onSelectTab && onSelectTab('body')}
                title="Inspect full formatted response in CodeMirror"
              >
                <TbFileCode size={14} />
                <span>Inspect Full Body</span>
              </button>
              <button
                type="button"
                className="p-btn p-btn-sm"
                onClick={() => onSelectTab && onSelectTab('headers')}
                title="View response headers"
              >
                <TbKey size={14} />
                <span>Headers</span>
              </button>
              {storedResponses && storedResponses.length > 0 && (
                <button
                  type="button"
                  className="p-btn p-btn-sm"
                  onClick={() => onSelectTab && onSelectTab('samples')}
                  title="View individual request samples"
                >
                  <TbListDetails size={14} />
                  <span>Samples ({storedResponses.length})</span>
                </button>
              )}
            </div>
          </div>
          <div className="p-panel u-p-3 u-scroll-x">
            <pre className="u-mono u-text-xs t-code" style={{ margin: 0, maxHeight: 160, overflowY: 'auto' }}>
              {typeof sampleRes.data === 'object'
                ? JSON.stringify(sampleRes.data, null, 2).slice(0, 360) + (JSON.stringify(sampleRes.data).length > 360 ? '\n... (Click "Inspect Full Body" for complete response)' : '')
                : String(sampleRes.data || '').slice(0, 360) + (String(sampleRes.data || '').length > 360 ? '\n... (Click "Inspect Full Body" for complete response)' : '')}
            </pre>
          </div>
        </div>
      )}

      {/* Progress Section */}
      <div className="p-card u-p-4 u-flex u-flex-col u-gap-2">
        <div className="u-flex u-justify-between u-items-center u-mono u-text-xs">
          <span className="u-bold t-text">
            {completed.toLocaleString()} / {total.toLocaleString()} Requests
          </span>
          <span className="u-bold t-brand">{percent}%</span>
        </div>
        <div className="stress-progress-track">
          <div 
            className="stress-progress-fill-success" 
            style={{ width: `${Math.min(100, (count2xx / Math.max(1, total)) * 100)}%` }} 
            title={`2xx Success: ${count2xx.toLocaleString()}`}
          />
          <div 
            className="stress-progress-fill-warning" 
            style={{ width: `${Math.min(100, (count4xx / Math.max(1, total)) * 100)}%` }} 
            title={`4xx Client Errors: ${count4xx.toLocaleString()}`}
          />
          <div 
            className="stress-progress-fill-failure" 
            style={{ width: `${Math.min(100, (count5xx / Math.max(1, total)) * 100)}%` }} 
            title={`5xx / Failures: ${count5xx.toLocaleString()}`}
          />
        </div>
        <div className="u-flex u-flex-wrap u-gap-2">
          <span className="p-pill p-pill-sm c-ok" title="2xx and 3xx Successful responses">
            ● {count2xx.toLocaleString()} Success
          </span>
          {count4xx > 0 && (
            <span className="p-pill p-pill-sm c-warn" title="4xx Client error responses (400, 401, 403, 404, 429, etc.)">
              ● {count4xx.toLocaleString()} Client Errors (4xx)
            </span>
          )}
          {count5xx > 0 && (
            <span className="p-pill p-pill-sm c-err" title="5xx Server errors, drops, or timeouts">
              ● {count5xx.toLocaleString()} Server Errors (5xx)
            </span>
          )}
          <span className="p-pill p-pill-sm">
            Remaining: {Math.max(0, total - completed).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Live Percentiles Distribution */}
      <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
        <div className="p-label u-flex u-items-center u-gap-2">
          <TbGauge size={16} />
          <span>LATENCY DISTRIBUTION (PERCENTILES)</span>
        </div>
        <div className="stress-percentiles-grid">
          <div className="p-panel u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label">Min</span>
            <span className="u-mono u-text-sm u-bold t-text">{finalReport?.latencies?.min ?? (recentLatencies.length ? Math.min(...recentLatencies) : 0)}ms</span>
          </div>
          <div className="p-panel t-border-brand u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label t-brand">p50 (Median)</span>
            <span className="u-mono u-text-sm u-bold t-brand">{finalReport?.latencies?.median ?? lastLatency}ms</span>
          </div>
          <div className="p-panel u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label">p90</span>
            <span className="u-mono u-text-sm u-bold t-text">{finalReport?.latencies?.p90 ?? '--'}ms</span>
          </div>
          <div className="p-panel u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label">p95</span>
            <span className="u-mono u-text-sm u-bold t-text">{finalReport?.latencies?.p95 ?? '--'}ms</span>
          </div>
          <div className="p-panel u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label">p99</span>
            <span className="u-mono u-text-sm u-bold t-text">{finalReport?.latencies?.p99 ?? '--'}ms</span>
          </div>
          <div className="p-panel u-p-3 u-flex u-flex-col u-items-center u-gap-1">
            <span className="p-label">Max</span>
            <span className="u-mono u-text-sm u-bold t-text">{finalReport?.latencies?.max ?? (recentLatencies.length ? Math.max(...recentLatencies) : 0)}ms</span>
          </div>
        </div>
      </div>

      {/* Recent Latency Sparkline Pulse */}
      {recentLatencies && recentLatencies.length > 0 && (
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
          <div className="p-label u-flex u-items-center u-gap-2">
            <TbActivity size={16} />
            <span>RECENT LATENCY PULSE (LAST 25 REQUESTS)</span>
          </div>
          <div className="stress-sparkline-track">
            {recentLatencies.map((lat, idx) => {
              const maxL = Math.max(10, ...recentLatencies);
              const heightPercent = Math.min(100, Math.max(15, (lat / maxL) * 100));
              return (
                <div 
                  key={idx} 
                  className="stress-spark-bar" 
                  style={{ height: `${heightPercent}%` }}
                  title={`Request: ${lat}ms`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Status Code Breakdown */}
      {statusEntries.length > 0 && (
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
          <div className="p-label u-flex u-items-center u-gap-2">
            <TbCircleCheck size={16} />
            <span>HTTP STATUS CODES</span>
          </div>
          <div className="u-flex u-flex-wrap u-gap-2">
            {statusEntries.map(([code, count]) => {
              const num = Number(code);
              const is2xx = num >= 200 && num < 300;
              const is4xx = num >= 400 && num < 500;
              const is5xx = num >= 500;
              const pillType = is2xx ? 'c-ok' : is4xx ? 'c-warn' : is5xx ? 'c-err' : 'c-info';
              return (
                <div key={code} className={`p-pill p-pill-sm ${pillType}`}>
                  <span className="u-bold">{code}</span>
                  <span>{count.toLocaleString()} reqs</span>
                  <span className="u-muted">
                    ({total > 0 ? Math.round((count / total) * 100) : 0}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Throttle / Rate Limit Notice */}
      {finalReport?.rateLimitDetected && (
        <div className="p-alert c-warn">
          <TbAlertTriangle size={18} className="u-shrink-0" />
          <div>
            <strong>Rate Limit Enforced by Target Server:</strong>
            <p style={{ margin: '4px 0 0' }}>{finalReport.rateLimitDetails || 'HTTP 429 Too Many Requests detected during run.'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
