import { FileText, Gauge, MessageSquareCode, ShieldCheck, Terminal, Zap } from 'lucide-react';

const ICON_MAP = {
  FileText,
  Gauge,
  MessageSquareCode,
  ShieldCheck,
  Terminal,
  Zap,
};

export const DynamicIcon = ({ name, size = 18 }) => {
  const IconComponent = ICON_MAP[name] || FileText;
  return <IconComponent size={size} />;
};