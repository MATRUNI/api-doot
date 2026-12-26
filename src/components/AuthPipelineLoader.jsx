import SteedLoader from './SteedLoader';

export default function AuthPipelineLoader({ mode = 'sign in' }) {
  const statusText = mode === 'sign up' ? 'PROVISIONING_IDENTITY' : 'AUTHENTICATING_SESSION';
  return <SteedLoader statusText={statusText} variant="fullscreen" />;
}
