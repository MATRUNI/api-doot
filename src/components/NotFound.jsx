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
      className="not-found-shell u-flex u-items-center u-justify-center"
      initial="hidden"
      animate="visible"
      {...prismMotion}
    >
      <div className="not-found-card p-card u-w-full u-center">
        <div className="not-found-top-bar u-flex u-flex-wrap u-items-center u-justify-between u-gap-2 u-mb-4">
          <span className="p-pill p-pill-sm c-err">
            <span className="not-found-badge-dot" aria-hidden="true" />
            <AlertTriangle size={12} />
            HTTP_404 // ROUTE_NOT_FOUND
          </span>
          <span className="u-mono u-text-xs u-muted" style={{ letterSpacing: '0.08em', opacity: 0.75 }}>VOID_SCANNER</span>
        </div>

        <div className="steed-stage u-pointer" style={{ margin: '0.25rem auto 0.5rem' }} onClick={() => navigate('/')}>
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

        <div className="not-found-code t-text">
          4<span className="t-brand">0</span>4
        </div>

        <h1 className="not-found-title u-mono t-text">DISPATCH_LOST_IN_THE_VOID</h1>
        <p className="u-text-sm u-muted" style={{ lineHeight: 1.6, margin: '0 0 1.75rem', wordBreak: 'break-word' }}>
          No endpoint or workspace view is registered for{' '}
          <code className="p-code t-brand">
            {location.pathname}
            {location.search}
          </code>
        </p>

        <div className="not-found-actions u-flex u-flex-wrap u-justify-center u-gap-2">
          <button
            type="button"
            className="p-btn p-btn-primary"
            onClick={() => navigate('/')}
          >
            <Home size={15} />
            Return Home
          </button>
          <button
            type="button"
            className="p-btn"
            onClick={() => navigate('/endpoints')}
          >
            <Terminal size={15} />
            Open Workbench
          </button>
          <button
            type="button"
            className="p-btn p-btn-ghost"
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
