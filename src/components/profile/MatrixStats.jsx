import { useMemo, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../../style/MatrixStats.css';
import { ShieldAlert, Cpu, HardDrive, Zap, Terminal, Copy, ExternalLink } from 'lucide-react';
import { ContextMenuContext } from '../../context/ContextMenuContext';
import { prismMotion, gridVariants, cardVariants } from '../../animations/Motion';
import { getHistoryStats } from '../../services/history';

export default function MatrixStats({ stats }) {
  const navigate = useNavigate();
  const { openContextMenu, copyToClipboard } = useContext(ContextMenuContext);
  const [localStats, setLocalStats] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getHistoryStats().then(res => {
      if (isMounted) setLocalStats(res);
    }).catch(err => {
      console.warn('Failed to load local history stats:', err);
    });
    return () => { isMounted = false; };
  }, []);

  // Compute real telemetry from stats prop or fallback to live local history
  const { data, historyWaveform } = useMemo(() => {
    const hasBackendStats = stats && typeof stats.total === 'number' && stats.total > 0;
    const localHistory = localStats?.records || [];

    let computedData;
    if (hasBackendStats) {
      computedData = { ...stats };
    } else if (localStats && localStats.total > 0) {
      computedData = {
        total: localStats.total,
        success: localStats.success,
        rate_limited: localStats.rate_limited,
        client_errors: localStats.client_errors,
        server_errors: localStats.server_errors,
        bytes_transferred: localStats.bytes_transferred,
        total_compute_time_ms: localStats.total_compute_time_ms
      };
    } else {
      computedData = {
        total: 0,
        success: 0,
        rate_limited: 0,
        client_errors: 0,
        server_errors: 0,
        bytes_transferred: 0,
        total_compute_time_ms: 0
      };
    }

    // Extract recent latencies (last 5 requests) for organic real-world oscilloscope waveform
    const recentLatencies = localHistory.slice(0, 5).map(l => {
      const t = l.time || l.response?.time;
      return typeof t === 'string' ? parseFloat(t) || 35 : (t || 35);
    });
    while (recentLatencies.length < 5) {
      recentLatencies.push(30);
    }

    return { data: computedData, historyWaveform: recentLatencies.reverse() };
  }, [stats, localStats]);

  const total = data.total || 1;
  const integrityRatio = data.total > 0 ? (data.success / data.total) : 1.0;
  const failedCalls = Math.max(0, (data.total || 0) - (data.success || 0));

  // Generate 5 coordinate nodes for the oscilloscope waveform
  const maxLatency = Math.max(...historyWaveform, 80);
  const sparkPoints = historyWaveform.map((lat, idx) => {
    const x = idx * 45; // 0, 45, 90, 135, 180
    const normalized = Math.min(1, Math.max(0, lat / maxLatency));
    const y = Math.round(30 - (normalized * 22));
    return { x, y, latency: lat };
  });

  const polylinePoints = sparkPoints.map(p => `${p.x},${p.y}`).join(' ');

  const formatBytes = (b) => {
    if (!Number.isFinite(b) || b === 0) return '0.0 KB';
    const i = Math.floor(Math.log(b) / Math.log(1024));
    return (b / Math.pow(1024, i)).toFixed(1) + ' ' + ['B', 'KB', 'MB', 'GB'][i];
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    openContextMenu(e, [
      { type: "header", label: "Telemetry Actions" },
      {
        label: "Copy Metrics JSON",
        icon: Copy,
        onClick: () => copyToClipboard(JSON.stringify(data, null, 2), "Copied telemetry metrics as JSON!")
      },
      {
        label: "Copy Integrity Score",
        icon: Copy,
        onClick: () => copyToClipboard(integrityRatio.toFixed(2), "Copied integrity index!")
      },
      {
        label: "Copy Volume Transferred",
        icon: Copy,
        onClick: () => copyToClipboard(formatBytes(data.bytes_transferred), "Copied transfer volume!")
      },
      { type: "separator" },
      {
        label: "Open Workbench",
        icon: ExternalLink,
        onClick: () => navigate('/endpoints')
      },
      {
        label: "Open Console History",
        icon: Terminal,
        onClick: () => navigate('/console')
      }
    ]);
  };

  return (
    <motion.div 
      className="typo-matrix-canvas u-flex u-flex-col u-w-full t-text"
      initial="hidden"
      animate="visible"
      {...prismMotion}
      onContextMenu={handleContextMenu}
    >
      {/* Hero Block with Real-Time Telemetry Sparkline & Grid Monitor */}
      <motion.div 
        className="typo-hero-block p-card u-relative u-flex u-flex-col u-overflow-hidden"
        whileHover={{ scale: 1.005 }}
        transition={{ duration: 0.2 }}
      >
        <div className="matrix-hero-monitor-header u-relative u-flex u-justify-between u-items-end u-gap-6">
          <div className="u-flex u-flex-col u-sans t-text" style={{ lineHeight: 0.85 }}>
            <span className="hero-index-value">
              {integrityRatio.toFixed(2)}
            </span>
            <span className="hero-subtext u-mono u-bold u-muted">
              INTEGRITY_INDEX
            </span>
          </div>

          {/* Oscilloscope Sparkline Monitor */}
          <div className="matrix-oscilloscope p-panel u-relative">
            <div className="u-flex u-justify-between u-items-center u-mb-2">
              <span className="u-flex u-items-center u-gap-1 u-mono u-muted" style={{ fontSize: '0.6rem', whiteSpace: 'nowrap' }}>
                <Terminal size={10} /> LIVE_TELEMETRY_WAVE
              </span>
              <span className="p-pulse-dot" />
            </div>
            <div className="oscilloscope-display">
              <svg className="matrix-sparkline-svg" viewBox="0 0 180 35" preserveAspectRatio="none">
                <line x1="0" y1="17.5" x2="180" y2="17.5" className="osc-grid-line" />
                <polyline 
                  fill="none" 
                  className="osc-waveform" 
                  points={polylinePoints} 
                />
                {sparkPoints.map((pt, idx) => (
                  <circle 
                    key={idx} 
                    cx={pt.x} 
                    cy={pt.y} 
                    r="2.5" 
                    className="osc-node-dot"
                  >
                    <title>{`${pt.latency}ms latency`}</title>
                  </circle>
                ))}
              </svg>
            </div>
          </div>
        </div>

        <div className="hero-supporting-text u-relative u-sans u-muted">
          Operational pipeline processed <span className="text-highlight-total u-mono u-bold" title="Total Calls">{data.total || 0}</span> structural cycles. 
          Out of these requests, <span className="text-highlight-success u-mono u-bold" title="Success Calls">{data.success || 0}</span> resolved without exception flags, 
          while <span className="text-highlight-failed u-mono u-bold" title="Failed Calls">{failedCalls}</span> registered as system runtime casualties.
        </div>
      </motion.div>

      {/* Data Ledger Cards */}
      <motion.div className="typo-data-ledger u-grid u-grid-3 u-gap-4" variants={gridVariants}>
        <motion.div 
          className="ledger-item-node p-card u-min-w-0"
          variants={cardVariants}
          whileHover={{ y: -3 }}
        >
          <div className="u-flex u-items-center u-justify-between u-mb-2">
            <span className="p-pill p-pill-sm"><HardDrive size={12} className="t-brand" /> QUANTITATIVE_VOLUME</span>
            <div className="p-pulse-dot" />
          </div>
          <div className="ledger-huge-stat u-sans t-text">
            {formatBytes(data.bytes_transferred)}
          </div>
        </motion.div>

        <motion.div 
          className="ledger-item-node p-card u-min-w-0"
          variants={cardVariants}
          whileHover={{ y: -3 }}
        >
          <div className="u-flex u-items-center u-justify-between u-mb-2">
            <span className="p-pill p-pill-sm"><Cpu size={12} className="t-brand" /> COMPUTE_LATENCY</span>
            <div className="p-pulse-dot" />
          </div>
          <div className="ledger-huge-stat u-sans t-brand">
            {data.total_compute_time_ms || 0}<span className="ms-marker u-mono u-muted">ms</span>
          </div>
        </motion.div>

        <motion.div 
          className="ledger-item-node p-card u-min-w-0"
          variants={cardVariants}
          whileHover={{ y: -3 }}
        >
          <div className="u-flex u-items-center u-justify-between u-mb-2">
            <span className="p-pill p-pill-sm"><Zap size={12} className="t-brand" /> AVERAGE_CYCLE</span>
            <div className="p-pulse-dot" />
          </div>
          <div className="ledger-huge-stat u-sans t-text">
            {data.total > 0 ? (data.total_compute_time_ms / data.total).toFixed(1) : 0}ms
          </div>
        </motion.div>
      </motion.div>

      {/* Routing Exceptions Manifest with Animated Segment Bars */}
      <motion.div 
        className="typo-exception-footer p-card u-flex u-flex-col u-gap-4"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="u-flex u-items-center u-gap-2 u-mono u-text-xs u-bold t-brand" style={{ letterSpacing: '1.5px' }}>
          <ShieldAlert size={16} /> ROUTING_EXCEPTIONS_MANIFEST
        </div>
        
        {/* Compact Terminal Matrix Grid Graph with Motion-animated Bars */}
        <div className="matrix-telemetry-matrix p-panel u-flex u-flex-col u-gap-4">
          <div className="telemetry-node-row u-grid u-items-center u-gap-4">
            <div className="u-flex u-flex-col u-gap-1">
              <span className="p-label">SUCCESSFUL_NODES</span>
              <span className="u-mono u-text-sm u-bold t-green">{data.success}</span>
            </div>
            <div className="u-w-full">
              <div className="matrix-segment-track u-w-full u-overflow-hidden">
                <motion.div 
                  className="matrix-segment-fill fill-success" 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (data.success / total) * 100)}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>

          <div className="telemetry-node-row u-grid u-items-center u-gap-4">
            <div className="u-flex u-flex-col u-gap-1">
              <span className="p-label">RUNTIME_FAILURES</span>
              <span className="u-mono u-text-sm u-bold" style={{ color: 'var(--status-err)' }}>{failedCalls}</span>
            </div>
            <div className="u-w-full">
              <div className="matrix-segment-track u-w-full u-overflow-hidden">
                <motion.div 
                  className="matrix-segment-fill fill-failed" 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (failedCalls / total) * 100)}%` }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                />
              </div>
            </div>
          </div>

          <div className="telemetry-node-row u-grid u-items-center u-gap-4">
            <div className="u-flex u-flex-col u-gap-1">
              <span className="p-label">THROTTLED_LIMITS</span>
              <span className="u-mono u-text-sm u-bold" style={{ color: 'var(--status-warn)' }}>{data.rate_limited}</span>
            </div>
            <div className="u-w-full">
              <div className="matrix-segment-track u-w-full u-overflow-hidden">
                <motion.div 
                  className="matrix-segment-fill fill-warn" 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (data.rate_limited / total) * 100)}%` }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="exception-row-strip p-panel u-grid u-grid-3 u-overflow-hidden">
          <div className="exception-strip-cell u-flex u-justify-between u-items-center u-min-w-0">
            <span className="p-label">RATE_LIMITED</span>
            <span className={`val u-mono u-bold ${data.rate_limited > 0 ? 'active-warn' : ''}`}>{data.rate_limited}</span>
          </div>
          <div className="exception-strip-cell u-flex u-justify-between u-items-center u-min-w-0">
            <span className="p-label">CLIENT_ERRORS</span>
            <span className={`val u-mono u-bold ${data.client_errors > 0 ? 'active-error' : ''}`}>{data.client_errors}</span>
          </div>
          <div className="exception-strip-cell u-flex u-justify-between u-items-center u-min-w-0">
            <span className="p-label">SERVER_ERRORS</span>
            <span className={`val u-mono u-bold ${data.server_errors > 0 ? 'active-error' : ''}`}>{data.server_errors}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}