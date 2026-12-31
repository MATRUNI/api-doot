import React, { useState, useContext, useEffect } from 'react';
import '../style/auth.css';
import AuthCall, { LoginCall, me, googleExchange } from '../services/AuthCall';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { sendOTP, verifyOTP } from '../services/otp';
import AuthPipelineLoader from './AuthPipelineLoader';
import { FcGoogle } from 'react-icons/fc';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Custom Flow Validation Drivers
  const [isEmailValidFormat, setIsEmailValidFormat] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const { user, setUser } = useContext(UserContext);

  // Real-time listener checking for a clean structural regex pass
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(formData.email)) {
      setIsEmailValidFormat(true);
    } else {
      setIsEmailValidFormat(false);
    }
  }, [formData.email]);

  const oauthToken = searchParams.get('oauth_token');
  const oauthError = searchParams.get('error');

  useEffect(() => {
    if (oauthError) {
      setErrors({ system: 'GOOGLE_AUTH_FAILED' });
      setSearchParams({}, { replace: true });
      return;
    }

    if (!oauthToken) {
      return;
    }

    let cancelled = false;

    const completeGoogleLogin = async () => {
      setIsLoading(true);
      setErrors({});
      try {
        const data = await googleExchange(oauthToken);
        if (cancelled) return;
        setSearchParams({}, { replace: true });
        const payload = data?.data || data;
        if (payload?.needsOnboarding) {
          navigate('/onboarding', { replace: true });
          return;
        }
        if (payload?.user) {
          setUser(payload.user);
          navigate('/', { replace: true });
          return;
        }
        setErrors({ system: 'GOOGLE_AUTH_FAILED' });
      } catch (err) {
        if (!cancelled) {
          setSearchParams({}, { replace: true });
          setErrors({ system: err?.message || 'GOOGLE_AUTH_FAILED' });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    completeGoogleLogin();
    if (user && !oauthToken && !oauthError) {
    return <Navigate to="/" replace />;
  }

  return () => {
      cancelled = true;
    };
  }, [oauthToken, oauthError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    let tempErrors = {};

    if (!isLogin && !isEmailVerified) {
      tempErrors.email = "PROTOCOL_ERROR: EMAIL_VERIFICATION_REQUIRED";
    }
    if (formData.password.length < 6) {
      tempErrors.password = "SECURITY_BREACH: PASS_MIN_6_CHAR";
    }
    if (!isLogin && !formData.username) {
      tempErrors.username = "IDENTITY_ERROR: ID_MISSING";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleRequestOTP = async () => {
    setIsLoading(true);
    setErrors({});

    try {
      const response = await sendOTP({
        email: formData.email,
        username: formData.username,
      });
      const paylaod = await response.json();
      switch (response.status) {
        case 200:
          setOtpSent(true);
          break;
        case 400:
          setErrors({ email: "INVALID_EMAIL" });
          break;
        case 409:
          setErrors({ [paylaod.data?.field]: paylaod.message });
          break;
        case 429:
          setErrors({ system: "TOO_MANY_REQUESTS" });
          break;
        case 500:
          setErrors({ system: "SERVER_ERROR" });
          break;
        default:
          setErrors({ system: paylaod.message || paylaod.error || "UNKNOWN_ERROR" });
      }
    } catch {
      setErrors({ system: "NETWORK_ERROR" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setIsLoading(true);
    setErrors({});

    try {
      const response = await verifyOTP({
        email: formData.email,
        otp: otpCode,
      });

      switch (response.status) {
        case 200:
          setIsEmailVerified(true);
          setOtpSent(false);
          break;
        case 400:
          setErrors({ otp: "INVALID_OTP" });
          break;
        case 401:
          setOtpSent(false);
          setIsEmailVerified(false);
          setOtpCode("");
          setErrors({ otp: "OTP_EXPIRED" });
          break;
        case 403:
          setErrors({ otp: "OTP_INCORRECT" });
          break;
        case 404:
          setErrors({ otp: "OTP_NOT_FOUND" });
          break;
        case 429:
          setErrors({ otp: "TOO_MANY_ATTEMPTS" });
          break;
        default:
          setOtpSent(false);
          setIsEmailVerified(false);
          setOtpCode("");
          setErrors({ system: response.error || "VERIFICATION_FAILED" });
      }
    } catch {
      setErrors({ system: "NETWORK_ERROR" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      setIsLoading(true);
      let response;
      try {
        if (isLogin) {
          const { email, password } = formData;
          response = await LoginCall({ email, password });
        } else {
          response = await AuthCall(formData);
        }
        const userPayload = response?.data?.user || response?.user;
        if (response?.success && userPayload) {
          setUser({ ...userPayload, role: userPayload.role || 'user' }); 
          navigate('/');
        } else {
          const userData = await me();
          const mePayload = userData?.data || userData;
          setUser({ username: mePayload.username, role: mePayload.role || 'user' });
          navigate('/');
        }
      } catch (err) {
        setErrors({ system: response?.message || response?.error || "AUTHENTICATION_FAILED" });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const toggleAuthMode = (mode) => {
    setIsLogin(mode);
    setOtpSent(false);
    setIsEmailVerified(false);
    setOtpCode('');
    setErrors({});
    setAnimKey(prev => prev + 1);
  };

  const handleGoogleLogin = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const vyomShell = typeof window !== 'undefined' ? window.vyom?.shell : null;
    if (vyomShell?.openExternal) {
      const authUrl = `${backendUrl}/api/auth/google?redirect=${encodeURIComponent('apidoot://auth')}`;
      vyomShell.openExternal(authUrl).catch(() => {
        window.location.href = authUrl;
      });
      return;
    }
    window.location.href = `${backendUrl}/api/auth/google`;
  };

  if (user && !oauthToken && !oauthError) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
    {isLoading ? (
      <AuthPipelineLoader mode={isLogin ? "sign in" : "sign up"}/>
    ) : (
      <div className="auth-shell t-bg u-flex u-justify-center u-items-center u-relative u-overflow-hidden u-p-4">
        <div className="auth-panel p-card u-w-full u-relative">
          <div className="u-flex u-justify-between u-mono u-text-xs" style={{ marginBottom: 30, letterSpacing: '1px' }}>
            <span className="auth-status t-green u-bold">● SECURE_NODE</span>
            <span className="u-muted">AUTH_MODULE_V1</span>
          </div>

          <div className="auth-brand">
            <h1>API<span className="t-brand">Doot</span></h1>
            <p className="u-muted u-mono u-text-xs" style={{ marginTop: 8, marginBottom: 30, letterSpacing: '2px' }}>
              {isLogin ? 'SESSION AUTHENTICATION REQUIRED' : 'REGISTER NEW OPERATOR'}
            </p>
          </div>

          <div className="p-panel u-flex u-gap-1" style={{ padding: 4, marginBottom: 24 }}>
            <button
              type="button"
              className={`p-btn u-flex-1 u-justify-center u-bold ${isLogin ? 'c-brand' : 'p-btn-ghost'}`}
              style={{ padding: '10px 12px' }}
              onClick={() => toggleAuthMode(true)}
            >
              SIGN IN
            </button>
            <button
              type="button"
              className={`p-btn u-flex-1 u-justify-center u-bold ${!isLogin ? 'c-brand' : 'p-btn-ghost'}`}
              style={{ padding: '10px 12px' }}
              onClick={() => toggleAuthMode(false)}
            >
              SIGN UP
            </button>
          </div>

          {/* GOOGLE OAUTH ACTION TRIGGER */}
          <button 
            type="button" 
            className="p-btn u-w-full u-justify-center u-mono u-text-xs u-bold"
            style={{ padding: '12px 14px', marginBottom: 20, letterSpacing: '1px' }}
            onClick={handleGoogleLogin}
          >
            <FcGoogle size={18} />
            <span>GOOGLE</span>
          </button>

          <div className="auth-divider u-flex u-items-center u-center u-mono u-muted">
            <span>OR_STANDARD_PROTOCOL</span>
          </div>

          <form onSubmit={handleSubmit} key={animKey} className="u-flex u-flex-col u-gap-4">
            
            {/* USERNAME FIELD (Sign Up Only) */}
            {!isLogin && (
              <div className="u-flex u-flex-col u-gap-2 slide-in">
                <div className="u-flex u-justify-between u-items-center">
                  <label className="p-label">OPERATOR_ID</label>
                  {errors.username && <span className="p-pill p-pill-sm c-err error-pulse">{errors.username}</span>}
                </div>
                <input
                  className={`p-input ${errors.username ? 'input-error' : ''}`}
                  type="text"
                  name="username"
                  placeholder="ghost_protocol"
                  value={formData.username}
                  onChange={handleChange}
                  autoFocus
                />
              </div>
            )}

            {/* EMAIL FIELD */}
            <div className="u-flex u-flex-col u-gap-2 slide-in">
              <div className="u-flex u-justify-between u-items-center">
                <label className="p-label">EMAIL_ADDRESS</label>
                {errors.email && <span className="p-pill p-pill-sm c-err error-pulse">{errors.email}</span>}
                {!isLogin && isEmailVerified && <span className="p-pill p-pill-sm c-ok">VERIFIED</span>}
                
                {!isLogin && isEmailValidFormat && !otpSent && !isEmailVerified && (
                  <button 
                    type="button" 
                    className="inline-verify-trigger u-mono u-bold t-brand u-pointer"
                    onClick={handleRequestOTP}
                    disabled={isLoading}
                  >
                    [VERIFY_EMAIL]
                  </button>
                )}
              </div>
              <input
                className={`p-input ${errors.email ? 'input-error' : ''}`}
                type="email"
                name="email"
                placeholder="operator@node.net"
                value={formData.email}
                onChange={handleChange}
                autoFocus={isLogin}
                disabled={!isLogin && otpSent}
              />
            </div>

            {/* OTP CHALLENGE INPUT LAYER */}
            {!isLogin && otpSent && !isEmailVerified && (
              <div className="u-flex u-flex-col u-gap-2 challenge-reveal">
                <div className="u-flex u-justify-between u-items-center">
                  <label className="p-label">OTP_SECURITY_CHALLENGE</label>
                  {errors.otp && <span className="p-pill p-pill-sm c-err error-pulse">{errors.otp}</span>}
                </div>
                <div className="u-flex u-gap-2 u-w-full">
                  <input
                    className={`p-input u-flex-1 u-mono u-bold u-center ${errors.otp ? 'input-error' : ''}`}
                    style={{ letterSpacing: '4px' }}
                    type="text"
                    maxLength="6"
                    placeholder="######"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    autoFocus
                  />
                  <button 
                    type="button" 
                    onClick={handleVerifyOTP} 
                    className="p-btn c-brand u-mono u-text-xs u-bold"
                    disabled={isLoading}
                  >
                    {isLoading ? "VERIFYING..." : "CONFIRM"}
                  </button>
                </div>
              </div>
            )}

            {/* PASSWORD FIELD */}
            {(isLogin || isEmailVerified) && (
              <div className="u-flex u-flex-col u-gap-2 slide-in credential-reveal">
                <div className="u-flex u-justify-between u-items-center">
                  <label className="p-label">ACCESS_KEY</label>
                  {errors.password && <span className="p-pill p-pill-sm c-err error-pulse">{errors.password}</span>}
                </div>
                <div className="u-relative u-flex u-items-center">
                  <input
                    className={`p-input u-w-full ${errors.password ? 'input-error' : ''}`}
                    style={{ paddingRight: 65 }}
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="toggle-password-btn p-btn p-btn-sm"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>
            )}

            {errors.system && <div className="p-alert c-err u-justify-center">{errors.system}</div>}

            {/* SUBMIT BUTTON */}
            {(isLogin || isEmailVerified) && (
              <button
                className="p-btn p-btn-primary u-w-full u-justify-center u-mono u-bold slide-in"
                style={{ padding: 14, marginTop: 10, letterSpacing: '1px' }}
                disabled={isLoading}
              >
                {isLoading ? 'ENCRYPTING...' : isLogin ? 'ESTABLISH_SESSION' : 'REGISTER_OPERATOR'}
              </button>
            )}
          </form>
        </div>
      </div>
    )}
    </>
  );
}

export default Auth;