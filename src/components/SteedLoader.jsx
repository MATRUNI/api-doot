import { motion } from 'framer-motion';
import appIcon from '../assets/apidoot-icon.png';
import '../style/SteedLoader.css';

function SteedLoader({ statusText = 'LOADING', variant = 'inline' }) {
  return (
    <div
      className={`u-flex u-items-center u-justify-center u-w-full u-select-none ${
        variant === 'fullscreen' ? 'steed-loader-fullscreen t-bg' : 'steed-loader-inline u-h-full'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="u-flex u-flex-col u-items-center u-center u-gap-2">
        <div className="steed-stage">
          <div className="steed-portal-ring" aria-hidden="true" />
          <div className="steed-loader-streaks" aria-hidden="true">
            <span className="steed-loader-streak s1" />
            <span className="steed-loader-streak s2" />
            <span className="steed-loader-streak s3" />
          </div>
          <motion.img
            src={appIcon}
            alt="APIDoot"
            className="steed-loader-mascot"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
          />
        </div>

        <div className="steed-loader-brand t-text">
          API<span className="t-brand">Doot</span>
        </div>

        <div className="u-inline-flex u-items-center u-gap-2 u-mono u-text-xs u-muted" style={{ letterSpacing: '0.08em' }}>
          <span className="t-brand u-bold">&gt;</span>
          <span>{statusText}</span>
          <span className="steed-loader-dots" aria-hidden="true">
            ...
          </span>
        </div>
      </div>
    </div>
  );
}

export default SteedLoader;
