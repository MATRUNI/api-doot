import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Server, 
    Download, 
    X, 
    RefreshCw, 
    ExternalLink, 
    ShieldCheck, 
    Cpu,
    Zap,
    Check,
    Copy
} from 'lucide-react';
import { ProxyContext } from '../context/ProxyContext';
import '../style/ProxyDownloadModal.css';

const FALLBACK_RELEASE = {
    tag_name: 'v1.2.0',
    html_url: 'https://github.com/MATRUNI/sankram/releases/tag/v1.2.0',
    assets: [
        {
            name: 'sankram-v1.2.0-linux-x86_64.tar.gz',
            browser_download_url: 'https://github.com/MATRUNI/sankram/releases/download/v1.2.0/sankram-v1.2.0-linux-x86_64.tar.gz',
            size_formatted: '44.2 KB',
            sha256: '7a7a400199e1a8f275c1996a2600983b760349f078ed16b3f3496f114e0941a1'
        },
        {
            name: 'sankram-v1.2.0-macos-arm64.tar.gz',
            browser_download_url: 'https://github.com/MATRUNI/sankram/releases/download/v1.2.0/sankram-v1.2.0-macos-arm64.tar.gz',
            size_formatted: '38.3 KB',
            sha256: '2c1104b09b39cd8b34e5f31fb65ff70ced383e4f074341af528f38b7fd8d409e'
        },
        {
            name: 'sankram-v1.2.0-windows-x86_64.zip',
            browser_download_url: 'https://github.com/MATRUNI/sankram/releases/download/v1.2.0/sankram-v1.2.0-windows-x86_64.zip',
            size_formatted: '122 KB',
            sha256: '8bb780cf81f17a224b67ccd9fc622e867d7a17d8c812f3fc69b6a2af3914972d'
        }
    ]
};

const CHECKSUMS = {
    'linux': '7a7a400199e1a8f275c1996a2600983b760349f078ed16b3f3496f114e0941a1',
    'macos': '2c1104b09b39cd8b34e5f31fb65ff70ced383e4f074341af528f38b7fd8d409e',
    'windows': '8bb780cf81f17a224b67ccd9fc622e867d7a17d8c812f3fc69b6a2af3914972d'
};

export default function ProxyDownloadModal({ isOpen, onClose }) {
    const { 
        isProxyRunning, 
        proxyPort, 
        checkProxyHealth, 
        lastPingMs 
    } = useContext(ProxyContext);

    const [release, setRelease] = useState(FALLBACK_RELEASE);
    const [selectedOs, setSelectedOs] = useState('linux');
    const [activeTab, setActiveTab] = useState('quickstart'); // 'quickstart' | 'commands' | 'source'
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [isProbing, setIsProbing] = useState(false);

    // ESC key event listener
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // OS detection
    useEffect(() => {
        const ua = (typeof window !== 'undefined' ? window.navigator.userAgent : '').toLowerCase();
        if (ua.indexOf('win') !== -1) setSelectedOs('windows');
        else if (ua.indexOf('mac') !== -1) setSelectedOs('macos');
        else setSelectedOs('linux');
    }, []);

    // Release fetch with fallback
    useEffect(() => {
        if (!isOpen) return;

        let isMounted = true;
        const fetchRelease = async () => {
            try {
                const response = await fetch('https://api.github.com/repos/MATRUNI/sankram/releases/latest');
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                if (isMounted && data && Array.isArray(data.assets) && data.assets.length > 0) {
                    setRelease(data);
                }
            } catch {
                if (isMounted) {
                    setRelease(FALLBACK_RELEASE);
                }
            }
        };

        fetchRelease();
        return () => { isMounted = false; };
    }, [isOpen]);

    const handleCopy = (text, idx) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            setCopiedIndex(idx);
            setTimeout(() => setCopiedIndex(null), 2000);
        }
    };

    const handleProbe = async () => {
        setIsProbing(true);
        if (typeof checkProxyHealth === 'function') {
            await checkProxyHealth(proxyPort);
        }
        setTimeout(() => setIsProbing(false), 400);
    };

    if (!isOpen) return null;

    const getAssetForOs = (os) => {
        const assets = release?.assets || FALLBACK_RELEASE.assets;
        if (os === 'windows') {
            return assets.find(a => a.name.toLowerCase().includes('windows') || a.name.toLowerCase().includes('win')) || FALLBACK_RELEASE.assets[2];
        }
        if (os === 'macos') {
            return assets.find(a => a.name.toLowerCase().includes('macos') || a.name.toLowerCase().includes('mac') || a.name.toLowerCase().includes('arm64')) || FALLBACK_RELEASE.assets[1];
        }
        return assets.find(a => a.name.toLowerCase().includes('linux')) || FALLBACK_RELEASE.assets[0];
    };

    const currentAsset = getAssetForOs(selectedOs);
    const checksum = CHECKSUMS[selectedOs];
    const binCmd = selectedOs === 'windows' ? '.\\sankram.exe' : './sankram';

    return (
        <AnimatePresence>
            <div className="p-modal-backdrop" onClick={onClose}>
                <motion.div 
                    className="p-modal-surface u-flex u-flex-col" 
                    style={{ maxWidth: 520, maxHeight: '86vh' }}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                >
                    <div className="u-p-4 u-scroll-y u-flex-1">
                        
                        {/* Header */}
                        <div className="u-flex u-items-center u-justify-between u-gap-3 u-border-b" style={{ paddingBottom: 12 }}>
                            <div className="u-flex u-items-center u-gap-3">
                                <Server size={20} className="t-brand" />
                                <div>
                                    <h3 className="u-flex u-items-center u-gap-2 u-text-base u-semibold t-text" style={{ margin: 0 }}>
                                        Sankram Proxy
                                        <span className="p-pill p-pill-sm c-brand">{release?.tag_name || 'v1.2.0'}</span>
                                    </h3>
                                    <span className="u-inline-flex u-items-center u-gap-1 u-text-xs u-muted" style={{ marginTop: 2 }}>
                                        <Zap size={11} className="t-brand" /> Powered by Sankram C Engine
                                    </span>
                                </div>
                            </div>
                            <button className="p-btn p-btn-sm p-btn-danger" onClick={onClose} title="Close Panel (ESC)">
                                <X size={15} />
                                <span>ESC</span>
                            </button>
                        </div>

                        <div className="u-flex u-flex-col u-gap-3" style={{ paddingTop: 14 }}>
                            {/* Live Status Bar */}
                            <div className={`p-alert u-justify-between ${isProxyRunning ? 'c-ok' : 'c-err'}`}>
                                <div className="u-flex u-items-center u-gap-2">
                                    <span className="p-pulse-dot" style={isProxyRunning ? undefined : { background: 'var(--status-err)', boxShadow: 'none' }} />
                                    <span>
                                        {isProxyRunning 
                                            ? `Daemon Online on 127.0.0.1:${proxyPort || 17777} (${lastPingMs ? `${lastPingMs}ms` : '<1ms'} ping)` 
                                            : `Daemon Offline — Expected on 127.0.0.1:${proxyPort || 17777}`}
                                    </span>
                                </div>
                                <button 
                                    className="p-btn p-btn-sm" 
                                    onClick={handleProbe}
                                    disabled={isProbing}
                                    title="Check heartbeat probe"
                                >
                                    <RefreshCw size={12} className={isProbing ? 'p-spin' : ''} />
                                    <span>Ping</span>
                                </button>
                            </div>

                            <p className="u-muted u-text-sm" style={{ lineHeight: 1.5, margin: 0 }}>
                                Ultra-fast C reverse proxy & edge gateway (86k+ req/s, epoll/kqueue). Bypasses browser CORS constraints and unlocks native OS socket pooling.
                            </p>

                            {/* OS Selection Tabs */}
                            <div className="p-panel u-grid u-grid-3 u-gap-1" style={{ padding: 4 }}>
                                <button 
                                    className={`p-btn p-btn-sm u-justify-center ${selectedOs === 'linux' ? 'p-btn-primary' : 'p-btn-ghost'}`}
                                    onClick={() => setSelectedOs('linux')}
                                >
                                    Linux (x86_64)
                                </button>
                                <button 
                                    className={`p-btn p-btn-sm u-justify-center ${selectedOs === 'macos' ? 'p-btn-primary' : 'p-btn-ghost'}`}
                                    onClick={() => setSelectedOs('macos')}
                                >
                                    macOS (arm64)
                                </button>
                                <button 
                                    className={`p-btn p-btn-sm u-justify-center ${selectedOs === 'windows' ? 'p-btn-primary' : 'p-btn-ghost'}`}
                                    onClick={() => setSelectedOs('windows')}
                                >
                                    Windows (x86_64)
                                </button>
                            </div>

                            {/* View Mode Tabs */}
                            <div className="u-flex u-gap-1 u-border-b">
                                <button 
                                    className={`p-tab ${activeTab === 'quickstart' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('quickstart')}
                                >
                                    Download & Run
                                </button>
                                <button 
                                    className={`p-tab ${activeTab === 'commands' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('commands')}
                                >
                                    CLI Commands Matrix
                                </button>
                                <button 
                                    className={`p-tab ${activeTab === 'source' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('source')}
                                >
                                    Build from Source
                                </button>
                            </div>

                            {activeTab === 'quickstart' && (
                                <div className="u-flex u-flex-col u-gap-3">
                                    <div className="p-panel u-flex u-items-center u-justify-between u-gap-3 u-p-3">
                                        <div className="u-flex u-flex-col u-gap-1 u-min-w-0">
                                            <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                                                <code className="u-mono u-text-xs t-text">{currentAsset.name}</code>
                                                {currentAsset.size_formatted && (
                                                    <span className="p-pill p-pill-sm">{currentAsset.size_formatted}</span>
                                                )}
                                            </div>
                                            {checksum && (
                                                <div className="u-flex u-items-center u-gap-1 u-text-xs u-muted u-mono">
                                                    <ShieldCheck size={12} className="t-green" />
                                                    <span title={checksum}>
                                                        sha256: {checksum.slice(0, 14)}...{checksum.slice(-8)}
                                                    </span>
                                                    <button 
                                                        className="p-btn p-btn-sm p-btn-ghost"
                                                        style={{ padding: '2px 4px' }}
                                                        onClick={() => handleCopy(checksum, 'checksum')}
                                                        title="Copy SHA256 Checksum"
                                                    >
                                                        {copiedIndex === 'checksum' ? <Check size={12} className="t-green" /> : <Copy size={12} />}
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <a 
                                            href={currentAsset.browser_download_url} 
                                            className="p-btn p-btn-sm p-btn-primary u-shrink-0" 
                                            style={{ textDecoration: 'none' }}
                                            download
                                        >
                                            <Download size={14} />
                                            <span>Download</span>
                                        </a>
                                    </div>

                                    {/* OS Instructions */}
                                    <div className="u-flex u-flex-col u-gap-2">
                                        <span className="p-label">Terminal Setup:</span>
                                        
                                        {selectedOs === 'linux' && (
                                            <div className="sankram-code-block p-panel">
                                                <button 
                                                    className="copy-code-btn p-btn p-btn-sm"
                                                    onClick={() => handleCopy(`tar -xzf ${currentAsset.name}\nchmod +x sankram\n./sankram -p 17777`, 'linux-cmd')}
                                                    title="Copy commands"
                                                >
                                                    {copiedIndex === 'linux-cmd' ? <Check size={13} className="t-green" /> : <Copy size={13} />}
                                                </button>
                                                <code className="code-comment"># 1. Extract tarball</code>
                                                <code>tar -xzf {currentAsset.name}</code>
                                                <code className="code-comment"># 2. Grant execute permission</code>
                                                <code>chmod +x sankram</code>
                                                <code className="code-comment"># 3. Launch proxy on port 17777</code>
                                                <code>./sankram -p 17777</code>
                                            </div>
                                        )}

                                        {selectedOs === 'macos' && (
                                            <div className="sankram-code-block p-panel">
                                                <button 
                                                    className="copy-code-btn p-btn p-btn-sm"
                                                    onClick={() => handleCopy(`tar -xzf ${currentAsset.name}\nchmod +x sankram\n./sankram -p 17777`, 'mac-cmd')}
                                                    title="Copy commands"
                                                >
                                                    {copiedIndex === 'mac-cmd' ? <Check size={13} className="t-green" /> : <Copy size={13} />}
                                                </button>
                                                <code className="code-comment"># 1. Extract tarball</code>
                                                <code>tar -xzf {currentAsset.name}</code>
                                                <code className="code-comment"># 2. Grant execute permission</code>
                                                <code>chmod +x sankram</code>
                                                <code className="code-comment"># 3. Launch proxy (kqueue engine)</code>
                                                <code>./sankram -p 17777</code>
                                            </div>
                                        )}

                                        {selectedOs === 'windows' && (
                                            <div className="sankram-code-block p-panel">
                                                <button 
                                                    className="copy-code-btn p-btn p-btn-sm"
                                                    onClick={() => handleCopy(`Expand-Archive ${currentAsset.name} -DestinationPath .\n.\\sankram.exe -p 17777`, 'win-cmd')}
                                                    title="Copy commands"
                                                >
                                                    {copiedIndex === 'win-cmd' ? <Check size={13} className="t-green" /> : <Copy size={13} />}
                                                </button>
                                                <code className="code-comment"># 1. Extract ZIP in PowerShell or Explorer</code>
                                                <code>Expand-Archive {currentAsset.name} -DestinationPath .\</code>
                                                <code className="code-comment"># 2. Run daemon (or double-click sankram.exe)</code>
                                                <code>.\sankram.exe -p 17777</code>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Tab Content: Commands */}
                            {activeTab === 'commands' && (
                                <div className="u-flex u-flex-col u-gap-2">
                                    <div className="p-panel u-p-3 u-flex u-flex-col u-gap-1">
                                        <div className="u-text-xs u-semibold t-text">Standard Proxy Mode (Default)</div>
                                        <div className="p-card u-flex u-items-center u-justify-between u-px-2 u-py-1">
                                            <code className="u-mono u-text-xs t-brand">{binCmd} -p 17777 -t 8</code>
                                            <button className="p-btn p-btn-sm p-btn-ghost" style={{ padding: '2px 4px' }} onClick={() => handleCopy(`${binCmd} -p 17777 -t 8`, 'cmd-1')}>
                                                {copiedIndex === 'cmd-1' ? <Check size={12} className="t-green" /> : <Copy size={12} />}
                                            </button>
                                        </div>
                                        <small className="u-muted u-text-xs">Runs proxy on port 17777 using 8 worker reactors</small>
                                    </div>

                                    <div className="p-panel u-p-3 u-flex u-flex-col u-gap-1">
                                        <div className="u-text-xs u-semibold t-text">Verbose / Debug Inspection</div>
                                        <div className="p-card u-flex u-items-center u-justify-between u-px-2 u-py-1">
                                            <code className="u-mono u-text-xs t-brand">{binCmd} -p 17777 -v</code>
                                            <button className="p-btn p-btn-sm p-btn-ghost" style={{ padding: '2px 4px' }} onClick={() => handleCopy(`${binCmd} -p 17777 -v`, 'cmd-2')}>
                                                {copiedIndex === 'cmd-2' ? <Check size={12} className="t-green" /> : <Copy size={12} />}
                                            </button>
                                        </div>
                                        <small className="u-muted u-text-xs">Logs every HTTP header and TCP stream connection</small>
                                    </div>

                                    <div className="p-panel u-p-3 u-flex u-flex-col u-gap-1">
                                        <div className="u-text-xs u-semibold t-text">Stream Formatted Runtime Logs</div>
                                        <div className="p-card u-flex u-items-center u-justify-between u-px-2 u-py-1">
                                            <code className="u-mono u-text-xs t-brand">{binCmd} -m logs</code>
                                            <button className="p-btn p-btn-sm p-btn-ghost" style={{ padding: '2px 4px' }} onClick={() => handleCopy(`${binCmd} -m logs`, 'cmd-3')}>
                                                {copiedIndex === 'cmd-3' ? <Check size={12} className="t-green" /> : <Copy size={12} />}
                                            </button>
                                        </div>
                                        <small className="u-muted u-text-xs">Displays live color-coded carousel access logs</small>
                                    </div>

                                    <div className="p-panel u-p-3 u-flex u-flex-col u-gap-1">
                                        <div className="u-text-xs u-semibold t-text">Native C Multi-Threaded Stress Test</div>
                                        <div className="p-card u-flex u-items-center u-justify-between u-px-2 u-py-1">
                                            <code className="u-mono u-text-xs t-brand">{binCmd} -m stress -u &lt;url&gt; -c 100 -n 10000</code>
                                            <button className="p-btn p-btn-sm p-btn-ghost" style={{ padding: '2px 4px' }} onClick={() => handleCopy(`${binCmd} -m stress -u http://127.0.0.1:17777/?url=https://httpbin.org/get -c 100 -n 10000`, 'cmd-4')}>
                                                {copiedIndex === 'cmd-4' ? <Check size={12} className="t-green" /> : <Copy size={12} />}
                                            </button>
                                        </div>
                                        <small className="u-muted u-text-xs">10,000 requests across 100 concurrent epoll/kqueue/WSAPoll workers</small>
                                    </div>
                                </div>
                            )}

                            {/* Tab Content: Source */}
                            {activeTab === 'source' && (
                                <div className="u-flex u-flex-col u-gap-3">
                                    <div className="p-alert c-brand">
                                        <Cpu size={15} className="u-shrink-0" />
                                        <span>
                                            Zero external HTTP dependencies! Pure C with native epoll/kqueue. Compiles natively in ~2 seconds.
                                        </span>
                                    </div>
                                    <div className="sankram-code-block p-panel">
                                        <button 
                                            className="copy-code-btn p-btn p-btn-sm"
                                            onClick={() => handleCopy('git clone https://github.com/MATRUNI/sankram.git\ncd sankram\nmake -j4\n./build/sankram -p 17777', 'source-cmd')}
                                            title="Copy source build commands"
                                        >
                                            {copiedIndex === 'source-cmd' ? <Check size={13} className="t-green" /> : <Copy size={13} />}
                                        </button>
                                        <code className="code-comment"># 1. Clone official repository</code>
                                        <code>git clone https://github.com/MATRUNI/sankram.git</code>
                                        <code>cd sankram</code>
                                        <code className="code-comment"># 2. Build standard (-O3) & compact (-Os) binaries</code>
                                        <code>make -j4</code>
                                        <code className="code-comment"># 3. Run compiled proxy</code>
                                        <code>./build/sankram -p 17777</code>
                                    </div>
                                </div>
                            )}

                            {/* Modal Footer with Powered By Sankram */}
                            <div className="u-flex u-justify-between u-items-center u-border-t u-mt-2" style={{ paddingTop: 12 }}>
                                <a 
                                    href="https://github.com/MATRUNI/sankram" 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="sankram-repo-link u-inline-flex u-items-center u-gap-1 u-text-xs u-muted"
                                >
                                    <ExternalLink size={12} />
                                    <span>MATRUNI/sankram</span>
                                </a>
                                <div className="u-inline-flex u-items-center u-gap-1 u-text-xs u-muted">
                                    <Zap size={11} className="t-brand" />
                                    <span>Powered by Sankram</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
