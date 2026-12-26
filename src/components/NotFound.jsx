import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Terminal, AlertTriangle } from 'lucide-react';
import appIcon from '../assets/apidoot-icon.png';
import { prismMotion } from '../animations/Motion';
import '../style/SteedLoader.css';
import '../style/NotFound.css';

function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <motion.section
      className="not-found-shell"
      initial="hidden"
      animate="visible"
      {...prismMotion}
    >
      <div className="not-found-card">
        <div className="not-found-top-bar">
          <span className="not-found-badge">
            <span className="not-found-badge-dot" aria-hidden="true" />
            <AlertTriangle size={13} />
            HTTP_404 // ROUTE_NOT_FOUND
          </span>
          <span className="not-found-signal">VOID_SCANNER</span>
        </div>

        <div className="steed-stage not-found-mascot-stage" onClick={() => navigate('/')}>
          <div className="steed-portal-ring" aria-hidden="true" />
          <div className="steed-loader-streaks" aria-hidden="true">
            <span className="steed-loader-streak s1" />
            <span className="steed-loader-streak s2" />
            <span className="steed-loader-streak s3" />
          </div>
          <motion.img
            src={appIcon}
            alt="APIDoot Steed"
            className="steed-loader-mascot"
            whileHover={{ scale: 1.08, x: 5 }}
            whileTap={{ scale: 0.96, x: 14 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          />
        </div>

        <div className="not-found-code">
          4<span className="not-found-zero">0</span>4
        </div>

        <h1 className="not-found-title">DISPATCH_LOST_IN_THE_VOID</h1>
        <p className="not-found-subtitle">
          No endpoint or workspace view is registered for{' '}
          <code className="not-found-path">
            {location.pathname}
            {location.search}
          </code>
        </p>

        <div className="not-found-actions">
          <button
            type="button"
            className="not-found-btn primary"
            onClick={() => navigate('/')}
          >
            <Home size={15} />
            Return Home
          </button>
          <button
            type="button"
            className="not-found-btn secondary"
            onClick={() => navigate('/endpoints')}
          >
            <Terminal size={15} />
            Open Workbench
          </button>
          <button
            type="button"
            className="not-found-btn ghost"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={15} />
            Go Back
          </button>
        </div>
      </div>
    </motion.section>
  );
}

export default NotFound;
