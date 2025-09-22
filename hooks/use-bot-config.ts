import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { DatabaseService } from '@/lib/database-service';
import { toast } from 'sonner';

export interface BotAccount {
  id: string;
  username: string;
  personality: string;
  active: boolean;
  avatar?: string;
}

export interface BotConfig {
  topic: string;
  theme: string;
  intensity: number;
  humanTiming: boolean;
  accounts: BotAccount[];
}

const initialConfig: BotConfig = {
  topic: '',
  theme: 'General Discussion',
  intensity: 5,
  humanTiming: true,
  accounts: []
};

export function useBotConfig() {
  const [config, setConfig] = useState<BotConfig>(initialConfig);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load bot accounts from database
  useEffect(() => {
    if (user) {
      loadBotAccounts();
    }
  }, [user]);

  const loadBotAccounts = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const accounts = await DatabaseService.getBotAccounts(user.id);
      setConfig(prev => ({ 
        ...prev, 
        accounts: accounts.map(acc => ({
          id: acc.id,
          username: acc.username,
          personality: acc.personality,
          active: acc.active,
          avatar: acc.avatar_url || undefined
        }))
      }));
    } catch (error) {
      console.error('Failed to load bot accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = useCallback((updates: Partial<BotConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);

  const updateAccounts = useCallback((accounts: BotAccount[]) => {
    setConfig(prev => ({ ...prev, accounts }));
  }, []);

  const addAccount = useCallback(async (account: Omit<BotAccount, 'id'>) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const newAccount = await DatabaseService.createBotAccount({
        user_id: user.id,
        username: account.username,
        personality: account.personality,
        active: account.active,
        avatar_url: account.avatar || null
      });
      
      const botAccount: BotAccount = {
        id: newAccount.id,
        username: newAccount.username,
        personality: newAccount.personality,
        active: newAccount.active,
        avatar: newAccount.avatar_url || undefined
      };
      
      setConfig(prev => ({ ...prev, accounts: [...prev.accounts, botAccount] }));
      toast.success('Bot account created successfully');
    } catch (error) {
      console.error('Failed to create bot account:', error);
      toast.error('Failed to create bot account');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const removeAccount = useCallback(async (id: string) => {
    try {
      await DatabaseService.deleteBotAccount(id);
      setConfig(prev => ({
        ...prev,
        accounts: prev.accounts.filter(acc => acc.id !== id)
      }));
      toast.success('Bot account deleted');
    } catch (error) {
      console.error('Failed to delete bot account:', error);
      toast.error('Failed to delete bot account');
      throw error;
    }
  }, []);

  const toggleAccount = useCallback(async (id: string) => {
    const account = config.accounts.find(acc => acc.id === id);
    if (!account) return;
    
    try {
      await DatabaseService.updateBotAccount(id, { active: !account.active });
      setConfig(prev => ({
        ...prev,
        accounts: prev.accounts.map(acc =>
          acc.id === id ? { ...acc, active: !acc.active } : acc
        )
      }));
      toast.success(`Bot account ${!account.active ? 'activated' : 'deactivated'}`);
    } catch (error) {
      console.error('Failed to toggle bot account:', error);
      toast.error('Failed to update bot account');
      throw error;
    }
  }, [config.accounts]);

  const updateAccount = useCallback(async (id: string, updates: Partial<BotAccount>) => {
    try {
      await DatabaseService.updateBotAccount(id, {
        username: updates.username,
        personality: updates.personality,
        active: updates.active,
        avatar_url: updates.avatar || null
      });
      
      setConfig(prev => ({
        ...prev,
        accounts: prev.accounts.map(acc =>
          acc.id === id ? { ...acc, ...updates } : acc
        )
      }));
      toast.success('Bot account updated');
    } catch (error) {
      console.error('Failed to update bot account:', error);
      toast.error('Failed to update bot account');
      throw error;
    }
  }, []);

  return {
    config,
    loading,
    updateConfig,
    updateAccounts,
    addAccount,
    removeAccount,
    toggleAccount,
    updateAccount,
    loadBotAccounts
  };
}