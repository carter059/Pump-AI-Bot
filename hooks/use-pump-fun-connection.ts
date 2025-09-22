import { useState, useEffect, useRef, useCallback } from 'react';
import { PumpFunService, PumpFunMessage, StreamInfo, PumpFunAccount } from '@/lib/pump-fun-service';

export function usePumpFunConnection() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [streamInfo, setStreamInfo] = useState<StreamInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<PumpFunMessage[]>([]);
  const [accounts, setAccounts] = useState<PumpFunAccount[]>([]);
  const [queueStatus, setQueueStatus] = useState({ queueLength: 0, isProcessing: false, lastMessageTime: 0 });
  
  const serviceRef = useRef<PumpFunService | null>(null);
  const currentStreamUrl = useRef<string>('');

  // Initialize service
  useEffect(() => {
    serviceRef.current = new PumpFunService({ accounts });
    
    // Set up event handlers
    serviceRef.current.onMessage((message: PumpFunMessage) => {
      setMessages(prev => [...prev, message]);
    });

    serviceRef.current.onStatusChange((status) => {
      setConnectionStatus(status);
      setIsConnected(status === 'connected');
      
      if (status === 'error') {
        setError('Connection error occurred');
      } else {
        setError(null);
      }
    });

    // Update queue status periodically
    const queueInterval = setInterval(() => {
      if (serviceRef.current) {
        setQueueStatus(serviceRef.current.getQueueStatus());
      }
    }, 1000);
    return () => {
      clearInterval(queueInterval);
      serviceRef.current?.destroy();
    };
  }, [accounts]);

  // Update accounts in service when they change
  useEffect(() => {
    if (serviceRef.current) {
      serviceRef.current.updateAccounts(accounts);
    }
  }, [accounts]);
  const connect = useCallback(async (streamUrl: string) => {
    if (!serviceRef.current) return;
    
    setError(null);
    setConnectionStatus('connecting');
    currentStreamUrl.current = streamUrl;

    try {
      // Get stream info first
      const info = await serviceRef.current.getStreamInfo(streamUrl);
      setStreamInfo(info);

      // Connect to the stream
      await serviceRef.current.connect(streamUrl);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect to stream';
      setError(errorMessage);
      setConnectionStatus('error');
      throw err;
    }
  }, []);

  const disconnect = useCallback(() => {
    if (!serviceRef.current) return;
    
    serviceRef.current.disconnect();
    setConnectionStatus('disconnected');
    setIsConnected(false);
    setStreamInfo(null);
    setError(null);
    currentStreamUrl.current = '';
  }, []);

  const sendMessage = useCallback(async (message: string, username: string) => {
    if (!serviceRef.current || !isConnected) {
      throw new Error('Not connected to stream');
    }

    try {
      await serviceRef.current.sendMessage(message, username);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      throw err;
    }
  }, [isConnected]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const authenticateAccount = useCallback(async (username: string, password: string) => {
    if (!serviceRef.current) {
      throw new Error('Service not initialized');
    }

    try {
      const account = await serviceRef.current.authenticateAccount(username, password);
      setAccounts(prev => [...prev.filter(acc => acc.username !== username), account]);
      return account;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const updateAccounts = useCallback((newAccounts: PumpFunAccount[]) => {
    setAccounts(newAccounts);
  }, []);

  const clearMessageQueue = useCallback(() => {
    if (serviceRef.current) {
      serviceRef.current.clearQueue();
    }
  }, []);

  const reconnect = useCallback(async () => {
    if (currentStreamUrl.current) {
      await connect(currentStreamUrl.current);
    }
  }, [connect]);

  return {
    isConnected,
    connectionStatus,
    streamInfo,
    error,
    messages,
    accounts,
    queueStatus,
    connect,
    disconnect,
    sendMessage,
    clearMessages,
    reconnect,
    authenticateAccount,
    updateAccounts,
    clearMessageQueue
  };
}