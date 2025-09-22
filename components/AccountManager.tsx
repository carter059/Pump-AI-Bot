"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Settings, Eye, EyeOff, Bot, Sparkles, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { GradientButton } from '@/components/ui/gradient-button';
import { AvatarCircle } from '@/components/ui/avatar-circle';
import { Button } from '@/components/ui/button';
import { useBotConfig } from '@/hooks/use-bot-config';
import { toast } from 'sonner';

interface AccountManagerProps {
  // Remove props since we'll use the hook directly
}

const defaultPersonalities = [
  "Enthusiastic gaming fan who loves discussing new releases and strategies",
  "Crypto enthusiast who's always optimistic about market trends",
  "Casual observer who asks thoughtful questions",
  "Memester who loves making jokes and keeping things light",
  "Tech-savvy user who shares interesting insights",
  "Sports fan who brings energy to any conversation",
  "Art lover who appreciates creative content",
  "Music enthusiast who knows all the latest tracks"
];

export function AccountManager({}: AccountManagerProps) {
  const { config, loading, addAccount, removeAccount, toggleAccount, updateAccount } = useBotConfig();
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [newAccount, setNewAccount] = useState({
    username: '',
    personality: '',
    active: true
  });

  const handleAddAccount = async () => {
    if (!newAccount.username.trim()) {
      toast.error('Please enter a username');
      return;
    }
    
    // Check for duplicate usernames
    if (config.accounts.some(acc => acc.username.toLowerCase() === newAccount.username.toLowerCase())) {
      toast.error('Username already exists');
      return;
    }

    try {
      await addAccount({
        username: newAccount.username,
        personality: newAccount.personality || defaultPersonalities[Math.floor(Math.random() * defaultPersonalities.length)],
        active: newAccount.active
      });
      
      setNewAccount({ username: '', personality: '', active: true });
      setIsAddingAccount(false);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleRemoveAccount = async (id: string) => {
    try {
      await removeAccount(id);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleToggleAccount = async (id: string) => {
    try {
      await toggleAccount(id);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleUpdateAccount = async (id: string, updates: any) => {
    try {
      await updateAccount(id, updates);
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const accounts = config.accounts;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="text-center py-16">
          <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/20 to-purple-500/20 w-fit mx-auto mb-4">
            <Bot className="w-8 h-8 text-violet-400 animate-pulse" />
          </div>
          <p className="text-slate-400">Loading bot accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
            Bot Accounts
          </h2>
          <p className="text-slate-400 mt-2">Manage your AI chat bot personalities and identities</p>
        </div>
        <GradientButton
          variant="primary"
          icon={Plus}
          onClick={() => setIsAddingAccount(true)}
          className="px-6 py-3"
        >
          Add Account
        </GradientButton>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total Accounts"
          value={accounts.length}
          icon={Users}
          iconColor="text-blue-400"
          iconBgColor="bg-gradient-to-r from-blue-500/20 to-cyan-500/20"
        />
        <StatCard
          title="Active Accounts"
          value={accounts.filter(acc => acc.active).length}
          icon={Eye}
          iconColor="text-green-400"
          iconBgColor="bg-gradient-to-r from-green-500/20 to-emerald-500/20"
        />
        <StatCard
          title="Inactive Accounts"
          value={accounts.filter(acc => !acc.active).length}
          icon={EyeOff}
          iconColor="text-slate-400"
          iconBgColor="bg-gradient-to-r from-slate-500/20 to-gray-500/20"
        />
        <StatCard
          title="Ready to Deploy"
          value={accounts.filter(acc => acc.active && acc.username && acc.personality).length}
          icon={Bot}
          iconColor="text-violet-400"
          iconBgColor="bg-gradient-to-r from-violet-500/20 to-purple-500/20"
        />
      </div>

      {/* Accounts List */}
      <div className="space-y-4">
        <AnimatePresence>
          {accounts.map((account, index) => (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-slate-700/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <AvatarCircle 
                        username={account.username} 
                        size="lg" 
                        colorIndex={index} 
                        isBot={true} 
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white text-lg">{account.username}</h3>
                          <StatusBadge status={account.active ? 'active' : 'inactive'} />
                        </div>
                        <p className="text-sm text-slate-400 max-w-2xl line-clamp-2 leading-relaxed">
                          {account.personality}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={account.active}
                          onCheckedChange={() => handleToggleAccount(account.id)}
                          className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-emerald-600"
                        />
                      </div>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="hover:bg-slate-800/50 rounded-xl p-3"
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-900/95 backdrop-blur-xl border-slate-800/50 shadow-2xl max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-xl text-white">Edit Account</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div className="space-y-2">
                              <Label htmlFor={`username-${account.id}`} className="text-sm font-medium text-slate-300">
                                Username
                              </Label>
                              <Input
                                id={`username-${account.id}`}
                                value={account.username}
                                onChange={(e) => handleUpdateAccount(account.id, { username: e.target.value })}
                                className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 rounded-xl"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`personality-${account.id}`} className="text-sm font-medium text-slate-300">
                                Personality
                              </Label>
                              <Textarea
                                id={`personality-${account.id}`}
                                value={account.personality}
                                onChange={(e) => handleUpdateAccount(account.id, { personality: e.target.value })}
                                className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 rounded-xl resize-none"
                                rows={4}
                              />
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveAccount(account.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-xl p-3"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Account Dialog */}
      <Dialog open={isAddingAccount} onOpenChange={setIsAddingAccount}>
        <DialogContent className="bg-slate-900/95 backdrop-blur-xl border-slate-800/50 shadow-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              Add New Bot Account
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="new-username" className="text-sm font-medium text-slate-300">
                Username
              </Label>
              <Input
                id="new-username"
                value={newAccount.username}
                onChange={(e) => setNewAccount(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Enter username..."
                className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="new-personality" className="text-sm font-medium text-slate-300">
                Personality (Optional)
              </Label>
              <Textarea
                id="new-personality"
                value={newAccount.personality}
                onChange={(e) => setNewAccount(prev => ({ ...prev, personality: e.target.value }))}
                placeholder="Describe this bot's personality and conversation style..."
                className="bg-slate-800/50 border-slate-700/50 focus:border-violet-500/50 rounded-xl resize-none"
                rows={4}
              />
              <p className="text-xs text-slate-500">
                Leave empty for a random personality from our curated list
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                  <Eye className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <Label htmlFor="new-active" className="text-sm font-medium text-slate-300">
                    Start as Active
                  </Label>
                  <p className="text-xs text-slate-500">Bot will be ready to participate immediately</p>
                </div>
              </div>
              <Switch
                id="new-active"
                checked={newAccount.active}
                onCheckedChange={(checked) => setNewAccount(prev => ({ ...prev, active: checked }))}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <GradientButton
                variant="primary"
                icon={Plus}
                onClick={handleAddAccount} 
                className="flex-1 py-3"
              >
                Add Account
              </GradientButton>
              <Button 
                variant="outline" 
                onClick={() => setIsAddingAccount(false)} 
                className="flex-1 border-slate-700/50 hover:bg-slate-800/50 rounded-xl py-3"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {accounts.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 max-w-md mx-auto">
            <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/20 to-purple-500/20 w-fit mx-auto mb-6">
              <Bot className="w-12 h-12 text-violet-400" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">No Bot Accounts Yet</h3>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Create your first AI bot account to start generating intelligent conversations in Pump.fun chats
            </p>
            <GradientButton
              variant="primary"
              icon={Plus}
              onClick={() => setIsAddingAccount(true)}
              className="px-8 py-3"
            >
              Create First Account
            </GradientButton>
          </div>
        </motion.div>
      )}
    </div>
  );
}