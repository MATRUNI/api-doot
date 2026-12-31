import { useContext, useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import '../style/NavBar.css';
import { useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToogle';
import { UserContext } from '../context/UserContext';
import { LibraryContext } from '../context/LibraryContext';
import { ProxyContext } from '../context/ProxyContext';
import { Search, X, Database, Book, Terminal, History, User, MessageSquareCodeIcon, Minus, Square, Copy, Pin, Server } from 'lucide-react';
import SteedIcon from './SteedIcon';
import { SocketContext } from '../context/SocketContext';
import { docsRegistry } from '../docs/index.js';
import { appear } from '../animations/Motion';
import { useTerminal } from '../context/TerminalContext';
import SearchModal from './search/SearchModal';

function NavBar() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const activeBtn = (path) => location.pathname === path;
    const { user } = useContext(UserContext);
    const { APIList = [] } = useContext(LibraryContext) || {};
    const { isProxyRunning, setIsProxyModalOpen } = useContext(ProxyContext) || {};
    const { isTerminalOpen, toggleTerminal } = useTerminal();

    const isChatActive = location.pathname === '/chat';
    const { stopRing } = useContext(SocketContext);

    const vyomRawWin = typeof window !== 'undefined' ? window.vyom?.window : null;
    const [isMobileOS, setIsMobileOS] = useState(() => (
        typeof window !== 'undefined' && (
            window.vyom?.platform === 'android' ||
            window.vyom?.platform === 'ios' ||
            /Android|iPhone|iPad|iPod/i.test(window.navigator?.userAgent || '')
        )
    ));

    useEffect(() => {
        const osInfoFn = typeof window !== 'undefined' ? window.vyom?.os?.info : null;
        if (!osInfoFn) return;
        let cancelled = false;
        osInfoFn().then((info) => {
            if (!cancelled && info?.platform) {
                setIsMobileOS(info.platform === 'android' || info.platform === 'ios');
            }
        }).catch(() => { });
        return () => { cancelled = true; };
    }, []);

    const vyomWin = vyomRawWin && !isMobileOS ? vyomRawWin : null;
    const [isMaximized, setIsMaximized] = useState(false);
    const [isPinned, setIsPinned] = useState(false);

    useEffect(() => {
        if (!vyomWin?.isMaximized) return;
        vyomWin.isMaximized().then((max) => setIsMaximized(Boolean(max))).catch(() => { });
    }, [vyomWin]);

    const isInteractiveTarget = (target) =>
        Boolean(target.closest('button, input, a, .nav-group, .btn, .terminal-nav-trigger, .proxy-indicator, #profile, .search, .vyom-win-btn, #logo, [role="button"]'));

    const handleToggleMaximize = async () => {
        if (!vyomWin) return;
        try {
            await vyomWin.toggleMaximize?.();
            if (vyomWin.isMaximized) {
                const max = await vyomWin.isMaximized();
                setIsMaximized(Boolean(max));
            } else {
                setIsMaximized((prev) => !prev);
            }
        } catch { }
    };

    const handleTogglePin = async () => {
        if (!vyomWin?.setAlwaysOnTop) return;
        const next = !isPinned;
        try {
            await vyomWin.setAlwaysOnTop(next);
            setIsPinned(next);
        } catch { }
    };

    const handleNavMouseDown = (e) => {
        if (!vyomWin || e.button !== 0) return;
        if (isInteractiveTarget(e.target)) return;
        vyomWin.startDrag?.().catch(() => { });
    };

    const handleNavDoubleClick = (e) => {
        if (!vyomWin) return;
        if (isInteractiveTarget(e.target)) return;
        handleToggleMaximize();
    };

    useEffect(() => {
        if (!isChatActive) {
            stopRing();
        }
    }, [isChatActive, stopRing]);
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleProfileClick = () => {
        if (user) {
            navigate('/profile');
        } else {
            navigate('/auth');
        }
    };

    const searchItemsList = useMemo(() => {
        const docItems = docsRegistry.map((doc) => ({
            id: `doc:${doc.id}`,
            kind: 'doc',
            title: doc.title,
            subtitle: doc.description,
            searchText: doc.content,
            docId: doc.id
        }));

        const apiItems = (Array.isArray(APIList) ? APIList : []).map((api) => ({
            id: `api:${api._id || api.id || api.name}`,
            kind: 'api',
            title: api.name,
            subtitle: api.description,
            category: api.category,
            method: (api.method || 'GET').toUpperCase(),
            endpoint: api.endpoint,
            api
        }));

        return [...apiItems, ...docItems];
    }, [APIList]);

    const handleResultClick = (item) => {
        if (item.kind === 'api') {
            if (item.api?.hasConfig && item.api?._id) {
                navigate(`/fetch/api/${item.api._id}`);
            } else {
                navigate('/fetch');
            }
        } else {
            navigate(`/docs?doc=${item.docId}`);
        }
        setIsSearchOpen(false);
    };

    return (
        <>
            <motion.nav id="utility-nav"
                className={`${isChatActive ? 'chat-workspace-active' : ''} ${vyomWin ? 'vyom-frameless-nav' : ''}`.trim()}
                onMouseDown={handleNavMouseDown}
                onDoubleClick={handleNavDoubleClick}
                initial="hidden"
                animate="visible"
                {...appear}>
                <div className="nav-group" onClick={() => { navigate('/'); }}>
                    <span id="logo"><SteedIcon className="brand-logo-icon" /> APIDoot<sub>v{(import.meta.env.VITE_VERSION)}</sub></span>
                </div>

                <div className="nav-group main-links">
                    <button className={`btn ${activeBtn('/endpoints') ? 'active' : ""}`} onClick={() => navigate('/endpoints')}><Terminal size={14} />Endpoints</button>
                    <button className={`btn ${activeBtn('/docs') ? 'active' : ""}`} onClick={() => navigate('/docs')} ><Book size={14} /> Docs</button>
                    <button className={`btn ${activeBtn('/console') ? 'active' : ""}`} onClick={() => navigate('/console')} ><History size={14} /> Console</button>
                    {user && (<button className={`btn ${activeBtn('/chat') ? 'active' : ""}`} onClick={() => navigate('/chat')}><MessageSquareCodeIcon size={14} />Chat</button>)}
                    <button className={`btn fetch-trigger ${activeBtn('/fetch') ? 'active' : ''}`} onClick={() => { navigate('/fetch'); }}><Database size={14} /> Fetch Data</button>
                </div>

            <div className="nav-group">
                {!isMobileOS && setIsProxyModalOpen && (
                    <button
                        type="button"
                        className={`p-pill p-pill-sm u-mono u-pointer proxy-indicator ${isProxyRunning ? 'c-ok' : 'c-err'}`}
                        onClick={() => setIsProxyModalOpen(true)}
                        title={isProxyRunning ? 'Sankram Proxy: Active (:17777) — Click to inspect' : 'Sankram Proxy: Offline — Click to setup'}
                    >
                        <Server size={13} />
                        <span className="proxy-text">{isProxyRunning ? 'Active' : 'Offline'}</span>
                    </button>
                )}
                <div 
                    className={`terminal-nav-trigger ${isTerminalOpen ? 'active' : ''}`}
                    onClick={toggleTerminal}
                    title="Toggle Kernel Omni-Terminal (Ctrl + `)"
                >
                    <Terminal size={14} className="terminal-nav-icon" />
                    <span className="terminal-nav-text">CLI</span>
                    <span className="terminal-nav-badge">Ctrl+`</span>
                </div>
                <div className='search'>
                    <input type="text" placeholder='⌘ + K to Search' readOnly onClick={() => setIsSearchOpen(true)} />
                    <Search className="search-icon" size={18} onClick={() => setIsSearchOpen(true)} />
                </div>
                <div id='profile-panel'>
                    <div id='profile' className={!user ? 'is-guest' : ''} onClick={handleProfileClick}>
                        {user ? (
                            <>
                                <div className="avatar"><User /></div>
                                <span>{user.username}</span>
                            </>
                        ) : (
                            <span className="p-btn p-btn-sm p-btn-primary" style={{ padding: '4px 10px' }}>Login</span>
                        )}
                    </div>
                </div>
            </div>
            
                <div className="nav-right-actions">
                    <ThemeToggle location='nav' />
                    {vyomWin && (
                        <div className="nav-group vyom-window-controls" aria-label="Window controls">
                            <button
                                type="button"
                                className={`vyom-win-btn vyom-pin-btn ${isPinned ? 'active' : ''}`}
                                onClick={handleTogglePin}
                                title={isPinned ? 'Unpin window' : 'Always on top'}
                            >
                                <Pin size={13} />
                            </button>
                            <button
                                type="button"
                                className="vyom-win-btn"
                                onClick={() => vyomWin.minimize?.()}
                                title="Minimize"
                            >
                                <Minus size={14} />
                            </button>
                            <button
                                type="button"
                                className="vyom-win-btn"
                                onClick={handleToggleMaximize}
                                title={isMaximized ? 'Restore' : 'Maximize'}
                            >
                                {isMaximized ? <Copy size={12} /> : <Square size={12} />}
                            </button>
                            <button
                                type="button"
                                className="vyom-win-btn vyom-close-btn"
                                onClick={() => vyomWin.close?.()}
                                title="Close"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}
                </div>
                {vyomWin && <div className="vyom-drag-strip" aria-hidden="true" />}
            </motion.nav>

            <SearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                items={searchItemsList}
                fields={[
                    { name: 'title', weight: 3 },
                    { name: 'category', weight: 2 },
                    { name: 'endpoint', weight: 2 },
                    { name: 'subtitle', weight: 1.5 },
                    { name: 'searchText', weight: 1 }
                ]}
                placeholder="Search APIs, endpoints, or docs..."
                onSelect={handleResultClick}
                renderItem={(item) => (
                    <>
                        <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
                            {item.kind === 'api' ? (
                                <span className={`p-badge m-${item.method.toLowerCase()}`}>{item.method}</span>
                            ) : (
                                <span className="p-badge c-brand u-mono">DOCS</span>
                            )}
                            <span className="u-text-sm u-semibold t-text">{item.title}</span>
                            {item.category && <span className="p-badge u-mono" style={{ marginLeft: 'auto' }}>{item.category}</span>}
                        </div>
                        {item.endpoint && (
                            <span className="u-text-xs u-mono t-brand" style={{ wordBreak: 'break-all' }}>{item.endpoint}</span>
                        )}
                        {item.subtitle && <span className="u-text-xs u-muted">{item.subtitle}</span>}
                    </>
                )}
            />
        </>
    );
}

export default NavBar;