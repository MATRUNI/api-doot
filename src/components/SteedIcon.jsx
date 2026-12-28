import { useState } from 'react';
import appIcon from '../assets/apidoot-icon.png';
import '../style/SteedLoader.css';

export default function SteedIcon({ className = '', style, alt = 'APIDoot' }) {
  const [running, setRunning] = useState(false);

  const triggerRun = () => {
    setRunning(false);
    requestAnimationFrame(() => setRunning(true));
  };

  return (
    <span className="steed-icon-trigger" onClick={triggerRun}>
      {running && (
        <>
          <span className="steed-portal-ring steed-icon-ring" aria-hidden="true" />
          <span className="steed-loader-streaks steed-icon-streaks" aria-hidden="true">
            <span className="steed-loader-streak s1" />
            <span className="steed-loader-streak s2" />
            <span className="steed-loader-streak s3" />
          </span>
        </>
      )}
      <img
        src={appIcon}
        alt={alt}
        className={`${running ? 'steed-icon-gallop' : ''} ${className}`.trim()}
        style={style}
        onAnimationEnd={() => setRunning(false)}
      />
    </span>
  );
}
