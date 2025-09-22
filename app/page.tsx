"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Settings, MessageCircle, Bot, BarChart3 } from 'lucide-react';
import { ChatSimulation } from '@/components/ChatSimulation';
import { AccountManager } from '@/components/AccountManager';
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';
import { TabNavigation } from '@/components/ui/tab-navigation';
import { ConfigurationPanel } from '@/components/dashboard/ConfigurationPanel';
import { StatusPanel } from '@/components/dashboard/StatusPanel';
import { AuthProvider, useAuth } from '@/components/auth/AuthProvider';
import { AuthModal } from '@/components/auth/AuthModal';
import { GradientButton } from '@/components/ui/gradient-button';
import { useBotConfig } from '@/hooks/use-bot-config';
import { useBotSession } from '@/hooks/use-bot-session';
import { useChatMessages } from '@/hooks/use-chat-messages';
import { Toaster } from '@/components/ui/sonner';
import { LogIn } from 'lucide-react';
import React from 'react';

function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { config, updateConfig, updateAccounts } = useBotConfig();
  const { 
    isRunning, 
    connectionStatus, 
    streamUrl, 
    sessionStartTime,
    currentSessionId,
    error,
    startBot, 
    stopBot, 
    updateStreamUrl,
    resetSession
  } = useBotSession();
  const { messages, setSessionId } = useChatMessages();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Set session ID when it changes
  React.useEffect(() => {
    setSessionId(currentSessionId);
  }, [currentSessionId, setSessionId]);

  const handleStart = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    
    const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    if (!apiKey || !apiKey.startsWith('sk-')) {
      alert('Please configure your OpenAI API key in environment variables');
      return;
    }
    
    if (config.accounts.length === 0) {
      alert('Please add at least one bot account');
      return;
    }
    
    try {
      await startBot({
        theme: config.theme,
        topic: config.topic,
        intensity: config.intensity,
        humanTiming: config.humanTiming
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to start bot');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-500 w-fit mx-auto mb-4">
            <Bot className="w-8 h-8 text-white animate-pulse" />
          </div>
          <p className="text-slate-400">Loading PumpBot AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/20 via-transparent to-cyan-900/20 pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/10 via-transparent to-transparent pointer-events-none" />
      
      <div className="relative container mx-auto p-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-violet-500 to-cyan-500">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                PumpBot AI
              </h1>
            </div>
            <div className="flex-1 flex justify-end">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-400">{user.email}</span>
                  <GradientButton
                    variant="secondary"
                    onClick={signOut}
                    className="px-4 py-2 text-sm"
                  >
                    Sign Out
                  </GradientButton>
                </div>
              ) : (
                <GradientButton
                  variant="primary"
                  icon={LogIn}
                  onClick={() => setShowAuthModal(true)}
                  className="px-4 py-2"
                >
                  Sign In
                </GradientButton>
              )}
            </div>
          </div>
          <div className="text-center">
            <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Advanced AI-powered conversation automation for Pump.fun livestream chats
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' : 'bg-slate-500'}`} />
              <span className="text-sm text-slate-400 capitalize">{connectionStatus}</span>
              {user && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className="text-sm text-slate-400">Signed in</span>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {!user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 max-w-md mx-auto">
              <h3 className="text-xl font-semibold text-white mb-3">Sign In Required</h3>
              <p className="text-slate-400 mb-4 leading-relaxed">
                Sign in to save your bot accounts, chat history, and analytics data
              </p>
              <GradientButton
                variant="primary"
                icon={LogIn}
                onClick={() => setShowAuthModal(true)}
                className="px-6 py-3"
              >
                Get Started
              </GradientButton>
            </div>
          </motion.div>
        )}

        {user && (
          <>
            {/* Navigation */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <TabNavigation
                tabs={[
                  { id: 'dashboard', label: 'Dashboard', icon: Settings },
                  { id: 'accounts', label: 'Accounts', icon: Users },
                  { id: 'chat', label: 'Live Chat', icon: MessageCircle },
                  { id: 'analytics', label: 'Analytics', icon: BarChart3 }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />
            </motion.div>

            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="grid lg:grid-cols-3 gap-8"
              >
                {/* Configuration Panel */}
                <div className="lg:col-span-2">
                  <ConfigurationPanel 
                    config={config} 
                    onConfigChange={updateConfig} 
                  />
                </div>

                {/* Status Panel */}
                <StatusPanel
                  isRunning={isRunning}
                  connectionStatus={connectionStatus}
                  config={config}
                  streamUrl={streamUrl}
                  onStreamUrlChange={updateStreamUrl}
                  onStart={handleStart}
                  onStop={stopBot}
                />
              </motion.div>
            )}


            {/* Accounts Tab */}
            {activeTab === 'accounts' && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <AccountManager />
              </motion.div>
            )}

            {/* Chat Tab - keep mounted to maintain live connection/mirroring across tabs */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={activeTab === 'chat' ? '' : 'hidden'}
            >
              <ChatSimulation
                isRunning={isRunning}
                config={config}
                streamUrl={streamUrl}
                sessionStartTime={sessionStartTime ?? undefined}
                currentSessionId={currentSessionId}
                onStart={handleStart}
                onStop={stopBot}
              />
            </motion.div>

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <AnalyticsDashboard
                  messages={messages}
                  config={config}
                  isRunning={isRunning}
                  sessionStartTime={sessionStartTime ?? undefined}
                />
              </motion.div>
            )}
          </>
        )}

        {/* Auth Modal */}
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-6 right-6 bg-red-900/90 backdrop-blur-xl border border-red-800/50 rounded-xl p-4 max-w-md shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <Bot className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <h4 className="font-semibold text-red-300">Connection Error</h4>
                <p className="text-sm text-red-200">{error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
      
      {/* Toast Notifications */}
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgb(15 23 42 / 0.9)',
            border: '1px solid rgb(51 65 85 / 0.5)',
            color: 'white',
          },
        }}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}