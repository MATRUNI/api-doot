import { useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../style/NavBar.css';
import { useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToogle';
import { UserContext } from '../context/UserContext';
import { Search, X, Database, Book, Terminal, History, User, MessageSquareCodeIcon, Minus, Square, Copy, Pin } from 'lucide-react';
import SteedIcon from './SteedIcon';
import { SocketContext } from '../context/SocketContext';
import { docsRegistry } from '../docs/index.js';
import { appear } from '../animations/Motion';
import { useTerminal } from '../context/TerminalContext';

function NavBar() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const activeBtn = (path) => location.pathname === path;
    const { user } = useContext(UserContext);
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
        }).catch(() => {});
        return () => { cancelled = true; };
    }, []);

    const vyomWin = vyomRawWin && !isMobileOS ? vyomRawWin : null;
    const [isMaximized, setIsMaximized] = useState(false);
    const [isPinned, setIsPinned] = useState(false);

    useEffect(() => {
        if (!vyomWin?.isMaximized) return;
        vyomWin.isMaximized().then((max) => setIsMaximized(Boolean(max))).catch(() => {});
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
        } catch {}
    };

    const handleTogglePin = async () => {
        if (!vyomWin?.setAlwaysOnTop) return;
        const next = !isPinned;
        try {
            await vyomWin.setAlwaysOnTop(next);
            setIsPinned(next);
        } catch {}
    };

    const handleNavMouseDown = (e) => {
        if (!vyomWin || e.button !== 0) return;
        if (isInteractiveTarget(e.target)) return;
        vyomWin.startDrag?.().catch(() => {});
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

    const searchResults = searchQuery.trim() === '' ? [] : docsRegistry.filter(doc => 
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        doc.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleResultClick = (id) => {
        navigate(`/docs?doc=${id}`);
        setIsSearchOpen(false);
        setSearchQuery('');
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
                <button className={`btn ${activeBtn('/endpoints') ? 'active' : ""}`} onClick={() => navigate('/endpoints')}><Terminal size={14}/>Endpoints</button>
                <button className={`btn ${activeBtn('/docs') ? 'active' : ""}`} onClick={() => navigate('/docs')} ><Book size={14}/> Docs</button>
                <button className={`btn ${activeBtn('/console') ? 'active' : ""}`} onClick={() => navigate('/console')} ><History size={14}/> Console</button>
                {user&&(<button className={`btn ${activeBtn('/chat') ? 'active' : ""}`} onClick={() => navigate('/chat')}><MessageSquareCodeIcon size={14}/>Chat</button>)}
                <button className={`btn fetch-trigger ${activeBtn('/fetch') ? 'active' : ''}`} onClick={() => { navigate('/fetch'); }}><Database size={14}/> Fetch Data</button>
            </div>

            <div className="nav-group">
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
                <ThemeToggle location='nav'/>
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
        
        <AnimatePresence>
        {isSearchOpen && (
            <div className="p-modal-backdrop" onClick={() => setIsSearchOpen(false)}>
                <motion.div 
                    className="p-modal-surface u-flex u-flex-col" 
                    style={{ maxWidth: 500, maxHeight: '85vh' }}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                >
                    <div className="p-toolbar">
                        <div className="u-flex u-items-center u-gap-2 u-flex-1 u-min-w-0">
                            <Search size={18} className="t-brand u-shrink-0" />
                            <input 
                                type="text" 
                                placeholder="Search documentation..." 
                                autoFocus
                                className="search-modal-input"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button type="button" className="p-btn p-btn-sm p-btn-danger" onClick={() => setIsSearchOpen(false)} title="Close Panel (ESC)">
                            <X size={15} />
                            <span>ESC</span>
                        </button>
                    </div>
                    
                    {searchQuery && (
                        <div className="u-flex u-flex-col u-gap-2 u-scroll-y u-p-4" style={{ maxHeight: 320 }}>
                            {searchResults.length > 0 ? (
                                searchResults.map(doc => (
                                    <div key={doc.id} className="p-card p-card-hover u-p-3 u-flex u-flex-col u-gap-1 u-pointer" onClick={() => handleResultClick(doc.id)}>
                                        <span className="u-text-sm u-semibold t-text">{doc.title}</span>
                                        <span className="u-text-xs u-muted">{doc.description}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="p-empty u-flex u-flex-col u-items-center u-gap-2">
                                    <Terminal size={24} style={{ opacity: 0.5 }} />
                                    <p style={{ margin: 0 }}>No results found for "{searchQuery}"</p>
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>
            </div>
        )}
        </AnimatePresence>
        </>
    );
}

export default NavBar;