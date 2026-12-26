import { motion } from 'framer-motion';
import appIcon from '../assets/apidoot-icon.png';
import '../style/SteedLoader.css';

function SteedLoader({ statusText = 'LOADING', variant = 'inline' }) {
  return (
    <div
      className={`steed-loader-shell ${
        variant === 'fullscreen' ? 'steed-loader-fullscreen' : 'steed-loader-inline'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="steed-loader-card">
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

        <div className="steed-loader-brand">
          API<span className="steed-loader-accent">Doot</span>
        </div>

        <div className="steed-loader-status">
          <span className="steed-loader-prompt">&gt;</span>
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
