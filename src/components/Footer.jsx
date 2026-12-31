import { useContext, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, Globe, Languages, Zap } from 'lucide-react';
import SteedIcon from './SteedIcon';
import { 
  TbBrandChrome, 
  TbBrandFirefox, 
  TbBrandSafari, 
  TbBrandEdge, 
  TbBrandOpera, 
  TbBrandVivaldi,
  TbBrowser,
  TbBrandWindows, 
  TbBrandApple, 
  TbBrandAndroid, 
  TbBrandUbuntu, 
  TbPrompt,
  TbDeviceDesktop,
  TbBrandGithub
} from 'react-icons/tb';
import '../style/Footer.css';
import { SocketContext } from '../context/SocketContext';
import { ProxyContext } from '../context/ProxyContext';
import { fadeFooter, fadeFromLeft, fadeFromRight } from '../animations/Motion';
import { motion } from 'framer-motion';

const getBrowserIcon = (browser) => {
  switch (browser) {
    case 'CHROME':
      return <TbBrandChrome size={14} title="Google Chrome" />;
    case 'FIREFOX':
      return <TbBrandFirefox size={14} title="Mozilla Firefox" />;
    case 'SAFARI':
      return <TbBrandSafari size={14} title="Apple Safari" />;
    case 'EDGE':
      return <TbBrandEdge size={14} title="Microsoft Edge" />;
    case 'OPERA':
      return <TbBrandOpera size={14} title="Opera" />;
    case 'VIVALDI':
      return <TbBrandVivaldi size={14} title="Vivaldi" />;
    default:
      return <TbBrowser size={14} title="Web Browser" />;
  }
};

const getOsIcon = (os) => {
  switch (os) {
    case 'WINDOWS':
      return <TbBrandWindows size={14} title="Microsoft Windows" />;
    case 'MACOS':
    case 'IOS':
      return <TbBrandApple size={14} title="Apple macOS / iOS" />;
    case 'ANDROID':
      return <TbBrandAndroid size={14} title="Android" />;
    case 'UBUNTU':
      return <TbBrandUbuntu size={14} title="Ubuntu Linux" />;
    case 'LINUX':
      return <TbPrompt size={14} title="Linux Terminal" />;
    default:
      return <TbDeviceDesktop size={14} title="Workstation OS" />;
  }
};

export default function SystemFooter() {
  const location = useLocation();
  const navigate = useNavigate();

  const { isConnected, latency } = useContext(SocketContext);
  const { isProxyRunning, setIsProxyModalOpen } = useContext(ProxyContext);

  // State to hold dynamic environment details
  const [envInfo, setEnvInfo] = useState({
    browser: 'CHROME',
    os: 'LINUX',
    timezone: 'ASIA/KOLKATA',
    language: 'EN-IN'
  });

  useEffect(() => {
    try {
      const ua = navigator.userAgent;
      let browser = 'UNKNOWN';
      if (/SamsungBrowser/i.test(ua)) {
        browser = 'SAMSUNG';
      }
      else if (/Edg/i.test(ua)) {
        browser = 'EDGE';
      }
      else if (/OPR|Opera/i.test(ua)) {
        browser = 'OPERA';
      }
      else if (/Firefox/i.test(ua)) {
        browser = 'FIREFOX';
      }
      else if (/Chrome|CriOS/i.test(ua)) {
        browser = 'CHROME';
      }
      else if (/Safari/i.test(ua)) {
        browser = 'SAFARI';
      }

      // Check for Brave
      if (navigator.brave && typeof navigator.brave.isBrave === 'function') {
        navigator.brave.isBrave().then(isBrave => {
          if (isBrave) {
            setEnvInfo(prev => ({ ...prev, browser: 'BRAVE' }));
          }
        }).catch(() => {});
      }

      let os = 'UNKNOWN OS';

      const platform = navigator.platform || navigator.userAgentData?.platform || '';

      if (/android/i.test(ua)) {
        os = 'ANDROID';
      }
      else if (/iphone|ipad|ipod/i.test(ua)) {
        os = 'IOS';
      }
      else if (/win/i.test(platform) || /win/i.test(ua)) {
        os = 'WINDOWS';
      }
      else if (/mac/i.test(platform) || /mac/i.test(ua)) {
        os = 'MACOS';
      }
      else if (/ubuntu/i.test(ua)) {
        os = 'UBUNTU';
      }
      else if (/linux/i.test(platform) || /linux/i.test(ua)) {
        os = 'LINUX';
      }

      if (typeof window !== 'undefined' && typeof window.vyom?.os?.info === 'function') {
        window.vyom.os.info().then((info) => {
          if (info?.platform) {
            setEnvInfo(prev => ({ ...prev, os: info.platform.toUpperCase() }));
          }
        }).catch(() => {});
      }

      let timezone = 'UTC';
      try {
        timezone = Intl.DateTimeFormat().resolvedOptions().timeZone?.toUpperCase() || 'UTC';
      } catch {

      }

      const language = (navigator.language || 'en-US').toUpperCase();

      setEnvInfo({ browser, os, timezone, language });
    } catch {
    }
  }, []);

  if (location.pathname === '/chat') {
    return null;
  }

  return (
    <motion.footer
     className="prism-footer-shell t-bg t-text u-sans u-w-full u-relative u-overflow-hidden u-flex u-items-center u-justify-between u-flex-wrap u-gap-4 u-select-none u-border-t" 
     aria-label="Application Geometric Prism Footer"
     initial="hidden"
     whileInView="visible"
     viewport={{once:true,amount:0.2}}
     {...fadeFooter}
     >
      <div className="prism-top-scanline-container" aria-hidden="true">
        <div className="prism-top-scanline-beam"></div>
      </div>

      <motion.div className="u-flex u-items-center u-gap-3 u-flex-wrap" {...fadeFromLeft}>
        <button 
          type="button" 
          className="p-btn p-btn-ghost t-brand u-bold" 
          style={{ padding: 0, fontSize: '0.92rem' }}
          onClick={() => navigate('/')} 
          title="Return to Hub"
        >
          <SteedIcon style={{ width: 16, height: 16, objectFit: 'contain' }} />
          APIDoot
        </button>

        <div className="prism-divider" aria-hidden="true" />

        <div className={`p-pill p-pill-sm ${isConnected ? 'c-ok' : 'c-err'}`} role="status" aria-label="System latency">
          <span
            className="p-pulse-dot"
            style={!isConnected ? { background: 'var(--status-err)', boxShadow: '0 0 8px var(--status-err)' } : undefined}
            aria-hidden="true"
          />
          {isConnected ? (
            <span>
              ONLINE <span style={{ opacity: 0.75, fontWeight: 400 }}>[{latency === null ? "SYNCING" : `${latency}ms`}]</span>
            </span>
          ) : (
            <span>OFFLINE</span>
          )}
        </div>
      </motion.div>

      <motion.div className="u-flex u-items-center u-justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="p-badge u-mono u-text-xs u-gap-2 u-flex-wrap" style={{ padding: '5px 14px', borderRadius: 10 }}>
          <span className="u-inline-flex u-items-center u-gap-1">
            {getBrowserIcon(envInfo.browser)}
            <span>{envInfo.browser}</span>
          </span>
          <span className="t-brand u-bold" style={{ opacity: 0.6 }}>·</span>
          <span className="u-inline-flex u-items-center u-gap-1">
            {getOsIcon(envInfo.os)}
            <span>{envInfo.os}</span>
          </span>
          <span className="t-brand u-bold" style={{ opacity: 0.6 }}>·</span>
          <span className="u-inline-flex u-items-center u-gap-1">
            <Globe size={13} />
            <span>{envInfo.timezone}</span>
          </span>
          <span className="t-brand u-bold" style={{ opacity: 0.6 }}>·</span>
          <span className="u-inline-flex u-items-center u-gap-1">
            <Languages size={13} />
            <span>{envInfo.language}</span>
          </span>
        </div>
      </motion.div>

      <motion.div className="prism-right-section u-flex u-items-center u-gap-4 u-flex-wrap" {...fadeFromRight}>
        <div className="u-mono u-text-xs u-muted u-flex u-items-center u-gap-3">
          <span>VERSION: <b className="t-text u-semibold">{import.meta.env.VITE_VERSION}</b></span>
          <div className="prism-divider" aria-hidden="true" />
          <span>© {new Date().getFullYear()}</span>
        </div>

        <button
          type="button"
          onClick={() => setIsProxyModalOpen(true)}
          className="prism-matruni-btn prism-sankram-btn"
          title={isProxyRunning ? "Sankram C Proxy: Active — Click to inspect" : "Sankram C Proxy: Offline — Click to setup"}
        >
          <span className="prism-btn-bg" aria-hidden="true" />
          <span className="prism-content-span">
            <Zap size={15} className="prism-sankram-icon" />
            <span>Powered by <strong>Sankram</strong></span>
            <span
              className="p-pulse-dot"
              style={isProxyRunning ? undefined : { background: 'var(--status-err)', boxShadow: 'none' }}
            />
          </span>
        </button>

        <a 
          href="https://github.com/MATRUNI" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="prism-matruni-btn"
          title="Inspect @MATRUNI GitHub Profile"
        >
          <span className="prism-btn-bg" aria-hidden="true" />
          <span className="prism-content-span">
            <TbBrandGithub size={16} />
            <span>Engineered by <strong>@MATRUNI</strong></span>
            <ExternalLink size={13} className="prism-external-icon" />
          </span>
        </a>
      </motion.div>
    </motion.footer>
  );
}