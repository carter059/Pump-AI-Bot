import { Badge } from '@/components/ui/badge';
import type { LucideIcon } from 'lucide-react';

interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'connected' | 'disconnected' | 'running' | 'stopped';
  icon?: LucideIcon;
  children?: React.ReactNode;
}

export function StatusBadge({ status, icon: Icon, children }: StatusBadgeProps) {
  const getStatusStyles = () => {
    switch (status) {
      case 'active':
      case 'connected':
      case 'running':
        return {
          className: 'bg-green-500/20 text-green-400 border-green-500/30',
          dotColor: 'bg-green-400'
        };
      case 'inactive':
      case 'disconnected':
      case 'stopped':
        return {
          className: 'bg-slate-600/20 text-slate-400 border-slate-600/30',
          dotColor: 'bg-slate-400'
        };
      default:
        return {
          className: 'bg-slate-600/20 text-slate-400 border-slate-600/30',
          dotColor: 'bg-slate-400'
        };
    }
  };

  const { className, dotColor } = getStatusStyles();

  return (
    <Badge variant="outline" className={`${className} px-3 py-1`}>
      <div className={`w-2 h-2 rounded-full mr-2 ${dotColor}`} />
      {Icon && <Icon className="w-3 h-3 mr-2" />}
      {children || status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}