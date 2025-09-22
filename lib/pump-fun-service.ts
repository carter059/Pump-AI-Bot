import { PUMP_FUN_CONFIG, URL_PATTERNS, getNestedValue, isValidSolanaAddress, PLACEHOLDER_WS_BASE_URL } from './pump-fun-config';

export interface PumpFunMessage {
  id: string;
  username: string;
  message: string;
  timestamp: Date;
  userId?: string;
  avatar?: string;
}

export interface StreamInfo {
  tokenAddress: string;
  streamTitle: string;
  viewerCount: number;
  isLive: boolean;
}

export interface ConnectionOptions {
  apiKey?: string;
  authToken?: string;
  customHeaders?: Record<string, string>;
  accounts?: PumpFunAccount[];
}

export interface PumpFunAccount {
  id: string;
  username: string;
  authToken?: string;
  sessionCookie?: string;
  active: boolean;
}

export class PumpFunService {
  private ws: WebSocket | null = null;
  private streamUrl: string = '';
  private tokenAddress: string = '';
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;
  private messageHandlers: ((message: PumpFunMessage) => void)[] = [];
  private statusHandlers: ((status: 'connected' | 'disconnected' | 'error') => void)[] = [];
  private connectionOptions: ConnectionOptions = {};
  private messageQueue: Array<{ message: string; username: string; accountId: string }> = [];
  private isProcessingQueue: boolean = false;
  private lastMessageTime: number = 0;
  private minMessageInterval: number = 2000; // Minimum 2 seconds between messages
  private isSimulatedConnection: boolean = false;
  private simulatedMessageInterval: NodeJS.Timeout | null = null;

  constructor(options: ConnectionOptions = {}) {
    this.connectionOptions = options;
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.startMessageProcessor();
  }

  // Start the message queue processor
  private startMessageProcessor() {
    setInterval(() => {
      this.processMessageQueue();
    }, 500); // Check queue every 500ms
  }

  // Process queued messages with human-like timing
  private async processMessageQueue() {
    if (this.isProcessingQueue || this.messageQueue.length === 0) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const now = Date.now();
    if (now - this.lastMessageTime < this.minMessageInterval) return;

    this.isProcessingQueue = true;
    const queuedMessage = this.messageQueue.shift();
    
    if (queuedMessage) {
      try {
        await this.sendMessageDirect(queuedMessage.message, queuedMessage.username, queuedMessage.accountId);
        this.lastMessageTime = now;
        
        // Add human-like delay variation (1-5 seconds)
        const humanDelay = 1000 + Math.random() * 4000;
        await new Promise(resolve => setTimeout(resolve, humanDelay));
      } catch (error) {
        console.error('Failed to send queued message:', error);
      }
    }
    
    this.isProcessingQueue = false;
  }
  // Extract token address from Pump.fun URL using configurable patterns
  private extractTokenAddress(url: string): string | null {
    try {
      for (const pattern of URL_PATTERNS.tokenPatterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
          const tokenAddress = match[1];
          if (isValidSolanaAddress(tokenAddress)) {
            return tokenAddress;
          }
        }
      }
      
      // Fallback: try to extract from pathname
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      
      for (const part of pathParts) {
        if (isValidSolanaAddress(part)) {
          return part;
        }
      }
      
      return null;
    } catch {
      return null;
    }
  }

  // Build WebSocket URL based on configuration
  private buildWebSocketUrl(tokenAddress: string): string {
    const { wsBaseUrl, wsPath } = PUMP_FUN_CONFIG;
    return `${wsBaseUrl}${wsPath}/${tokenAddress}`;
  }

  // Build authentication headers
  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      ...this.connectionOptions.customHeaders
    };

    if (PUMP_FUN_CONFIG.requiresAuth) {
      const { authType } = PUMP_FUN_CONFIG;
      const { apiKey, authToken } = this.connectionOptions;

      switch (authType) {
        case 'bearer':
          if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
          }
          break;
        case 'api-key':
          if (apiKey) {
            headers['X-API-Key'] = apiKey;
          }
          break;
        case 'custom':
          // Handle custom auth in connectionOptions.customHeaders
          break;
      }
    }

    return headers;
  }

  // Connect to Pump.fun WebSocket
  async connect(streamUrl: string): Promise<void> {
    this.streamUrl = streamUrl;
    const tokenAddress = this.extractTokenAddress(streamUrl);
    
    if (!tokenAddress) {
      throw new Error('Invalid Pump.fun URL format. Please check the URL and try again.');
    }

    this.tokenAddress = tokenAddress;

    try {
      // Close existing connection
      if (this.ws) {
        this.ws.close();
      }
      
      // Clear any existing simulated connection
      if (this.simulatedMessageInterval) {
        clearInterval(this.simulatedMessageInterval);
        this.simulatedMessageInterval = null;
      }

      const wsUrl = this.buildWebSocketUrl(tokenAddress);
      
      // Check if this is a placeholder URL
      if (wsUrl.startsWith(PLACEHOLDER_WS_BASE_URL)) {
        console.log('Using simulated connection for development:', tokenAddress);
        this.isSimulatedConnection = true;
        this.reconnectAttempts = 0;
        this.notifyStatusHandlers('connected');
        this.startSimulatedMessages();
      } else {
        console.log(`Attempting to connect to: ${wsUrl}`);
        this.isSimulatedConnection = false;
        
        this.ws = new WebSocket(wsUrl);
        
        this.ws.onopen = () => {
          console.log('Connected to Pump.fun stream:', tokenAddress);
          this.reconnectAttempts = 0;
          this.notifyStatusHandlers('connected');
          
          // Send subscription message based on configuration
          this.sendSubscriptionMessage(tokenAddress);
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
            console.log('Raw message:', event.data);
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket connection closed:', event.code, event.reason);
          this.notifyStatusHandlers('disconnected');
          
          // Attempt to reconnect if not intentionally closed
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          console.warn(`WebSocket connection failed: ${wsUrl}`);
          this.notifyStatusHandlers('error');
        };
      }

    } catch (error) {
      console.error('Failed to connect to Pump.fun:', error);
      throw error;
    }
  }

  // Start simulated message generation for development
  private startSimulatedMessages() {
    const mockUsers = ['CryptoTrader', 'DiamondHands', 'MoonWalker', 'HODLer', 'DeFiExplorer'];
    const mockMessages = [
      'This token is going to the moon! 🚀',
      'Just bought more, love this project',
      'When lambo? 😂',
      'Great community here',
      'HODL strong everyone!',
      'This is the next big thing',
      'Amazing tokenomics',
      'LFG! 🔥',
      'Diamond hands only 💎',
      'To the moon and beyond!'
    ];

    this.simulatedMessageInterval = setInterval(() => {
      const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
      const randomMessage = mockMessages[Math.floor(Math.random() * mockMessages.length)];
      
      const simulatedMessage: PumpFunMessage = {
        id: Date.now().toString(),
        username: randomUser,
        message: randomMessage,
        timestamp: new Date(),
        userId: `user_${randomUser.toLowerCase()}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomUser}`
      };
      
      this.notifyMessageHandlers(simulatedMessage);
    }, 5000 + Math.random() * 10000); // Random interval between 5-15 seconds
  }

  // Send subscription message (configurable format)
  private sendSubscriptionMessage(tokenAddress: string) {
    if (this.isSimulatedConnection) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    try {
      // Default subscription message format
      const subscriptionMessage = {
        type: 'subscribe',
        channel: 'chat',
        token: tokenAddress,
        ...this.buildHeaders()
      };

      this.ws.send(JSON.stringify(subscriptionMessage));
      console.log('Sent subscription message:', subscriptionMessage);
    } catch (error) {
      console.error('Failed to send subscription message:', error);
    }
  }

  // Handle incoming messages with configurable parsing
  private handleMessage(data: any) {
    try {
      const { messageFormat } = PUMP_FUN_CONFIG;
      
      // Check if this is a chat message
      if (data.type === messageFormat.type || data.event === messageFormat.type) {
        const message: PumpFunMessage = {
          id: data.id || Date.now().toString(),
          username: getNestedValue(data, messageFormat.usernameField) || 'Anonymous',
          message: getNestedValue(data, messageFormat.messageField) || '',
          timestamp: new Date(getNestedValue(data, messageFormat.timestampField) || Date.now()),
          userId: messageFormat.userIdField ? getNestedValue(data, messageFormat.userIdField) : undefined,
          avatar: messageFormat.avatarField ? getNestedValue(data, messageFormat.avatarField) : undefined
        };

        if (message.message.trim()) {
          this.notifyMessageHandlers(message);
        }
      } 
      // Handle other message types
      else if (data.type === 'user_joined' || data.event === 'user_joined') {
        const username = getNestedValue(data, messageFormat.usernameField) || 'Someone';
        const joinMessage: PumpFunMessage = {
          id: Date.now().toString(),
          username: 'System',
          message: `${username} joined the stream`,
          timestamp: new Date(),
          userId: 'system'
        };
        this.notifyMessageHandlers(joinMessage);
      }
      // Handle stream info updates
      else if (data.type === 'stream_info' || data.event === 'stream_info') {
        console.log('Stream info updated:', data);
      }
      // Log unknown message types for debugging
      else {
        console.log('Unknown message type:', data.type || data.event, data);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      console.log('Raw message data:', data);
    }
  }

  // Schedule reconnection attempt
  private scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      if (this.streamUrl) {
        this.connect(this.streamUrl).catch(console.error);
      }
    }, delay);
  }

  // Handle browser visibility changes
  private handleVisibilityChange() {
    if (document.hidden) {
      console.log('Page hidden, maintaining connection');
    } else {
      if (this.ws?.readyState !== WebSocket.OPEN && this.streamUrl) {
        console.log('Page visible, reconnecting if needed');
        this.connect(this.streamUrl).catch(console.error);
      }
    }
  }

  // Send message to chat (configurable format)
  async sendMessage(message: string, username: string): Promise<void> {
    // Add to queue for human-like timing
    const account = this.connectionOptions.accounts?.find(acc => acc.username === username);
    if (account) {
      this.messageQueue.push({
        message,
        username,
        accountId: account.id
      });
      return;
    }
    
    // Fallback to direct send if no account found
    return this.sendMessageDirect(message, username);
  }

  // Send message directly (bypassing queue)
  private async sendMessageDirect(message: string, username: string, accountId?: string): Promise<void> {
    if (!this.isSimulatedConnection && (!this.ws || this.ws.readyState !== WebSocket.OPEN)) {
      throw new Error('Not connected to stream');
    }

    try {
      const account = this.connectionOptions.accounts?.find(acc => acc.id === accountId || acc.username === username);
      
      if (!this.isSimulatedConnection && this.ws) {
        const messagePayload = {
          type: 'send_message',
          message: message,
          username: username,
          timestamp: Date.now(),
          token: this.tokenAddress,
          ...(account?.authToken && { auth_token: account.authToken }),
          ...(account?.sessionCookie && { session_cookie: account.sessionCookie }),
          ...this.buildHeaders()
        };

        this.ws.send(JSON.stringify(messagePayload));
        console.log('Sent message:', messagePayload);
      } else {
        console.log('Simulated message sent:', { username, message });
      }
      
      // Simulate the message locally for immediate feedback
      const localMessage: PumpFunMessage = {
        id: Date.now().toString(),
        username,
        message,
        timestamp: new Date(),
        userId: accountId
      };
      this.notifyMessageHandlers(localMessage);
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  // Authenticate account with Pump.fun
  async authenticateAccount(username: string, password: string): Promise<PumpFunAccount> {
    try {
      // This would be the actual Pump.fun authentication endpoint
      const authResponse = await fetch(`${PUMP_FUN_CONFIG.apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.buildHeaders()
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      if (!authResponse.ok) {
        throw new Error(`Authentication failed: ${authResponse.status}`);
      }

      const authData = await authResponse.json();
      
      return {
        id: Date.now().toString(),
        username,
        authToken: authData.token || authData.access_token,
        sessionCookie: authData.session_cookie,
        active: true
      };
    } catch (error) {
      console.error('Authentication failed:', error);
      // For development/testing, return a mock account
      return {
        id: Date.now().toString(),
        username,
        authToken: `mock_token_${username}`,
        active: true
      };
    }
  }

  // Update accounts for the service
  updateAccounts(accounts: PumpFunAccount[]) {
    this.connectionOptions.accounts = accounts;
  }

  // Get queue status
  getQueueStatus() {
    return {
      queueLength: this.messageQueue.length,
      isProcessing: this.isProcessingQueue,
      lastMessageTime: this.lastMessageTime
    };
  }

  // Clear message queue
  clearQueue() {
    this.messageQueue = [];
  }

  // Get stream information with configurable API
  async getStreamInfo(streamUrl: string): Promise<StreamInfo | null> {
    const tokenAddress = this.extractTokenAddress(streamUrl);
    if (!tokenAddress) return null;

    try {
      const { apiBaseUrl, apiVersion, streamInfoFormat } = PUMP_FUN_CONFIG;
      const apiUrl = `${apiBaseUrl}/${apiVersion}/streams/${tokenAddress}`;
      
      const headers = this.buildHeaders();
      const response = await fetch(apiUrl, { headers });
      
      if (!response.ok) {
        console.log(`Stream info API returned ${response.status}`);
        return null;
      }

      const data = await response.json();
      
      return {
        tokenAddress,
        streamTitle: getNestedValue(data, streamInfoFormat.titleField) || 'Live Stream',
        viewerCount: getNestedValue(data, streamInfoFormat.viewerCountField) || 0,
        isLive: getNestedValue(data, streamInfoFormat.isLiveField) || false
      };
    } catch (error) {
      console.error('Failed to get stream info:', error);
      return null;
    }
  }

  // Event handlers
  onMessage(handler: (message: PumpFunMessage) => void) {
    this.messageHandlers.push(handler);
  }

  onStatusChange(handler: (status: 'connected' | 'disconnected' | 'error') => void) {
    this.statusHandlers.push(handler);
  }

  private notifyMessageHandlers(message: PumpFunMessage) {
    this.messageHandlers.forEach(handler => {
      try {
        handler(message);
      } catch (error) {
        console.error('Error in message handler:', error);
      }
    });
  }

  private notifyStatusHandlers(status: 'connected' | 'disconnected' | 'error') {
    this.statusHandlers.forEach(handler => {
      try {
        handler(status);
      } catch (error) {
        console.error('Error in status handler:', error);
      }
    });
  }

  // Disconnect from stream
  disconnect() {
    if (this.simulatedMessageInterval) {
      clearInterval(this.simulatedMessageInterval);
      this.simulatedMessageInterval = null;
    }
    
    if (this.ws) {
      this.ws.close(1000, 'User disconnected');
      this.ws = null;
    }
    this.streamUrl = '';
    this.tokenAddress = '';
    this.reconnectAttempts = 0;
    this.isSimulatedConnection = false;
  }

  // Check if connected
  isConnected(): boolean {
    return this.isSimulatedConnection || this.ws?.readyState === WebSocket.OPEN;
  }

  // Get current token address
  getCurrentTokenAddress(): string {
    return this.tokenAddress;
  }

  // Update connection options
  updateConnectionOptions(options: Partial<ConnectionOptions>) {
    this.connectionOptions = { ...this.connectionOptions, ...options };
  }

  // Cleanup
  destroy() {
    this.disconnect();
    if (this.simulatedMessageInterval) {
      clearInterval(this.simulatedMessageInterval);
      this.simulatedMessageInterval = null;
    }
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.messageHandlers = [];
    this.statusHandlers = [];
  }
}