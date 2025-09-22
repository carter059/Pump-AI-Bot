"use client";

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, MessageSquare, Users, Clock, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { ChatMessage } from '@/hooks/use-chat-messages';
import { BotConfig } from '@/hooks/use-bot-config';

interface AnalyticsDashboardProps {
  messages: ChatMessage[];
  config: BotConfig;
  isRunning: boolean;
  sessionStartTime?: Date;
}

export function AnalyticsDashboard({ 
  messages, 
  config, 
  isRunning, 
  sessionStartTime 
}: AnalyticsDashboardProps) {
  const analytics = useMemo(() => {
    const botMessages = messages.filter(m => m.isBot);
    const userMessages = messages.filter(m => !m.isBot);
    
    // Calculate messages per minute
    const sessionDuration = sessionStartTime 
      ? (Date.now() - sessionStartTime.getTime()) / (1000 * 60)
      : 0;
    
    const messagesPerMinute = sessionDuration > 0 
      ? Math.round(messages.length / sessionDuration * 10) / 10
      : 0;

    // Calculate engagement rate
    const engagementRate = messages.length > 0 
      ? Math.round((botMessages.length / messages.length) * 100)
      : 0;

    // Get most active bot
    const botActivity = botMessages.reduce((acc, msg) => {
      acc[msg.username] = (acc[msg.username] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostActiveBot = Object.entries(botActivity)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

    // Calculate average message length
    const avgMessageLength = messages.length > 0
      ? Math.round(messages.reduce((sum, msg) => sum + msg.message.length, 0) / messages.length)
      : 0;

    return {
      totalMessages: messages.length,
      botMessages: botMessages.length,
      userMessages: userMessages.length,
      messagesPerMinute,
      engagementRate,
      mostActiveBot,
      avgMessageLength,
      sessionDuration: Math.round(sessionDuration * 10) / 10
    };
  }, [messages, sessionStartTime]);

  const getEngagementColor = (rate: number) => {
    if (rate >= 70) return 'text-green-400';
    if (rate >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
            Analytics Dashboard
          </h2>
          <p className="text-slate-400 mt-2">Real-time performance metrics and insights</p>
        </div>
        <StatusBadge status={isRunning ? 'running' : 'stopped'}>
          {isRunning ? 'Live Tracking' : 'Paused'}
        </StatusBadge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Messages"
          value={analytics.totalMessages}
          icon={MessageSquare}
          iconColor="text-blue-400"
          iconBgColor="bg-gradient-to-r from-blue-500/20 to-cyan-500/20"
        />
        <StatCard
          title="Bot Messages"
          value={analytics.botMessages}
          icon={Users}
          iconColor="text-violet-400"
          iconBgColor="bg-gradient-to-r from-violet-500/20 to-purple-500/20"
        />
        <StatCard
          title="Messages/Min"
          value={analytics.messagesPerMinute}
          icon={Zap}
          iconColor="text-yellow-400"
          iconBgColor="bg-gradient-to-r from-yellow-500/20 to-orange-500/20"
        />
        <StatCard
          title="Engagement Rate"
          value={`${analytics.engagementRate}%`}
          icon={TrendingUp}
          iconColor={getEngagementColor(analytics.engagementRate)}
          iconBgColor="bg-gradient-to-r from-green-500/20 to-emerald-500/20"
        />
      </div>

      {/* Detailed Analytics */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Session Statistics */}
        <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                <BarChart3 className="w-5 h-5 text-green-400" />
              </div>
              Session Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/30 rounded-xl">
                <div className="text-2xl font-bold text-white">{analytics.sessionDuration}m</div>
                <div className="text-sm text-slate-400">Session Duration</div>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-xl">
                <div className="text-2xl font-bold text-white">{analytics.avgMessageLength}</div>
                <div className="text-sm text-slate-400">Avg Message Length</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl">
                <span className="text-slate-400">Most Active Bot:</span>
                <span className="text-violet-300 font-semibold">{analytics.mostActiveBot}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl">
                <span className="text-slate-400">Active Bots:</span>
                <span className="text-white font-semibold">
                  {config.accounts.filter(acc => acc.active).length}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl">
                <span className="text-slate-400">Theme:</span>
                <StatusBadge status="active">{config.theme}</StatusBadge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-orange-500/20 to-red-500/20">
                <TrendingUp className="w-5 h-5 text-orange-400" />
              </div>
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Engagement Rate Visualization */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Bot Engagement</span>
                <span className={`font-semibold ${getEngagementColor(analytics.engagementRate)}`}>
                  {analytics.engagementRate}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <motion.div
                  className="h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${analytics.engagementRate}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Message Distribution */}
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl">
                <span className="text-slate-400">Bot Messages:</span>
                <div className="flex items-center gap-2">
                  <span className="text-violet-300 font-semibold">{analytics.botMessages}</span>
                  <div className="w-16 bg-slate-700 rounded-full h-1">
                    <div 
                      className="h-1 rounded-full bg-violet-400"
                      style={{ 
                        width: `${analytics.totalMessages > 0 ? (analytics.botMessages / analytics.totalMessages) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl">
                <span className="text-slate-400">User Messages:</span>
                <div className="flex items-center gap-2">
                  <span className="text-blue-300 font-semibold">{analytics.userMessages}</span>
                  <div className="w-16 bg-slate-700 rounded-full h-1">
                    <div 
                      className="h-1 rounded-full bg-blue-400"
                      style={{ 
                        width: `${analytics.totalMessages > 0 ? (analytics.userMessages / analytics.totalMessages) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Rate */}
            <div className="p-4 bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-xl border border-slate-700/30">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300 font-medium">Activity Rate</span>
              </div>
              <div className="text-2xl font-bold text-cyan-400">
                {analytics.messagesPerMinute} <span className="text-sm text-slate-400">msg/min</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Empty State */}
      {analytics.totalMessages === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 max-w-md mx-auto">
            <div className="p-4 rounded-xl bg-gradient-to-r from-orange-500/20 to-red-500/20 w-fit mx-auto mb-6">
              <BarChart3 className="w-12 h-12 text-orange-400" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">No Data Yet</h3>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Start the bot to begin collecting analytics and performance metrics
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}