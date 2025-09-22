"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/ui/status-badge';
import { GradientButton } from '@/components/ui/gradient-button';
import { Activity, Play, Pause, Globe, Key } from 'lucide-react';
import { BotConfig } from '@/hooks/use-bot-config';
import { ConnectionStatus } from '@/hooks/use-bot-session';

interface StatusPanelProps {
  isRunning: boolean;
  connectionStatus: ConnectionStatus;
  config: BotConfig;
  streamUrl: string;
  onStreamUrlChange: (url: string) => void;
  onStart: () => void;
  onStop: () => void;
}

const themes = [
  { value: 'General Discussion', label: 'General Discussion', icon: '💬' },
  { value: 'Gaming', label: 'Gaming', icon: '🎮' },
  { value: 'Sports', label: 'Sports', icon: '⚽' },
  { value: 'Music', label: 'Music', icon: '🎵' },
  { value: 'Technology', label: 'Technology', icon: '💻' },
  { value: 'Movies & TV', label: 'Movies & TV', icon: '🎬' },
  { value: 'Cryptocurrency', label: 'Cryptocurrency', icon: '₿' },
  { value: 'Memes & Humor', label: 'Memes & Humor', icon: '😂' },
  { value: 'Art & Design', label: 'Art & Design', icon: '🎨' }
];

export function StatusPanel({ 
  isRunning, 
  connectionStatus, 
  config, 
  streamUrl, 
  onStreamUrlChange,
  onStart, 
  onStop 
}: StatusPanelProps) {
  const selectedTheme = themes.find(t => t.value === config.theme);

  return (
    <div className="space-y-6">
      <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-white">
            <div className="p-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
              <Activity className="w-5 h-5 text-green-400" />
            </div>
            System Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
            <span className="text-slate-300">Bot Status</span>
            <StatusBadge status={isRunning ? 'running' : 'stopped'} />
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
            <span className="text-slate-300">Active Accounts</span>
            <StatusBadge status="active">
              {config.accounts.filter(acc => acc.active).length}
            </StatusBadge>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
            <span className="text-slate-300">Theme</span>
            <StatusBadge status="active">
              {selectedTheme?.icon} {config.theme}
            </StatusBadge>
          </div>

          <Separator className="bg-slate-700/50" />

          {/* Stream URL Input */}
          <div className="space-y-2">
            <Label htmlFor="stream-url" className="text-sm font-medium text-slate-300">
              Pump.fun Stream URL
            </Label>
            <Input
              id="stream-url"
              type="url"
              value={streamUrl}
              onChange={(e) => onStreamUrlChange(e.target.value)}
              placeholder="https://pump.fun/[token-address]"
              className="bg-slate-800/50 border-slate-700/50 focus:border-blue-500/50 rounded-xl"
            />
          </div>

          <Separator className="bg-slate-700/50" />

          <div className="space-y-3">
            <GradientButton
              variant="success"
              icon={Play}
              disabled={isRunning || connectionStatus === 'connecting'}
              loading={connectionStatus === 'connecting'}
              onClick={onStart}
              className="w-full py-3"
            >
              {connectionStatus === 'connecting' ? 'Connecting...' : 'Start Bot'}
            </GradientButton>
            
            <GradientButton
              variant="danger"
              icon={Pause}
              onClick={onStop}
              disabled={!isRunning}
              className="w-full py-3"
            >
              Stop Bot
            </GradientButton>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg text-white">
            <Key className="w-5 h-5 text-green-400" />
            System Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">OpenAI API:</span>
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
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Stream URL:</span>
            <StatusBadge status={streamUrl && streamUrl.includes('pump.fun') ? 'connected' : 'disconnected'}>
              {streamUrl && streamUrl.includes('pump.fun') ? 'Valid' : 'Required'}
            </StatusBadge>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Total Accounts:</span>
            <span className="text-white">{config.accounts.length}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}