import { useState } from 'react';
import { Check, AlertTriangle, ShieldAlert, Terminal, X, RefreshCw, Plus, SunDim, MoonStar } from 'lucide-react';

export default function CssPlayground() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLight, setIsLight] = useState(() => document.documentElement.classList.contains('light-theme'));

  const toggleTheme = () => {
    const next = !isLight;
    document.documentElement.classList.toggle('light-theme', next);
    localStorage.setItem('api_os_theme', next ? 'light' : 'dark');
    setIsLight(next);
    window.dispatchEvent(new Event('theme-changed'));
  };

  return (
    <div className="u-flex u-flex-col u-gap-4 u-p-6 u-w-full" style={{ maxWidth: 1040, margin: '0 auto', boxSizing: 'border-box' }}>
      <div className="p-card u-p-4 u-flex u-items-center u-justify-between u-flex-wrap u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <span className="u-mono u-bold u-text-lg">CSS_ARCHITECTURE_SANDBOX</span>
          <span className="u-mono u-muted u-text-xs">tokens.css + utilities.css + primitives.css</span>
        </div>
        <div className="u-flex u-items-center u-gap-2">
          <button type="button" className="p-btn p-btn-sm" onClick={toggleTheme}>
            {isLight ? <MoonStar size={13} /> : <SunDim size={13} />}
            <span>{isLight ? 'DARK' : 'LIGHT'}</span>
          </button>
          <span className="p-pulse-dot" />
          <span className="p-pill c-brand">EXPERIMENTAL</span>
        </div>
      </div>

      {/* Theme Classes */}
      <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
        <span className="p-label">Theme Classes (Auto-adapt Light / Dark)</span>
        <div className="u-flex u-flex-wrap u-gap-2 u-items-center">
          <span className="u-p-2 u-rounded-sm t-bg t-border u-mono u-text-xs">.t-bg</span>
          <span className="u-p-2 u-rounded-sm t-card t-border u-mono u-text-xs">.t-card</span>
          <span className="u-p-2 u-rounded-sm t-input t-border u-mono u-text-xs">.t-input</span>
          <span className="u-p-2 u-rounded-sm t-glass u-mono u-text-xs">.t-glass</span>
          <span className="u-p-2 u-rounded-sm t-brand-bg u-mono u-text-xs">.t-brand-bg</span>
          <span className="u-p-2 u-rounded-sm t-accent-bg u-mono u-text-xs">.t-accent-bg</span>
        </div>
        <div className="u-flex u-flex-wrap u-gap-3 u-mono u-text-xs">
          <span className="t-text">.t-text</span>
          <span className="t-muted">.t-muted</span>
          <span className="t-brand">.t-brand</span>
          <span className="t-green">.t-green</span>
          <span className="t-code">.t-code</span>
          <span className="t-config">.t-config</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
        <span className="p-label">Buttons</span>
        <div className="u-flex u-flex-wrap u-gap-2 u-items-center">
          <button type="button" className="p-btn">DEFAULT</button>
          <button type="button" className="p-btn p-btn-primary">PRIMARY</button>
          <button type="button" className="p-btn p-btn-danger">DANGER</button>
          <button type="button" className="p-btn p-btn-ghost">GHOST</button>
          <button type="button" className="p-btn p-btn-sm"><Plus size={12} /> SMALL</button>
          <button type="button" className="p-btn p-btn-icon" title="Refresh"><RefreshCw size={14} className="p-spin" /></button>
        </div>
      </div>

      {/* Pills, Badges & HTTP Methods */}
      <div className="p-card u-p-4 u-flex u-flex-col u-gap-3">
        <span className="p-label">Pills, Badges &amp; HTTP Methods</span>
        <div className="u-flex u-flex-wrap u-gap-2 u-items-center">
          <span className="p-pill c-neutral">NEUTRAL</span>
          <span className="p-pill c-ok"><Check size={12} /> 200 OK</span>
          <span className="p-pill c-warn"><AlertTriangle size={12} /> WARN</span>
          <span className="p-pill c-err"><ShieldAlert size={12} /> 401 ERR</span>
          <span className="p-pill c-info">INFO</span>
          <span className="p-pill c-brand">BRAND</span>
          <span className="p-pill p-pill-sm c-brand-solid">SOLID</span>
          <span className="p-pill p-pill-sm c-ok-solid">LIVE</span>
          <span className="p-pill p-pill-sm c-err-solid">FAIL</span>
        </div>
        <div className="u-flex u-flex-wrap u-gap-2">
          <span className="p-badge m-get">GET</span>
          <span className="p-badge m-post">POST</span>
          <span className="p-badge m-put">PUT</span>
          <span className="p-badge m-patch">PATCH</span>
          <span className="p-badge m-delete">DELETE</span>
        </div>
      </div>

      {/* Tabs + Toolbar + List Rows */}
      <div className="p-card u-overflow-hidden">
        <div className="p-toolbar">
          <span className="u-mono u-text-sm u-bold"><Terminal size={13} style={{ verticalAlign: 'middle' }} /> PANEL_TOOLBAR</span>
          <button type="button" className="p-btn p-btn-sm p-btn-primary" onClick={() => setModalOpen(true)}>
            OPEN_MODAL
          </button>
        </div>
        <div className="p-tabs">
          {['overview', 'headers', 'query', 'logs'].map((t) => (
            <button key={t} type="button" className={`p-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="p-list">
          <div className="p-row u-pointer">
            <div className="u-flex u-items-center u-gap-2 u-min-w-0">
              <span className="p-badge m-get u-shrink-0">GET</span>
              <span className="u-mono u-text-sm u-truncate">/api/users/me</span>
            </div>
            <span className="p-pill p-pill-sm c-ok u-shrink-0">200</span>
          </div>
          <div className="p-row u-pointer">
            <div className="u-flex u-items-center u-gap-2 u-min-w-0">
              <span className="p-badge m-post u-shrink-0">POST</span>
              <span className="u-mono u-text-sm u-truncate">/api/auth/login</span>
            </div>
            <span className="p-pill p-pill-sm c-err u-shrink-0">401</span>
          </div>
        </div>
      </div>

      {/* Grid, Alerts & Inputs */}
      <div className="u-grid u-grid-2 u-gap-4">
        <div className="p-card p-card-hover u-p-4 u-flex u-flex-col u-gap-3">
          <span className="p-label">Inputs &amp; Code</span>
          <input className="p-input" placeholder="https://api.github.com/users/octocat" />
          <div className="u-flex u-items-center u-gap-2">
            <span className="u-text-xs u-muted">Token:</span>
            <code className="p-code">!envKey</code>
          </div>
        </div>
        <div className="p-card u-p-4 u-flex u-flex-col u-gap-2">
          <span className="p-label">Alerts &amp; Empty</span>
          <div className="p-alert c-warn"><AlertTriangle size={14} /> Token expires in 2m</div>
          <div className="p-panel p-empty">NO_ITEMS_CONFIGURED_YET</div>
        </div>
      </div>

      {modalOpen && (
        <div className="p-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="p-modal-surface" onClick={(e) => e.stopPropagation()}>
            <div className="p-toolbar">
              <span className="u-mono u-text-sm u-bold">PRIMITIVE_MODAL</span>
              <button type="button" className="p-btn p-btn-ghost p-btn-icon" onClick={() => setModalOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <div className="u-p-4 u-text-sm u-muted">
              Composed entirely from <code>tokens.css</code>, <code>utilities.css</code>, and <code>primitives.css</code>.
            </div>
            <div className="u-flex u-justify-end u-gap-2 u-p-3 u-border-t">
              <button type="button" className="p-btn" onClick={() => setModalOpen(false)}>CLOSE</button>
              <button type="button" className="p-btn p-btn-primary" onClick={() => setModalOpen(false)}>CONFIRM</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
