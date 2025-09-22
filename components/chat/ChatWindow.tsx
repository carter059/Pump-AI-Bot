"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { GradientButton } from '@/components/ui/gradient-button';
import { AvatarCircle } from '@/components/ui/avatar-circle';
import { MessageCircle, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '@/hooks/use-chat-messages';
import { BotAccount } from '@/hooks/use-bot-config';

interface ChatWindowProps {
  messages: ChatMessage[];
  accounts: BotAccount[];
  isGenerating: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  onAddUserMessage: () => void;
  onClearMessages: () => void;
}

export function ChatWindow({
  messages,
  accounts,
  isGenerating,
  messagesEndRef,
  onAddUserMessage,
  onClearMessages
}: ChatWindowProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-2xl">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
              <MessageCircle className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl text-white">Pump.fun Live Chat</h3>
              <p className="text-sm text-slate-400">Real-time conversation simulation</p>
            </div>
          </div>
          <StatusBadge status="active">
            {messages.length} messages
          </StatusBadge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[500px] overflow-y-auto bg-slate-950/50 rounded-2xl p-6 space-y-4 border border-slate-800/30">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="group hover:bg-slate-800/20 rounded-xl p-3 transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  <AvatarCircle 
                    username={message.username} 
                    size="md" 
                    colorIndex={accounts.findIndex(acc => acc.username === message.username)} 
                    isBot={message.isBot} 
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`font-semibold ${message.isBot ? 'text-violet-300' : 'text-blue-300'}`}>
                        {message.username}
                      </span>
                      {message.isBot && (
                        <StatusBadge status="active">
                          <Bot className="w-3 h-3 mr-1" />
                          AI
                        </StatusBadge>
                      )}
                      <span className="text-xs text-slate-500 font-mono">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    <p className="text-slate-100 leading-relaxed">
                      {message.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-4 p-3"
            >
              <AvatarCircle username="AI" size="md" colorIndex={0} isBot={true} />
              <div className="flex items-center gap-2 text-slate-400">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm">AI bot is thinking...</span>
              </div>
            </motion.div>
          )}
          
          {messages.length === 0 && !isGenerating && (
            <div className="text-center py-12">
              <div className="p-4 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-700/50 max-w-sm mx-auto">
                <MessageCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <p className="text-slate-400 mb-2">No messages yet</p>
                <p className="text-sm text-slate-500">Start the bot or add a simulated message to begin</p>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="flex gap-3 mt-6">
          <GradientButton
            variant="secondary"
            icon={Send}
            onClick={onAddUserMessage}
            className="flex-1 py-3"
          >
            Simulate User Message
          </GradientButton>
          <GradientButton
            variant="danger"
            onClick={onClearMessages}
            className="px-6 py-3"
          >
            Clear Chat
          </GradientButton>
        </div>
      </CardContent>
    </Card>
  );
}