import SteedLoader from './SteedLoader';

const PHASE_MAP = {
  initializing: 'INITIALIZING_DISPATCH',
  connecting: 'ESTABLISHING_VOID_LINK',
  processing: 'WAITING_FOR_RESPONSE',
  parsing: 'PARSING_STRUCTURE_DATA',
};

function VoidLoader({ currentPhase }) {
  const statusText = PHASE_MAP[currentPhase] || 'CONNECTING_TO_HOST';
  return <SteedLoader statusText={statusText} variant="inline" />;
}

export default VoidLoader;
