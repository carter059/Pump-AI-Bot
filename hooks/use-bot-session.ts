import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { DatabaseService } from '@/lib/database-service';
import { toast } from 'sonner';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export function useBotSession() {
  const [isRunning, setIsRunning] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [streamUrl, setStreamUrl] = useState('');
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const loadActiveSession = useCallback(async () => {
    if (!user) return;
    
    try {
      const activeSession = await DatabaseService.getActiveSession(user.id);
      if (activeSession) {
        setCurrentSessionId(activeSession.id);
        setStreamUrl(activeSession.stream_url);
        setSessionStartTime(new Date(activeSession.started_at));
        // Do not auto-start bot on reload; require explicit Start action
        setIsRunning(false);
        setConnectionStatus('disconnected');
      }
    } catch (error) {
      console.error('Failed to load active session:', error);
    }
  }, [user]);

  const startBot = useCallback(async (config: { theme: string; topic: string; intensity: number; humanTiming: boolean }) => {
    setError(null);
    
    if (!user) {
      throw new Error('Please sign in to start the bot');
    }
    
    const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    if (!apiKey || !apiKey.startsWith('sk-') || apiKey.length < 20) {
      throw new Error('Invalid or missing OpenAI API key in environment variables');
    }
    if (!streamUrl) {
      throw new Error('Please enter a Pump.fun stream URL');
    }
    
    setConnectionStatus('connecting');
    
    try {
      // Validate stream URL
      try {
        const url = new URL(streamUrl);
        if (!url.hostname.includes('pump.fun') && !url.hostname.includes('localhost')) {
          throw new Error('Invalid Pump.fun stream URL');
        }
      } catch {
        throw new Error('Invalid stream URL format');
      }
      
      // Simulate connection delay with actual validation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create new session in database
      const session = await DatabaseService.createChatSession({
        user_id: user.id,
        stream_url: streamUrl,
        theme: config.theme,
        topic: config.topic || null,
        intensity: config.intensity,
        human_timing: config.humanTiming,
        status: 'active'
      });
      
      setCurrentSessionId(session.id);
      setConnectionStatus('connected');
      setIsRunning(true);
      setSessionStartTime(new Date(session.started_at));
      toast.success('Bot session started successfully');
    } catch (error) {
      setConnectionStatus('disconnected');
      setError(error instanceof Error ? error.message : 'Connection failed');
      toast.error(error instanceof Error ? error.message : 'Failed to start bot session');
      throw error;
    }
  }, [streamUrl, user]);

  const stopBot = useCallback(async () => {
    if (currentSessionId) {
      try {
        await DatabaseService.updateChatSession(currentSessionId, {
          status: 'completed',
          ended_at: new Date().toISOString()
        });
        toast.success('Bot session stopped');
      } catch (error) {
        console.error('Failed to update session status:', error);
        toast.error('Failed to update session status');
      }
    }
    
    setCurrentSessionId(null);
    setIsRunning(false);
    setConnectionStatus('disconnected');
    setSessionStartTime(null);
    setError(null);
  }, [currentSessionId]);

  const updateStreamUrl = useCallback((url: string) => {
    setStreamUrl(url);
    setError(null);
  }, []);

  const updateOpenaiKey = useCallback((key: string) => {
    setError(null);
  }, []);

  const resetSession = useCallback(() => {
    setCurrentSessionId(null);
    setIsRunning(false);
    setConnectionStatus('disconnected');
    setSessionStartTime(null);
    setError(null);
  }, []);

  return {
    isRunning,
    connectionStatus,
    streamUrl,
    sessionStartTime,
    currentSessionId,
    error,
    startBot,
    stopBot,
    updateStreamUrl,
    updateOpenaiKey,
    resetSession,
    loadActiveSession
  };
}