// Pump.fun API Configuration
// IMPORTANT: These are placeholder values for development
// Update with actual Pump.fun API endpoints when available

export interface PumpFunConfig {
  // WebSocket Configuration
  wsBaseUrl: string;
  wsPath: string;
  
  // REST API Configuration
  apiBaseUrl: string;
  apiVersion: string;
  
  // Authentication
  requiresAuth: boolean;
  authType: 'bearer' | 'api-key' | 'custom';
  
  // Message Format
  messageFormat: {
    type: string;
    usernameField: string;
    messageField: string;
    timestampField: string;
    userIdField?: string;
    avatarField?: string;
  };
  
  // Stream Info Format
  streamInfoFormat: {
    viewerCountField: string;
    titleField: string;
    isLiveField: string;
  };
}

// Default configuration - PLACEHOLDER VALUES FOR DEVELOPMENT
// Replace with actual Pump.fun API endpoints when documentation is available
export const PUMP_FUN_CONFIG: PumpFunConfig = {
  // WebSocket endpoints (PLACEHOLDER - NOT REAL ENDPOINTS)
  wsBaseUrl: 'wss://api.pump.fun', // Placeholder URL
  wsPath: '/ws/chat', // Placeholder path
  
  // REST API endpoints (PLACEHOLDER - NOT REAL ENDPOINTS)
  apiBaseUrl: 'https://api.pump.fun', // Placeholder URL
  apiVersion: 'v1', // Placeholder version
  
  // Authentication (PLACEHOLDER SETTINGS)
  requiresAuth: false, // Will need to be updated
  authType: 'bearer', // Will need to be updated
  
  // Message format (PLACEHOLDER - UPDATE WHEN REAL API IS AVAILABLE)
  messageFormat: {
    type: 'chat_message',
    usernameField: 'username',
    messageField: 'message',
    timestampField: 'timestamp',
    userIdField: 'userId',
    avatarField: 'avatar'
  },
  
  // Stream info format (PLACEHOLDER - UPDATE WHEN REAL API IS AVAILABLE)
  streamInfoFormat: {
    viewerCountField: 'viewers',
    titleField: 'title',
    isLiveField: 'isLive'
  }
};

// Placeholder URL constant for development mode detection
export const PLACEHOLDER_WS_BASE_URL = 'wss://api.pump.fun';

// URL patterns for extracting token addresses
export const URL_PATTERNS = {
  // Common Pump.fun URL patterns (UPDATE BASED ON ACTUAL URLS)
  tokenPatterns: [
    /pump\.fun\/([a-zA-Z0-9]{32,44})/, // Direct token address
    /pump\.fun\/coin\/([a-zA-Z0-9]{32,44})/, // Coin page
    /pump\.fun\/stream\/([a-zA-Z0-9]{32,44})/, // Stream page
    /pump\.fun\/token\/([a-zA-Z0-9]{32,44})/, // Token page
  ]
};

// Helper function to get nested object values
export function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Helper function to validate Solana address format
export function isValidSolanaAddress(address: string): boolean {
  // Basic Solana address validation
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
}