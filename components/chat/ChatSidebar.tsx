"use client";

import { InfoCard } from '@/components/ui/info-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { AvatarCircle } from '@/components/ui/avatar-circle';
import { Users, BarChart3, Clock } from 'lucide-react';
import { BotConfig } from '@/hooks/use-bot-config';
import { ChatMessage } from '@/hooks/use-chat-messages';

type ChatSidebarProps = {
  config: BotConfig;
  messages: ChatMessage[];
  lastMessageTime: Date | null;
  isRunning: boolean;
};

export function ChatSidebar({ 
  config, 
  messages, 
  lastMessageTime, 
  isRunning
}: ChatSidebarProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Active Bots */}
      <InfoCard
        title="Active Bots"
        icon={Users}
        iconColor="text-green-400"
        iconBgColor="bg-gradient-to-r from-green-500/20 to-emerald-500/20"
      >
        <div className="space-y-3">
          {config.accounts.filter(acc => acc.active).map((account, index) => (
            <div key={account.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30">
              <AvatarCircle username={account.username} size="sm" colorIndex={index} isBot={true} />
              <div className="flex-1 min-w-0">
                <span className="text-sm text-slate-300 truncate block">{account.username}</span>
              </div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </div>
          ))}
          {config.accounts.filter(acc => acc.active).length === 0 && (
            <p className="text-slate-500 text-sm text-center py-4">No active bots</p>
          )}
        </div>
      </InfoCard>

      {/* Configuration */}
      <InfoCard
        title="Configuration"
        icon={BarChart3}
        iconColor="text-violet-400"
        iconBgColor="bg-gradient-to-r from-violet-500/20 to-purple-500/20"
      >
        <div className="space-y-3">
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Theme:</span>
            <StatusBadge status="active">
              {config.theme}
            </StatusBadge>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Intensity:</span>
            <StatusBadge status="active">
              {config.intensity}/10
            </StatusBadge>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Human Timing:</span>
            <StatusBadge status={config.humanTiming ? 'active' : 'inactive'}>
              {config.humanTiming ? 'Enabled' : 'Disabled'}
            </StatusBadge>
          </div>
        </div>
      </InfoCard>

      {/* Statistics */}
      <InfoCard
        title="Live Statistics"
        icon={BarChart3}
        iconColor="text-blue-400"
        iconBgColor="bg-gradient-to-r from-blue-500/20 to-cyan-500/20"
      >
        <div className="space-y-3">
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Total Messages:</span>
            <span className="text-white font-semibold">{messages.length}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Bot Messages:</span>
            <span className="text-violet-300 font-semibold">{messages.filter(m => m.isBot).length}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">User Messages:</span>
            <span className="text-blue-300 font-semibold">{messages.filter(m => !m.isBot).length}</span>
          </div>
          {lastMessageTime && (
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
              <span className="text-slate-400 text-sm">Last Message:</span>
              <span className="text-slate-300 text-xs font-mono">{formatTime(lastMessageTime)}</span>
            </div>
          )}
        </div>
      </InfoCard>

      {/* Session Info */}
      <InfoCard
        title="Session Info"
        icon={Clock}
        iconColor="text-orange-400"
        iconBgColor="bg-gradient-to-r from-orange-500/20 to-yellow-500/20"
      >
        <div className="space-y-3">
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">Status:</span>
            <StatusBadge status={isRunning ? 'running' : 'stopped'} />
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
            <span className="text-slate-400 text-sm">AI Service:</span>
            <StatusBadge status={(() => {
              const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
              return apiKey && apiKey.startsWith('sk-') ? 'connected' : 'disconnected';
            })()}>
              {(() => {
                const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
                return apiKey && apiKey.startsWith('sk-') ? 'Ready' : 'Not Set';
              })()}
            </StatusBadge>
          </div>
        </div>
      </InfoCard>
    </div>
  );
}