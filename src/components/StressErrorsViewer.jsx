import React, { useState } from 'react';
import { 
  TbAlertTriangle, 
  TbClock, 
  TbCopy, 
  TbCheck, 
  TbServerOff, 
  TbFlame,
  TbShieldExclamation,
  TbCircleCheck
} from 'react-icons/tb';
import '../style/StressMode.css';

export default function StressErrorsViewer({ report, sampleErrors = [], failureCount = 0 }) {
  const [copied, setCopied] = useState(false);

  const errorBreakdown = report?.errorBreakdown || [];
  const rateLimitDetected = report?.rateLimitDetected;
  const rateLimitDetails = report?.rateLimitDetails;
  const totalRequests = report?.totalRequests || (sampleErrors.length + (report?.successCount || 0));

  const handleCopyErrors = () => {
    const errorData = {
      failureCount,
      rateLimitDetected,
      rateLimitDetails,
      errorBreakdown,
      sampleErrors
    };
    navigator.clipboard?.writeText(JSON.stringify(errorData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (failureCount === 0 && sampleErrors.length === 0 && !rateLimitDetected) {
    return (
      <div className="p-empty u-flex u-flex-col u-items-center u-justify-center u-h-full">
        <TbCircleCheck size={36} className="t-green u-mb-2" />
        <h3 className="t-green u-text-base u-bold" style={{ margin: '0 0 6px 0' }}>Zero Errors Encountered!</h3>
        <p className="u-muted u-text-xs" style={{ maxWidth: 420, margin: 0, lineHeight: 1.5 }}>100% of benchmarked requests returned valid responses without timeouts, network drops, or rate limit penalties.</p>
      </div>
    );
  }

  return (
    <div className="u-flex u-flex-col u-gap-3 u-p-4 u-scroll-y u-h-full">
      {/* Top Banner / Actions */}
      <div className="p-card u-flex u-justify-between u-items-center u-flex-wrap u-gap-3 u-p-4">
        <div className="u-flex u-items-center u-gap-3">
          <TbAlertTriangle size={20} style={{ color: 'var(--status-err)' }} />
          <div>
            <h3 className="u-text-sm u-bold t-text" style={{ margin: 0 }}>
              {failureCount.toLocaleString()} Failed / Dropped Requests Detected
            </h3>
            <span className="u-text-xs u-muted">
              Detailed diagnostic log and failure root cause analysis
            </span>
          </div>
        </div>

        <button
          type="button"
          className="p-btn p-btn-sm"
          onClick={handleCopyErrors}
          title="Copy error diagnostics JSON"
        >
          {copied ? <TbCheck size={14} className="t-green" /> : <TbCopy size={14} />}
          <span>{copied ? 'Copied Error JSON' : 'Export Errors'}</span>
        </button>
      </div>

      {/* Rate Limit Alert */}
      {rateLimitDetected && (
        <div className="p-alert c-warn">
          <TbFlame size={20} className="u-shrink-0" />
          <div>
            <strong>HTTP 429 Rate Limiting Enforced:</strong>
            <p style={{ margin: '4px 0 0' }}>{rateLimitDetails || 'The target server rejected incoming requests due to rate limiting or DDoS protection.'}</p>
          </div>
        </div>
      )}

      {/* Grouped Error Signatures */}
      {errorBreakdown.length > 0 && (
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
          <div className="p-label u-flex u-items-center u-gap-2">
            <TbShieldExclamation size={16} />
            <span>ERROR ROOT CAUSES BREAKDOWN</span>
          </div>
          <div className="p-list p-panel">
            {errorBreakdown.map((item, idx) => {
              const pct = totalRequests > 0 ? Math.round((item.count / totalRequests) * 100) : 0;
              return (
                <div key={idx} className="p-row">
                  <div className="u-flex u-items-center u-gap-2 u-min-w-0">
                    <span className="stress-error-sig-dot" />
                    <span className="u-mono u-text-xs t-text u-break-all">{item.message}</span>
                  </div>
                  <div className="u-flex u-items-center u-gap-2 u-shrink-0 u-mono u-text-xs">
                    <span className="u-bold t-text">{item.count.toLocaleString()} occurrences</span>
                    <span className="u-muted">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sample Error Log Traces */}
      {sampleErrors.length > 0 && (
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
          <div className="p-label u-flex u-items-center u-gap-2">
            <TbServerOff size={16} />
            <span>SAMPLE FAILED REQUEST TRACES</span>
          </div>
          <div className="p-list p-panel">
            {sampleErrors.map((err, idx) => (
              <div key={idx} className="p-row u-mono u-text-xs">
                <span className="p-pill p-pill-sm c-err u-shrink-0">Req #{err.index}</span>
                <span className="t-text u-flex-1 u-break-all">{err.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
