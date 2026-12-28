import React, { useState } from 'react';
import { 
  Zap, 
  Activity, 
  Clock, 
  Globe, 
  ShieldCheck, 
  Server, 
  Download, 
  Cpu, 
  Copy, 
  Check, 
  Terminal,
  Layers,
  BarChart3
} from 'lucide-react';
import '../style/networkWaterfall.css';

/**
 * Mobile-Responsive, Developer-Grade Network Waterfall & Latency Profiler
 */
export default function NetworkWaterfall({ timing, totalTime }) {
  const [viewMode, setViewMode] = useState('cascade'); // 'cascade' | 'spectrum'
  const [copiedAscii, setCopiedAscii] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [activePhaseKey, setActivePhaseKey] = useState(null);

  if (!timing) {
    return (
      <div className="p-empty u-flex u-flex-col u-items-center u-justify-center u-h-full">
        <Activity size={32} className="t-brand u-mb-3" style={{ opacity: 0.6 }} />
        <div className="u-text-sm u-bold t-text u-mb-1">No Network Telemetry</div>
        <div className="u-text-xs u-muted" style={{ maxWidth: 400, lineHeight: 1.5 }}>
          Dispatch an API request to profile high-precision connection phases and latency waterfall.
        </div>
      </div>
    );
  }

  const {
    dns = 0,
    tcp = 0,
    tls = 0,
    ttfb = 0,
    download = 0,
    total = totalTime || 0,
    percentages = { dns: 0, tcp: 0, tls: 0, ttfb: 0, download: 0 },
    bottleneck = 'ttfb',
    source = 'stream',
    protocol = 'HTTP/1.1',
    asciiBar = ''
  } = timing;

  // Chronological time offsets
  const tDnsStart = 0;
  const tDnsEnd = dns;
  const tTcpStart = tDnsEnd;
  const tTcpEnd = tTcpStart + tcp;
  const tTlsStart = tTcpEnd;
  const tTlsEnd = tTlsStart + tls;
  const tTtfbStart = tTlsEnd;
  const tTtfbEnd = tTtfbStart + ttfb;
  const tDlStart = Math.max(tTtfbEnd, total - download);
  const tDlEnd = total;

  const phases = [
    {
      key: 'dns',
      name: 'DNS Lookup',
      shortName: 'DNS',
      dur: dns,
      pct: percentages.dns,
      start: tDnsStart,
      end: tDnsEnd,
      color: '#d2a8ff', // --code-json
      icon: Globe,
      desc: 'Domain resolution to IP address'
    },
    {
      key: 'tcp',
      name: 'TCP Handshake',
      shortName: 'TCP',
      dur: tcp,
      pct: percentages.tcp,
      start: tTcpStart,
      end: tTcpEnd,
      color: '#8b5cf6', // violet
      icon: Cpu,
      desc: 'TCP SYN/ACK socket establishment'
    },
    {
      key: 'tls',
      name: 'TLS Negotiation',
      shortName: 'TLS',
      dur: tls,
      pct: percentages.tls,
      start: tTlsStart,
      end: tTlsEnd,
      color: '#c084fc', // brand purple accent
      icon: ShieldCheck,
      desc: 'Cryptographic cipher & SSL handshake'
    },
    {
      key: 'ttfb',
      name: 'Server Processing (TTFB)',
      shortName: 'TTFB',
      dur: ttfb,
      pct: percentages.ttfb,
      start: tTtfbStart,
      end: tTtfbEnd,
      color: '#f59e0b', // --config-color
      icon: Server,
      desc: 'Origin compute until first response byte'
    },
    {
      key: 'download',
      name: 'Content Transfer',
      shortName: 'TRANSFER',
      dur: download,
      pct: percentages.download,
      start: tDlStart,
      end: tDlEnd,
      color: '#49cc90', // --brand-green
      icon: Download,
      desc: 'Transfer time to buffer response body'
    }
  ];

  // Aggregated Handshake vs Compute vs Transfer
  const handshakeTime = dns + tcp + tls;
  const handshakePct = Math.round((handshakeTime / total) * 100) || 0;
  const computeTime = ttfb;
  const computePct = Math.round((computeTime / total) * 100) || 0;
  const transferTime = download;
  const transferPct = Math.max(1, 100 - (handshakePct + computePct));

  const handleCopyAscii = async () => {
    try {
      await navigator.clipboard.writeText(asciiBar);
      setCopiedAscii(true);
      setTimeout(() => setCopiedAscii(false), 2000);
    } catch (err) {
      console.error("Failed to copy ASCII bar", err);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(timing, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch (err) {
      console.error("Failed to copy timing JSON", err);
    }
  };

  const isProxyActive = timing.isProxy || source.includes('Proxy') || source.includes('vlang');

  return (
    <div className="waterfall-container u-flex u-flex-col u-gap-3 u-scroll-y u-h-full u-mono t-text t-bg">
      {/* 1. COMPACT INTEGRATED HEADER */}
      <div className="waterfall-header-row u-flex u-justify-between u-items-center u-flex-wrap u-gap-2">
        <div className="waterfall-meta-left u-flex u-items-center u-gap-2 u-flex-wrap">
          <div className="waterfall-total-badge u-flex u-bold" style={{ alignItems: 'baseline', gap: 3 }}>
            <span className="total-ms t-brand">{total}</span>
            <span className="total-unit u-muted">ms</span>
          </div>

          <div className="waterfall-meta-tags u-flex u-items-center u-gap-1 u-flex-wrap">
            <span className="p-pill p-pill-sm">
              <span className={`live-pulse-dot ${isProxyActive ? 'active' : 'direct'}`} />
              {isProxyActive ? 'Proxy' : 'Browser Direct'}
            </span>
            <span className="p-pill p-pill-sm">
              {protocol.split(' ')[0]}
            </span>
            <span className="p-pill p-pill-sm t-config t-border-config">
              <Zap size={10} className="t-config" style={{ marginRight: 2 }} />
              {bottleneck.toUpperCase()} ({percentages[bottleneck] || 0}%)
            </span>
          </div>
        </div>

        <div className="waterfall-actions-right u-flex u-items-center u-gap-1 u-flex-wrap">
          <div className="p-panel u-flex u-items-center" style={{ padding: 2 }}>
            <button
              type="button"
              className={`p-btn p-btn-sm ${viewMode === 'cascade' ? 'p-btn-primary' : 'p-btn-ghost'}`}
              onClick={() => setViewMode('cascade')}
              title="Chronological Cascading Timeline"
            >
              <Layers size={11} /> Cascade
            </button>
            <button
              type="button"
              className={`p-btn p-btn-sm ${viewMode === 'spectrum' ? 'p-btn-primary' : 'p-btn-ghost'}`}
              onClick={() => setViewMode('spectrum')}
              title="Unified Stacked Spectrum Bar"
            >
              <BarChart3 size={11} /> Spectrum
            </button>
          </div>

          <button
            type="button"
            className="p-btn p-btn-sm t-brand t-border-brand"
            onClick={handleCopyAscii}
            title="Copy ASCII breakdown"
          >
            {copiedAscii ? <Check size={11} /> : <Terminal size={11} />}
            {copiedAscii ? 'COPIED' : 'ASCII'}
          </button>
          <button
            type="button"
            className="p-btn p-btn-sm t-brand t-border-brand"
            onClick={handleCopyJson}
            title="Copy timing JSON"
          >
            {copiedJson ? <Check size={11} /> : <Copy size={11} />}
            {copiedJson ? 'COPIED' : 'JSON'}
          </button>
        </div>
      </div>

      {/* 2. SLIM BUDGET RATIO STRIP */}
      <div className="waterfall-budget-strip p-card u-flex u-flex-col u-gap-2">
        <div className="budget-multi-track u-flex u-w-full u-overflow-hidden t-input">
          <div 
            className="budget-seg handshake" 
            style={{ width: `${handshakePct}%` }}
            title={`Handshake: ${handshakeTime}ms (${handshakePct}%)`}
          />
          <div 
            className="budget-seg compute" 
            style={{ width: `${computePct}%` }}
            title={`Compute: ${computeTime}ms (${computePct}%)`}
          />
          <div 
            className="budget-seg transfer" 
            style={{ width: `${transferPct}%` }}
            title={`Transfer: ${transferTime}ms (${transferPct}%)`}
          />
        </div>
        <div className="budget-strip-labels u-flex u-items-center u-flex-wrap">
          <span className="budget-label handshake u-inline-flex u-items-center u-muted">
            <span className="dot" /> Handshake: {handshakeTime}ms ({handshakePct}%)
          </span>
          <span className="budget-label compute u-inline-flex u-items-center u-muted">
            <span className="dot" /> Compute: {computeTime}ms ({computePct}%)
          </span>
          <span className="budget-label transfer u-inline-flex u-items-center u-muted">
            <span className="dot" /> Transfer: {transferTime}ms ({transferPct}%)
          </span>
        </div>
      </div>

      {/* 3. TIMELINE CANVAS */}
      <div className="waterfall-canvas-card p-card u-flex u-flex-col u-gap-2">
        {/* Timeline Axis Rulers (Desktop) */}
        <div className="timeline-axis-row">
          <div className="axis-label-spacer">PHASE</div>
          <div className="axis-timeline-scale">
            <span>0 ms</span>
            <span>{Math.round(total * 0.25)} ms</span>
            <span>{Math.round(total * 0.5)} ms</span>
            <span>{Math.round(total * 0.75)} ms</span>
            <span className="axis-end">{total} ms</span>
          </div>
          <div className="axis-stat-spacer">DURATION</div>
        </div>

        {/* VIEW 1: CASCADING GANTT TIMELINE */}
        {viewMode === 'cascade' && (
          <div className="cascade-timeline-body">
            {/* Background Grid Lines */}
            <div className="timeline-grid-lines">
              <div className="grid-line" style={{ left: '0%' }} />
              <div className="grid-line" style={{ left: '25%' }} />
              <div className="grid-line" style={{ left: '50%' }} />
              <div className="grid-line" style={{ left: '75%' }} />
              <div className="grid-line" style={{ left: '100%' }} />
            </div>

            {phases.map((phase) => {
              const Icon = phase.icon;
              const isDominant = bottleneck === phase.key;
              const isHovered = activePhaseKey === phase.key;

              const startPct = Math.min(99, Math.max(0, (phase.start / total) * 100));
              const widthPct = Math.max(2, Math.min(100 - startPct, (phase.dur / total) * 100));

              return (
                <div 
                  key={phase.key} 
                  className={`cascade-row ${isDominant ? 'dominant' : ''} ${isHovered ? 'hovered' : ''}`}
                  onMouseEnter={() => setActivePhaseKey(phase.key)}
                  onMouseLeave={() => setActivePhaseKey(null)}
                >
                  {/* Left Column: Fixed Width on Desktop, Responsive on Mobile */}
                  <div className="row-meta">
                    <div className="phase-title-group">
                      <Icon size={13} style={{ color: phase.color, flexShrink: 0 }} />
                      <div className="phase-text-col">
                        <span className="phase-label" style={{ color: isDominant ? 'var(--config-color)' : 'var(--text-main)' }}>
                          {phase.name}
                        </span>
                        <span className="phase-time-span">
                          {phase.start}ms → {phase.end}ms
                        </span>
                      </div>
                    </div>

                    {/* Mobile-only inline duration */}
                    <div className="row-mobile-stat">
                      <span className="stat-dur">{phase.dur}ms</span>
                      <span className="stat-pct">({phase.pct}%)</span>
                    </div>
                  </div>

                  {/* Center Column: Cascading Timeline Track */}
                  <div className="row-track">
                    <div 
                      className="cascade-bar-segment"
                      style={{
                        left: `${startPct}%`,
                        width: `${widthPct}%`,
                        backgroundColor: phase.color,
                        boxShadow: isHovered ? `0 0 10px ${phase.color}` : 'none'
                      }}
                    />
                  </div>

                  {/* Right Column: Desktop Duration & % */}
                  <div className="row-stat-col">
                    <span className="stat-dur">{phase.dur}ms</span>
                    <span className="stat-pct">({phase.pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW 2: UNIFIED SPECTRUM BAR */}
        {viewMode === 'spectrum' && (
          <div className="spectrum-timeline-body">
            <div className="spectrum-stacked-bar">
              {phases.map((phase) => {
                const widthPct = Math.max(2, phase.pct);
                return (
                  <div
                    key={phase.key}
                    className="spectrum-segment"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: phase.color
                    }}
                    title={`${phase.name}: ${phase.dur}ms (${phase.pct}%)`}
                  >
                    {widthPct >= 10 && (
                      <span className="spectrum-segment-label">
                        {phase.shortName} {phase.dur}ms
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="spectrum-cards-grid">
              {phases.map((phase) => (
                <div key={phase.key} className="spectrum-phase-pill p-panel u-flex u-items-center u-gap-2">
                  <div className="pill-dot u-shrink-0" style={{ backgroundColor: phase.color }} />
                  <div className="u-flex u-flex-col" style={{ gap: 1 }}>
                    <span className="u-semibold t-text">{phase.name}</span>
                    <span className="u-bold t-text">{phase.dur}ms <small className="u-muted" style={{ fontWeight: 400 }}>({phase.pct}%)</small></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
