import { useState, useContext } from 'react';
import { 
  ShieldCheck, 
  ShieldOff, 
  KeyRound, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Trash2, 
  Info,
  Sparkles
} from 'lucide-react';
import { RequestContext } from '../context/RequestContext';
import { CustomDropdown } from '../components/utility_Components/CustomDropdown';
import { encodeBasicAuth, encodeBearerAuth } from '../utils/requestUtils';
import '../style/AuthPanel.css';

const AUTH_TYPE_OPTIONS = [
  { value: 'none', label: 'No Auth', icon: <ShieldOff size={14} className="auth-type-icon none" /> },
  { value: 'bearer', label: 'Bearer Token', icon: <KeyRound size={14} className="auth-type-icon bearer" /> },
  { value: 'basic', label: 'Basic Auth', icon: <Lock size={14} className="auth-type-icon basic" /> }
];

export default function AuthPanel() {
  const { request, setRequest } = useContext(RequestContext);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);

  const auth = request?.auth || {
    type: 'none',
    token: '',
    username: '',
    password: ''
  };

  const handleTypeChange = (e) => {
    const nextType = e.target.value;
    setRequest(prev => ({
      ...prev,
      auth: {
        ...(prev.auth || {}),
        type: nextType
      }
    }));
  };

  const handleFieldChange = (field, value) => {
    setRequest(prev => ({
      ...prev,
      auth: {
        ...(prev.auth || {}),
        [field]: value
      }
    }));
  };

  const handleClearAuth = () => {
    setRequest(prev => ({
      ...prev,
      auth: {
        type: 'none',
        token: '',
        username: '',
        password: ''
      }
    }));
  };

  // Compute live authorization header
  let generatedHeaderValue = '';
  if (auth.type === 'bearer' && auth.token?.trim()) {
    generatedHeaderValue = encodeBearerAuth(auth.token);
  } else if (auth.type === 'basic' && (auth.username || auth.password)) {
    generatedHeaderValue = encodeBasicAuth(auth);
  }

  const handleCopyHeader = async () => {
    if (!generatedHeaderValue) return;
    try {
      await navigator.clipboard.writeText(`Authorization: ${generatedHeaderValue}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy header: ", err);
    }
  };

  return (
    <div className="auth-panel-container p-card u-flex u-flex-col u-gap-4">
      {/* Panel Top Header Bar */}
      <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-2 u-border-b" style={{ paddingBottom: 12 }}>
        <div className="u-flex u-items-center u-gap-3">
          <label className="p-label">Type:</label>
          <CustomDropdown
            className="auth-dropdown"
            value={auth.type}
            options={AUTH_TYPE_OPTIONS}
            onChange={handleTypeChange}
            title="Select Authentication Type"
          />
        </div>

        {auth.type !== 'none' && (
          <button 
            type="button" 
            className="p-btn p-btn-sm p-btn-danger" 
            onClick={handleClearAuth}
            title="Reset authentication"
          >
            <Trash2 size={13} />
            <span>Reset Auth</span>
          </button>
        )}
      </div>

      {/* Main Configuration Form Area */}
      <div className="u-flex u-flex-col u-gap-4 u-flex-1">
        {auth.type === 'none' && (
          <div className="p-empty p-panel u-flex u-flex-col u-items-center u-justify-center u-gap-2" style={{ borderStyle: 'dashed', padding: '40px 20px' }}>
            <ShieldOff size={32} className="u-muted u-mb-1" />
            <h4 className="u-text-base u-semibold t-text" style={{ margin: 0 }}>No Authentication Selected</h4>
            <p className="u-text-xs u-muted" style={{ margin: 0, maxWidth: 340 }}>This request will be sent without any authorization headers.</p>
            <div className="u-flex u-gap-2 u-mt-3 u-flex-wrap u-justify-center">
              <button 
                type="button" 
                className="p-btn p-btn-sm"
                onClick={() => handleFieldChange('type', 'bearer')}
              >
                <KeyRound size={14} className="t-brand" /> Enable Bearer Token
              </button>
              <button 
                type="button" 
                className="p-btn p-btn-sm"
                onClick={() => handleFieldChange('type', 'basic')}
              >
                <Lock size={14} style={{ color: 'var(--status-info)' }} /> Enable Basic Auth
              </button>
            </div>
          </div>
        )}

        {auth.type === 'bearer' && (
          <div className="p-panel u-p-4 u-flex u-flex-col u-gap-3">
            <div className="u-flex u-items-center u-gap-2 u-text-sm u-semibold t-text">
              <KeyRound size={16} className="t-brand" />
              <span>Bearer Token Authentication</span>
            </div>
            <p className="u-text-xs u-muted" style={{ margin: 0, lineHeight: 1.4 }}>
              The token will be prefixed with <code className="p-code t-brand">Bearer </code> and sent in the <code className="p-code t-brand">Authorization</code> request header.
            </p>

            <div className="u-flex u-flex-col u-gap-1">
              <label className="p-label">Token</label>
              <div className="u-relative u-flex u-items-center u-w-full">
                <input
                  type={showSecret ? "text" : "password"}
                  className="p-input u-mono u-text-xs"
                  style={{ paddingRight: 36 }}
                  placeholder="Paste Bearer Token or JWT..."
                  value={auth.token || ''}
                  onChange={(e) => handleFieldChange('token', e.target.value)}
                  autoComplete="off"
                  spellCheck="false"
                />
                <button
                  type="button"
                  className="auth-eye-btn p-btn p-btn-sm p-btn-ghost"
                  onClick={() => setShowSecret(!showSecret)}
                  title={showSecret ? "Hide Token" : "Show Token"}
                >
                  {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {auth.type === 'basic' && (
          <div className="p-panel u-p-4 u-flex u-flex-col u-gap-3">
            <div className="u-flex u-items-center u-gap-2 u-text-sm u-semibold t-text">
              <Lock size={16} style={{ color: 'var(--status-info)' }} />
              <span>Basic Authentication</span>
            </div>
            <p className="u-text-xs u-muted" style={{ margin: 0, lineHeight: 1.4 }}>
              Credentials will be Base64-encoded and sent as <code className="p-code t-brand">Authorization: Basic &lt;credentials&gt;</code>.
            </p>

            <div className="u-grid u-grid-2 u-gap-3">
              <div className="u-flex u-flex-col u-gap-1">
                <label className="p-label u-flex u-items-center u-gap-1">
                  <User size={13} /> Username
                </label>
                <input
                  type="text"
                  className="p-input u-mono u-text-xs"
                  placeholder="Enter username..."
                  value={auth.username || ''}
                  onChange={(e) => handleFieldChange('username', e.target.value)}
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>

              <div className="u-flex u-flex-col u-gap-1">
                <label className="p-label u-flex u-items-center u-gap-1">
                  <Lock size={13} /> Password
                </label>
                <div className="u-relative u-flex u-items-center u-w-full">
                  <input
                    type={showSecret ? "text" : "password"}
                    className="p-input u-mono u-text-xs"
                    style={{ paddingRight: 36 }}
                    placeholder="Enter password..."
                    value={auth.password || ''}
                    onChange={(e) => handleFieldChange('password', e.target.value)}
                    autoComplete="off"
                    spellCheck="false"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn p-btn p-btn-sm p-btn-ghost"
                    onClick={() => setShowSecret(!showSecret)}
                    title={showSecret ? "Hide Password" : "Show Password"}
                  >
                    {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Header Preview Footer */}
        {auth.type !== 'none' && (
          <div className="p-panel u-p-4 u-flex u-flex-col u-gap-2" style={{ marginTop: 'auto' }}>
            <div className="u-flex u-items-center u-justify-between u-flex-wrap u-gap-2">
              <div className="u-flex u-items-center u-gap-2 u-text-xs u-semibold u-muted">
                <Sparkles size={14} style={{ color: 'var(--status-warn)' }} />
                <span>Computed Header Preview</span>
              </div>
              {generatedHeaderValue && (
                <button 
                  type="button" 
                  className="p-btn p-btn-sm" 
                  onClick={handleCopyHeader}
                  title="Copy computed Authorization header"
                >
                  {copied ? (
                    <><Check size={12} className="t-green" /> Copied</>
                  ) : (
                    <><Copy size={12} /> Copy Header</>
                  )}
                </button>
              )}
            </div>
            
            <div className="p-card u-p-3 u-scroll-x u-mono u-text-xs u-flex u-items-center" style={{ minHeight: 38 }}>
              {generatedHeaderValue ? (
                <code>
                  <span style={{ color: 'var(--status-info)' }} className="u-semibold">Authorization:</span>{' '}
                  <span className="t-brand u-break-all">{generatedHeaderValue}</span>
                </code>
              ) : (
                <span className="u-muted u-text-xs" style={{ fontStyle: 'italic' }}>
                  Enter {auth.type === 'bearer' ? 'token' : 'credentials'} above to generate the Authorization header preview.
                </span>
              )}
            </div>

            <div className="u-flex u-items-center u-gap-2 u-text-xs u-muted">
              <Info size={13} />
              <span>This header will be injected automatically during request dispatch and code generation.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
