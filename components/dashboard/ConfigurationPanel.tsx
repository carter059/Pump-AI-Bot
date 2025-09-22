"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { CustomSlider } from '@/components/ui/custom-slider';
import { Brain, Sparkles } from 'lucide-react';
import { BotConfig } from '@/hooks/use-bot-config';

interface ConfigurationPanelProps {
  config: BotConfig;
  onConfigChange: (updates: Partial<BotConfig>) => void;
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

export function ConfigurationPanel({ config, onConfigChange }: ConfigurationPanelProps) {
  const selectedTheme = themes.find(t => t.value === config.theme);

  return (
    <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
      <CardHeader className="pb-6">
        <CardTitle className="flex items-center gap-3 text-2xl text-white">
          <div className="p-2 rounded-xl bg-gradient-to-r from-violet-500/20 to-purple-500/20">
            <Brain className="w-6 h-6 text-violet-400" />
          </div>
          Bot Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <CustomSlider
          label="Message Intensity"
          value={config.intensity}
          min={1}
          max={10}
          onChange={(value) => onConfigChange({ intensity: value })}
          valueLabel="/10"
        />

        <div className="space-y-2">
          <Label htmlFor="theme" className="text-sm font-medium text-slate-300">
            Conversation Theme
          </Label>
          <Select value={config.theme} onValueChange={(value) => onConfigChange({ theme: value })}>
            <SelectTrigger className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 rounded-xl">
              <div className="flex items-center gap-2 text-white">
                <span className="text-lg">{selectedTheme?.icon}</span>
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700">
              {themes.map(theme => (
                <SelectItem key={theme.value} value={theme.value} className="focus:bg-slate-800">
                  <div className="flex items-center gap-2 text-white">
                    <span>{theme.icon}</span>
                    <span>{theme.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="topic" className="text-sm font-medium text-slate-300">
            Specific Topic (Optional)
          </Label>
          <Textarea
            id="topic"
            value={config.topic}
            onChange={(e) => onConfigChange({ topic: e.target.value })}
            placeholder="Enter a specific topic to focus the conversation on..."
            className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 focus:ring-violet-500/20 rounded-xl resize-none"
            rows={3}
          />
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <div>
              <Label htmlFor="human-timing" className="text-sm font-medium text-slate-300">
                Human-like Timing
              </Label>
              <p className="text-xs text-slate-500">Adds natural delays between messages</p>
            </div>
          </div>
          <Switch
            id="human-timing"
            checked={config.humanTiming}
            onCheckedChange={(checked) => onConfigChange({ humanTiming: checked })}
          />
        </div>
      </CardContent>
    </Card>
  );
}