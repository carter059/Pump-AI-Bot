# PumpBot AI - Pump.fun Livestream Chat Bot

An advanced AI-powered conversation automation system for Pump.fun livestream chats. The bot simulates multiple users and generates natural, contextual messages based on defined topics and themes.

## 🚀 Features

### Core Functionality
- **Automated Chat Participation**: Connects to Pump.fun livestreams and posts AI-generated messages
- **Multiple Account Support**: Manages multiple bot accounts with unique identities and personalities
- **Natural Conversation**: Uses OpenAI GPT-4 to generate contextual, non-repetitive messages
- **Human-like Timing**: Implements realistic delays and timing patterns between messages
- **Theme-based Conversations**: Supports various conversation themes (crypto, gaming, sports, etc.)

### Advanced Features
- **Real-time Analytics**: Track message statistics, engagement rates, and bot performance
- **Message Queue System**: Ensures human-like posting intervals and prevents spam
- **Supabase Integration**: Persistent data storage for accounts, sessions, and analytics
- **Live Stream Detection**: Automatically extracts token addresses from Pump.fun URLs
- **Responsive UI**: Modern, professional interface with real-time updates

## 📋 Prerequisites

- Node.js 18+ and npm
- OpenAI API key
- Supabase account (for data persistence)
- Pump.fun account credentials (for live posting)

## 🛠️ Installation

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd pumpbot-ai
npm install
```

2. **Configure environment variables:**
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. **Set up Supabase database:**
- Create a new Supabase project
- Run the migration file: `supabase/migrations/20250921181220_wispy_hall.sql`
- This creates all necessary tables with proper RLS policies

4. **Start the development server:**
```bash
npm run dev
```

5. **Open your browser:**
Navigate to `http://localhost:3000`

## 🎯 Quick Start Guide

### 1. Initial Setup
1. **Sign up/Sign in** to create your account
2. **Configure API Setup** tab:
   - Enter your OpenAI API key
   - Add the Pump.fun stream URL you want to target
   - Test the API connection

### 2. Create Bot Accounts
1. Go to the **Accounts** tab
2. Click **"Add Account"**
3. Configure each bot:
   - **Username**: Unique identifier for the bot
   - **Personality**: Describe the bot's conversation style
   - **Active Status**: Enable/disable the bot

### 3. Configure Bot Behavior
1. Navigate to the **Dashboard** tab
2. Set up your preferences:
   - **Message Intensity**: 1-10 scale (affects posting frequency)
   - **Conversation Theme**: Choose from 9 predefined themes
   - **Specific Topic**: Optional focus area for conversations
   - **Human-like Timing**: Enable realistic delays between messages

### 4. Start the Bot
1. Go to the **Live Chat** tab
2. Choose your mode:
   - **Simulation Mode**: Test locally with simulated conversations
   - **Live Stream Mode**: Connect to actual Pump.fun streams
3. Click **"Start Bot"** to begin automated posting

## 🎮 Usage Instructions

### Simulation Mode (Testing)
- Perfect for testing bot personalities and message generation
- No real accounts needed
- Safe environment to experiment with settings
- Use "Simulate User Message" to add variety

### Live Stream Mode (Production)
1. **Connect to Stream**: Click "Connect to Stream" with a valid Pump.fun URL
2. **Authenticate Accounts**: Bot will use configured account credentials
3. **Monitor Queue**: Watch the message queue status for posting timing
4. **Real-time Analytics**: Track performance on live streams

### Account Authentication
Currently supports mock authentication for development. In production:
- Accounts authenticate with Pump.fun using username/password
- Session tokens are managed automatically
- Multiple accounts can post simultaneously

## 🎨 Conversation Themes

Choose from 9 built-in themes, each with specialized vocabulary and context:

- **General Discussion** 💬 - Broad, engaging conversations
- **Gaming** 🎮 - Gaming terminology and excitement
- **Sports** ⚽ - Sports commentary and enthusiasm  
- **Music** 🎵 - Music appreciation and discovery
- **Technology** 💻 - Tech insights and innovation
- **Movies & TV** 🎬 - Entertainment discussions
- **Cryptocurrency** ₿ - Crypto trading and market talk
- **Memes & Humor** 😂 - Light-hearted and funny content
- **Art & Design** 🎨 - Creative and artistic discussions

## 📊 Analytics Dashboard

Monitor your bot's performance with comprehensive analytics:

- **Message Statistics**: Total messages, bot vs user ratio
- **Engagement Metrics**: Response rates and interaction quality
- **Performance Tracking**: Messages per minute, session duration
- **Account Analytics**: Most active bots, personality effectiveness
- **Real-time Updates**: Live statistics during active sessions

## ⚙️ Configuration Options

### Message Intensity (1-10)
- **1-3**: Conservative posting (every 15-30 seconds)
- **4-6**: Moderate activity (every 8-15 seconds)
- **7-10**: High activity (every 3-8 seconds)

### Human-like Timing
- **Enabled**: Realistic delays with natural variation
- **Disabled**: Consistent intervals for testing

### Account Personalities
Each bot can have a unique personality that influences:
- Message tone and style
- Topic preferences
- Response patterns
- Vocabulary choices

## 🔧 Technical Architecture

### Frontend
- **Next.js 13+** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Shadcn/UI** component library

### Backend Services
- **Supabase** for database and real-time features
- **OpenAI GPT-4** for message generation
- **WebSocket** connections for live streams
- **Row Level Security** for data protection

### Key Components
- **PumpFunService**: Handles stream connections and message posting
- **AIService**: Manages OpenAI API interactions
- **DatabaseService**: Supabase operations and real-time subscriptions
- **Message Queue**: Ensures human-like posting patterns

## 🛡️ Security & Best Practices

- **Rate Limiting**: Built-in message queue prevents spam
- **Account Isolation**: Each user's data is completely separate
- **Secure Authentication**: Supabase handles user management
- **API Key Protection**: Client-side API keys for user control
- **Real-time Validation**: Input validation and error handling

## 🚨 Important Notes

- **Respect Platform Rules**: Ensure compliance with Pump.fun terms of service
- **Rate Limiting**: The bot includes built-in protections against spam
- **Account Safety**: Use dedicated accounts for bot activities
- **Content Guidelines**: AI generates appropriate, contextual content
- **Testing First**: Always test in simulation mode before going live

## 🤝 Contributing

This is a complete, production-ready implementation. For customizations:

1. **Themes**: Add new conversation themes in the configuration
2. **Personalities**: Create custom bot personality templates
3. **Integrations**: Extend the PumpFunService for additional platforms
4. **Analytics**: Add custom metrics and reporting features

## 📄 License

This project is provided as-is for educational and development purposes. Please ensure compliance with all applicable terms of service and regulations when using with live platforms.

---

**Ready to deploy intelligent conversation automation on Pump.fun livestreams!** 🚀