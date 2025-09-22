import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { DatabaseService } from '@/lib/database-service';

export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: Date;
  isBot: boolean;
  avatar?: string;
}

export function useChatMessages() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [lastMessageTime, setLastMessageTime] = useState<Date | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      loadMessages();
      
      // Subscribe to real-time messages
      const subscription = DatabaseService.subscribeToMessages(
        currentSessionId,
        (dbMessage) => {
          const message: ChatMessage = {
            id: dbMessage.id,
            username: dbMessage.username,
            message: dbMessage.message,
            timestamp: new Date(dbMessage.timestamp),
            isBot: dbMessage.is_bot,
            avatar: undefined // Could be loaded from bot_accounts if needed
          };
          
          setMessages(prev => [...prev, message]);
          setMessageCount(prev => prev + 1);
          setLastMessageTime(new Date());
          
          // Auto-scroll to bottom
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [currentSessionId]);

  const loadMessages = async () => {
    if (!currentSessionId) return;
    
    try {
      const dbMessages = await DatabaseService.getChatMessages(currentSessionId);
      const chatMessages: ChatMessage[] = dbMessages.map(msg => ({
        id: msg.id,
        username: msg.username,
        message: msg.message,
        timestamp: new Date(msg.timestamp),
        isBot: msg.is_bot,
        avatar: undefined
      }));
      
      setMessages(chatMessages);
      setMessageCount(chatMessages.length);
      setLastMessageTime(chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].timestamp : null);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const setSessionId = useCallback((sessionId: string | null) => {
    setCurrentSessionId(sessionId);
    if (!sessionId) {
      setMessages([]);
      setMessageCount(0);
      setLastMessageTime(null);
    }
  }, []);

  const addMessage = useCallback(async (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    if (!currentSessionId) return;
    
    try {
      // Find bot account ID if this is a bot message
      let botAccountId = null;
      if (message.isBot && user) {
        const botAccounts = await DatabaseService.getBotAccounts(user.id);
        const botAccount = botAccounts.find(acc => acc.username === message.username);
        botAccountId = botAccount?.id || null;
      }
      
      await DatabaseService.addChatMessage({
        session_id: currentSessionId,
        username: message.username,
        message: message.message,
        is_bot: message.isBot,
        bot_account_id: botAccountId
      });
      
      // Message will be added via real-time subscription
    } catch (error) {
      console.error('Failed to add message:', error);
      
      // Fallback to local state if database fails
      const newMessage: ChatMessage = {
        ...message,
        id: Date.now().toString(),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, newMessage]);
      setMessageCount(prev => prev + 1);
      setLastMessageTime(new Date());

      // Auto-scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [currentSessionId, user]);

  const addBotMessage = useCallback((username: string, message: string) => {
    addMessage({
      username,
      message,
      isBot: true
    });
  }, [addMessage]);

  const addUserMessage = useCallback((username: string, message: string) => {
    addMessage({
      username,
      message,
      isBot: false
    });
  }, [addMessage]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setMessageCount(0);
    setLastMessageTime(null);
  }, []);

  const getRecentMessages = useCallback(async (count: number = 10) => {
    if (currentSessionId) {
      try {
        return await DatabaseService.getRecentMessages(currentSessionId, count);
      } catch (error) {
        console.error('Failed to get recent messages from database:', error);
      }
    }
    
    // Fallback to local messages
    return messages.slice(-count).map(m => `${m.username}: ${m.message}`).join('\n');
  }, [messages, currentSessionId]);

  return {
    messages,
    messageCount,
    lastMessageTime,
    currentSessionId,
    messagesEndRef,
    setSessionId,
    addMessage,
    addBotMessage,
    addUserMessage,
    clearMessages,
    getRecentMessages,
    loadMessages
  };
}