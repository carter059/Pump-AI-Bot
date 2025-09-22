import { supabase } from './supabase';
import { Database } from './database.types';

type BotAccount = Database['public']['Tables']['bot_accounts']['Row'];
type BotAccountInsert = Database['public']['Tables']['bot_accounts']['Insert'];
type BotAccountUpdate = Database['public']['Tables']['bot_accounts']['Update'];

type ChatSession = Database['public']['Tables']['chat_sessions']['Row'];
type ChatSessionInsert = Database['public']['Tables']['chat_sessions']['Insert'];
type ChatSessionUpdate = Database['public']['Tables']['chat_sessions']['Update'];

type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];
type ChatMessageInsert = Database['public']['Tables']['chat_messages']['Insert'];

type SessionAnalytics = Database['public']['Tables']['session_analytics']['Row'];

// Helper to avoid TS inferring `never` on Supabase generics in some setups
function fromTable<T extends keyof Database['public']['Tables']>(table: T) {
  return supabase.from(table as any) as any;
}

export class DatabaseService {
  // Bot Accounts
  static async getBotAccounts(userId: string): Promise<BotAccount[]> {
    const { data, error } = await supabase
      .from('bot_accounts' as const)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  static async createBotAccount(account: BotAccountInsert): Promise<BotAccount> {
    const { data, error } = await fromTable('bot_accounts')
      .insert(account)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateBotAccount(id: string, updates: BotAccountUpdate): Promise<BotAccount> {
    const { data, error } = await fromTable('bot_accounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteBotAccount(id: string): Promise<void> {
    const { error } = await supabase
      .from('bot_accounts' as const)
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Chat Sessions
  static async createChatSession(session: ChatSessionInsert): Promise<ChatSession> {
    const { data, error } = await fromTable('chat_sessions')
      .insert(session)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateChatSession(id: string, updates: ChatSessionUpdate): Promise<ChatSession> {
    const { data, error } = await fromTable('chat_sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async getChatSessions(userId: string): Promise<ChatSession[]> {
    const { data, error } = await supabase
      .from('chat_sessions' as const)
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async getActiveSession(userId: string): Promise<ChatSession | null> {
    const { data, error } = await supabase
      .from('chat_sessions' as const)
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  // Chat Messages
  static async addChatMessage(message: ChatMessageInsert): Promise<ChatMessage> {
    const { data, error } = await fromTable('chat_messages')
      .insert(message)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async getChatMessages(sessionId: string, limit: number = 100): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('chat_messages' as const)
      .select('*')
      .eq('session_id', sessionId)
      .order('timestamp', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  static async getRecentMessages(sessionId: string, count: number = 10): Promise<string> {
    const { data, error } = await supabase
      .from('chat_messages' as const)
      .select('username, message')
      .eq('session_id', sessionId)
      .order('timestamp', { ascending: false })
      .limit(count);

    if (error) throw error;
    
    const rows = (data ?? []) as Array<Pick<ChatMessage, 'username' | 'message'>>;
    return rows
      .reverse()
      .map(m => `${m.username}: ${m.message}`)
      .join('\n');
  }

  // Session Analytics
  static async getSessionAnalytics(sessionId: string): Promise<SessionAnalytics | null> {
    const { data, error } = await supabase
      .from('session_analytics' as const)
      .select('*')
      .eq('session_id', sessionId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async getAllSessionAnalytics(userId: string): Promise<(SessionAnalytics & { session: ChatSession })[]> {
    const { data, error } = await supabase
      .from('session_analytics' as const)
      .select(`
        *,
        session:chat_sessions(*)
      `)
      .eq('session.user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  // Real-time subscriptions
  static subscribeToMessages(sessionId: string, callback: (message: ChatMessage) => void) {
    return supabase
      .channel(`messages:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          callback(payload.new as ChatMessage);
        }
      )
      .subscribe();
  }

  static subscribeToAnalytics(sessionId: string, callback: (analytics: SessionAnalytics) => void) {
    return supabase
      .channel(`analytics:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'session_analytics',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          callback(payload.new as SessionAnalytics);
        }
      )
      .subscribe();
  }

  // Cleanup
  static async cleanupOldSessions(userId: string, daysOld: number = 30): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const { error } = await supabase
      .from('chat_sessions' as const)
      .delete()
      .eq('user_id', userId)
      .lt('started_at', cutoffDate.toISOString());

    if (error) throw error;
  }
}