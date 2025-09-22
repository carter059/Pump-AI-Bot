"use client";

import { useState, useEffect, useRef, useMemo, useCallback, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Users, Activity, Send, Bot, BarChart3, Clock, Play, Pause, Wifi, WifiOff, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { GradientButton } from '@/components/ui/gradient-button';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { useChatMessages } from '@/hooks/use-chat-messages';
import { usePumpFunConnection } from '@/hooks/use-pump-fun-connection';
import { AIService } from '@/lib/ai-service';
import { BotConfig } from '@/hooks/use-bot-config';
import { toast } from 'sonner';

interface ChatSimulationProps {
  isRunning: boolean;
  config: BotConfig;
  streamUrl: string;
  sessionStartTime?: Date;
  currentSessionId?: string | null;
  onStart?: () => void;
  onStop?: () => void;
}

export function ChatSimulation({ 
  isRunning, 
  config, 
  streamUrl,
  sessionStartTime,
  currentSessionId,
  onStart,
  onStop 
}: ChatSimulationProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastBotMessage, setLastBotMessage] = useState<string>('');
  const [botActive, setBotActive] = useState(false);
  const [useRealStream, setUseRealStream] = useState(false);
  const aiService = useRef<AIService | null>(null);
  const mirroredMessageIds = useRef<Set<string>>(new Set());
  
  // Pump.fun connection hook
  const {
    isConnected: pumpConnected,
    connectionStatus: pumpStatus,
    streamInfo,
    messages: pumpMessages,
    queueStatus,
    connect: connectToPump,
    disconnect: disconnectFromPump,
    sendMessage: sendToPump,
    clearMessages: clearPumpMessages,
    authenticateAccount,
    updateAccounts
  } = usePumpFunConnection();
  
  const {
    messages,
    messageCount,
    lastMessageTime,
    messagesEndRef,
    setSessionId,
    addBotMessage,
    addUserMessage,
    clearMessages,
    getRecentMessages
  } = useChatMessages();

  // Combine local and Pump.fun messages
  const allMessages = useMemo(() => {
    if (useRealStream && pumpConnected) {
      return pumpMessages.map(msg => ({
        id: msg.id,
        username: msg.username,
        message: msg.message,
        timestamp: msg.timestamp,
        isBot: config.accounts.some(acc => acc.username === msg.username),
        avatar: msg.avatar
      }));
    }
    return messages;
  }, [useRealStream, pumpConnected, pumpMessages, messages, config.accounts]);
  
  // Set session ID when it changes
  useEffect(() => {
    setSessionId(currentSessionId ?? null);
  }, [currentSessionId, setSessionId]);

  // Update Pump.fun accounts when config changes
  useEffect(() => {
    const pumpAccounts = config.accounts.map(acc => ({
      id: acc.id,
      username: acc.username,
      active: acc.active,
      authToken: `mock_token_${acc.username}` // In real implementation, this would be actual auth tokens
    }));
    updateAccounts(pumpAccounts);
  }, [config.accounts, updateAccounts]);

  // Mirror live Pump.fun messages into the database for analytics
  useEffect(() => {
    if (!useRealStream || !pumpConnected) return;
    if (!pumpMessages || pumpMessages.length === 0) return;

    pumpMessages.forEach((msg) => {
      if (mirroredMessageIds.current.has(msg.id)) return;
      mirroredMessageIds.current.add(msg.id);

      const isBotUser = config.accounts.some(acc => acc.username === msg.username);
      if (isBotUser) {
        addBotMessage(msg.username, msg.message);
      } else {
        addUserMessage(msg.username, msg.message);
      }
    });
  }, [useRealStream, pumpConnected, pumpMessages, config.accounts, addBotMessage, addUserMessage]);
  
  // Calculate conversation context
  const conversationContext = useMemo(() => {
    const botMessages = allMessages.filter(m => m.isBot);
    const userMessages = allMessages.filter(m => !m.isBot);
    
    return {
      messageCount: allMessages.length,
      lastBotMessage,
      userEngagement: allMessages.length > 0 ? Math.round((userMessages.length / allMessages.length) * 100) : 0
    };
  }, [allMessages, lastBotMessage]);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    if (apiKey && AIService.validateApiKey(apiKey)) {
      aiService.current = new AIService(apiKey);
    } else {
      console.warn('OpenAI API key not found or invalid');
    }
  }, []);

  // Connect to real Pump.fun stream
  const connectToStream = useCallback(async () => {
    if (!streamUrl) {
      toast.error('Please enter a Pump.fun stream URL');
      return;
    }
    
    try {
      await connectToPump(streamUrl);
      setUseRealStream(true);
      toast.success('Connected to Pump.fun stream!');
      if (!currentSessionId) {
        toast.info('Tip: Start the bot to create a session so Analytics can record data.');
      }
    } catch (error) {
      toast.error('Failed to connect to stream');
      console.error('Stream connection error:', error);
    }
  }, [streamUrl, connectToPump, currentSessionId]);

  // Disconnect from stream
  const disconnectFromStream = useCallback(() => {
    disconnectFromPump();
    setUseRealStream(false);
    toast.info('Disconnected from stream');
  }, [disconnectFromPump]);

  // Start/stop bot
  const toggleBot = useCallback(() => {
    if (botActive) {
      setBotActive(false);
      onStop?.();
      toast.info('Bot stopped');
    } else {
      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
      if (!apiKey || !AIService.validateApiKey(apiKey)) {
        toast.error('Please configure your OpenAI API key first');
        return;
      }
      if (config.accounts.filter(acc => acc.active).length === 0) {
        toast.error('Please add and activate at least one bot account');
        return;
      }
      setBotActive(true);
      toast.success('Bot started - will generate messages automatically');
      onStart?.();
    }
  }, [botActive, config.accounts, onStart, onStop]);

  // Generate and send message
  const generateAndSendMessage = useCallback(async () => {
    if (isGenerating || !aiService.current) return;

    const activeAccounts = config.accounts.filter(acc => acc.active);
    if (activeAccounts.length === 0) return;

    const randomAccount = activeAccounts[Math.floor(Math.random() * activeAccounts.length)];
    
    setIsGenerating(true);

    try {
      const recentMessages = await getRecentMessages();
      
      // Use enhanced contextual message generation
      const message = await aiService.current.generateContextualMessage(
        config.theme,
        config.topic,
        randomAccount.personality,
        recentMessages,
        config.intensity,
        conversationContext
      );

      // Send to appropriate destination
      if (useRealStream && pumpConnected) {
        // Send to real Pump.fun stream
        await sendToPump(message, randomAccount.username);
        toast.success(`${randomAccount.username} posted to live stream!`);
      } else {
        // Send to local simulation
        addBotMessage(randomAccount.username, message);
      }
      
      setLastBotMessage(message);
    } catch (error) {
      console.error('Error generating message:', error);
      if (error instanceof Error && error.message.includes('429')) {
        toast.error('OpenAI API quota exceeded. Please check your billing or try again later.');
      } else if (error instanceof Error && error.message.includes('API key')) {
        toast.error('OpenAI API key issue. Please check your configuration.');
      } else {
        toast.error('Failed to generate message - using fallback');
      }
    }

    setIsGenerating(false);
  }, [isGenerating, config, getRecentMessages, conversationContext, useRealStream, pumpConnected, sendToPump, addBotMessage]);
  
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if ((isRunning || botActive) && config.accounts.filter(acc => acc.active).length > 0) {
      // Calculate delay based on intensity and human timing
      const getHumanLikeDelay = () => {
        const baseDelay = config.humanTiming 
          ? 8000 + Math.random() * 12000  // 8-20 seconds for human-like timing
          : 3000 + Math.random() * 2000;  // 3-5 seconds for faster testing
        
        const intensityMultiplier = (11 - config.intensity) / 10;
        return baseDelay * intensityMultiplier;
      };

      const scheduleNextMessage = () => {
        const delay = getHumanLikeDelay();
        interval = setTimeout(() => {
          generateAndSendMessage().then(() => {
            if (botActive || isRunning) {
              scheduleNextMessage();
            }
          });
        }, delay);
      };

      scheduleNextMessage();
    }

    return () => {
      if (interval) clearTimeout(interval);
    };
  }, [isRunning, botActive, config, generateAndSendMessage]);

  const addSimulatedUserMessage = () => {
    // Theme-based user messages for more realistic simulation
    const getThemeMessages = (theme: string) => {
      const messageMap: Record<string, string[]> = {
        'Cryptocurrency': [
          "Diamond hands! 💎🙌",
          "To the moon! 🚀",
          "HODL strong! 💪",
          "Bullish AF! 📈",
          "When moon? 🌙",
          "LFG!!! 🚀",
          "This is the way",
          "Pump it up!",
          "Moon soon?",
          "Best project ever!"
        ],
        'Gaming': [
          "GG everyone!",
          "Epic gameplay! 🎮",
          "Who's your main?",
          "That was insane!",
          "Gaming community best!",
          "Clutch play!",
          "Anyone else playing?",
          "This game rocks!",
          "What's your rank?",
          "Stream is fire! 🔥"
        ],
        'General Discussion': [
          "This is amazing! 🔥",
          "What do you guys think?",
          "Love this stream ❤️",
          "Who else is watching?",
          "This is wild 🤯",
          "Best community ever! 🎉",
          "This chat is fire 🔥",
          "So good!",
          "Anyone else excited?",
          "Great content!"
        ]
      };
      
      return messageMap[theme] || messageMap['General Discussion'];
    };

    const themeMessages = getThemeMessages(config.theme);
    const username = `User${Math.floor(Math.random() * 1000)}`;
    const message = themeMessages[Math.floor(Math.random() * themeMessages.length)];
    
    if (useRealStream && pumpConnected) {
      // In a real implementation, you wouldn't send fake user messages to live streams
      toast.info('Cannot simulate user messages on live streams');
    } else {
      addUserMessage(username, message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              {useRealStream ? 'Live Pump.fun Chat' : 'Chat Simulation'}
            </h2>
            {useRealStream && streamInfo && (
              <StatusBadge status="connected">
                <Globe className="w-3 h-3 mr-1" />
                Live Stream
              </StatusBadge>
            )}
          </div>
          <p className="text-slate-400 mt-2">
            {useRealStream 
              ? 'AI bots posting to real Pump.fun livestream chat'
              : 'Watch your AI bots engage in simulated conversations'
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Stream Connection Controls */}
          {!useRealStream ? (
            <GradientButton
              variant="primary"
              icon={Wifi}
              onClick={connectToStream}
              disabled={!streamUrl || pumpStatus === 'connecting'}
              loading={pumpStatus === 'connecting'}
              className="px-4 py-2"
            >
              {pumpStatus === 'connecting' ? 'Connecting...' : 'Connect to Stream'}
            </GradientButton>
          ) : (
            <GradientButton
              variant="secondary"
              icon={WifiOff}
              onClick={disconnectFromStream}
              className="px-4 py-2"
            >
              Disconnect
            </GradientButton>
          )}
          
          {/* Bot Status */}
          <StatusBadge status={botActive ? 'running' : 'stopped'} icon={Activity}>
            Bot {botActive ? 'Active' : 'Stopped'}
          </StatusBadge>
          
          {/* Queue Status for real streams */}
          {useRealStream && pumpConnected && queueStatus.queueLength > 0 && (
            <StatusBadge status="active">
              Queue: {queueStatus.queueLength}
            </StatusBadge>
          )}
          
          {botActive && (
            <StatusBadge status="active">
              {config.intensity}/10 Intensity
            </StatusBadge>
          )}
          
          {/* Bot Control */}
          <GradientButton
            variant={botActive ? "danger" : "success"}
            icon={botActive ? Pause : Play}
            onClick={toggleBot}
            className="px-4 py-2"
          >
            {botActive ? 'Stop' : 'Start'} Bot
          </GradientButton>
        </div>
      </div>

      {/* Stream Info */}
      {useRealStream && streamInfo && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-800/30 rounded-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-green-300">{streamInfo.streamTitle}</h3>
              <p className="text-sm text-green-200/80">Token: {streamInfo.tokenAddress}</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-green-300">{streamInfo.viewerCount}</div>
              <div className="text-sm text-green-200/80">viewers</div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Chat Window */}
        <div className="lg:col-span-3">
          <ChatWindow
            messages={allMessages}
            accounts={config.accounts}
            isGenerating={isGenerating}
            messagesEndRef={messagesEndRef}
            onAddUserMessage={addSimulatedUserMessage}
            onClearMessages={useRealStream ? clearPumpMessages : clearMessages}
          />
        </div>

        {/* Stats Sidebar */}
        <ChatSidebar
          config={config}
          messages={allMessages}
          lastMessageTime={lastMessageTime}
          isRunning={isRunning || botActive}
        />
      </div>
    </div>
  );
}