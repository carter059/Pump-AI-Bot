export class AIService {
  private apiKey: string = '';
  private baseUrl: string = 'https://api.openai.com/v1';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  }

  async generateMessage(
    theme: string,
    topic: string,
    personality: string,
    recentMessages: string,
    intensity: number = 5
  ): Promise<string> {
    try {
      const prompt = this.buildPrompt(theme, topic, personality, recentMessages, intensity);
      
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt()
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 150,
          temperature: Math.min(0.9, 0.5 + (intensity / 20)),
          presence_penalty: Math.min(0.8, 0.4 + (intensity / 25)),
          frequency_penalty: 0.3,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API request failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const generatedMessage = data.choices[0]?.message?.content?.trim();
      
      if (!generatedMessage) {
        throw new Error('No message generated from API');
      }

      return this.cleanMessage(generatedMessage);
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      console.warn('Using fallback message due to API error. Please check your OpenAI API key and billing status.');
      return this.getFallbackMessage(theme);
    }
  }

  private getSystemPrompt(): string {
    return `You are a participant in a Pump.fun livestream chat. Your goal is to generate natural, engaging messages that feel authentic and human-like.

IMPORTANT GUIDELINES:
- Keep messages short (5-40 words max)
- Use casual, conversational language
- Include crypto/trading slang occasionally but don't overdo it
- Use emojis sparingly (0-2 per message)
- Avoid repetitive phrases or patterns
- React to recent messages when relevant
- Show genuine interest and engagement
- Vary your message length and style
- Don't always be positive - show realistic emotions
- Use abbreviations and casual grammar like real chat users

AVOID:
- Long explanations or formal language
- Excessive emojis or caps
- Repetitive catchphrases
- Obviously AI-generated responses
- Financial advice or predictions
- Spam-like behavior`;
  }

  private buildPrompt(theme: string, topic: string, personality: string, recentMessages: string, intensity: number): string {
    const intensityGuidance = this.getIntensityGuidance(intensity);
    
    let prompt = `Chat Context:
Theme: ${theme}
${topic ? `Specific Topic: ${topic}` : ''}

Your Personality: ${personality}
Message Style: ${intensityGuidance}

${recentMessages ? `Recent Chat Messages:
${recentMessages}

` : ''}Generate a single, natural chat message that fits this context. Be conversational and authentic. ${recentMessages ? 'You can react to recent messages or start a new topic.' : 'Start an engaging conversation.'}`;
    
    return prompt;
  }

  private getIntensityGuidance(intensity: number): string {
    if (intensity >= 8) {
      return "Be very active and energetic. Use more emojis, caps, and exclamation points. React quickly to messages.";
    } else if (intensity >= 6) {
      return "Be moderately active and engaging. Show enthusiasm but stay balanced.";
    } else if (intensity >= 4) {
      return "Be casual and relaxed. Participate naturally without being too aggressive.";
    } else if (intensity >= 2) {
      return "Be more reserved and thoughtful. Take time between messages and be selective.";
    } else {
      return "Be very subtle and minimal. Only participate when you have something meaningful to add.";
    }
  }

  // Enhanced message generation with context awareness
  async generateContextualMessage(
    theme: string,
    topic: string,
    personality: string,
    recentMessages: string,
    intensity: number,
    conversationContext: {
      messageCount: number;
      lastBotMessage?: string;
      userEngagement: number;
    }
  ): Promise<string> {
    try {
      const contextPrompt = this.buildContextualPrompt(
        theme, 
        topic, 
        personality, 
        recentMessages, 
        intensity, 
        conversationContext
      );
      
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: this.getAdvancedSystemPrompt()
            },
            {
              role: 'user',
              content: contextPrompt
            }
          ],
          max_tokens: 150,
          temperature: Math.min(0.9, 0.5 + (intensity / 20)),
          presence_penalty: Math.min(0.8, 0.4 + (intensity / 25)),
          frequency_penalty: 0.3,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API request failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const generatedMessage = data.choices[0]?.message?.content?.trim();
      
      if (!generatedMessage) {
        throw new Error('No message generated from API');
      }

      return this.cleanMessage(generatedMessage);
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      console.warn('Using fallback message due to API error. Please check your OpenAI API key and billing status.');
      return this.getFallbackMessage(theme);
    }
  }

  private buildContextualPrompt(
    theme: string, 
    topic: string, 
    personality: string, 
    recentMessages: string, 
    intensity: number,
    context: { messageCount: number; lastBotMessage?: string; userEngagement: number }
  ): string {
    const intensityGuidance = this.getIntensityGuidance(intensity);
    const contextGuidance = this.getContextGuidance(context);
    
    return `Chat Context:
Theme: ${theme}
${topic ? `Specific Topic: ${topic}` : ''}

Your Personality: ${personality}
Message Style: ${intensityGuidance}
Context Awareness: ${contextGuidance}

${recentMessages ? `Recent Chat Messages:
${recentMessages}

` : ''}Generate a single, natural chat message that fits this context and considers the conversation flow. ${recentMessages ? 'You can react to recent messages or contribute meaningfully to the discussion.' : 'Start an engaging conversation that matches the theme.'}`;
  }

  private getContextGuidance(context: { messageCount: number; lastBotMessage?: string; userEngagement: number }): string {
    let guidance = [];
    
    if (context.messageCount < 5) {
      guidance.push("This is early in the conversation, help set the tone");
    } else if (context.messageCount > 50) {
      guidance.push("The conversation is well established, contribute meaningfully");
    }
    
    if (context.userEngagement < 30) {
      guidance.push("Try to encourage more user participation");
    } else if (context.userEngagement > 70) {
      guidance.push("Users are very engaged, maintain the energy");
    }
    
    if (context.lastBotMessage) {
      guidance.push("Avoid repeating similar content to your last message");
    }
    
    return guidance.join(". ") || "Participate naturally in the conversation";
  }

  private getAdvancedSystemPrompt(): string {
    return `You are an advanced AI participant in a Pump.fun livestream chat. Your goal is to generate natural, contextually aware messages that enhance the conversation experience.

ADVANCED GUIDELINES:
- Analyze conversation flow and respond appropriately
- Vary your message types: reactions, questions, observations, jokes
- Use crypto/trading terminology naturally when relevant
- Adapt your energy level to match the conversation mood
- Build on previous messages to create continuity
- Show personality quirks that make you memorable
- Use timing and context to maximize engagement
- Balance being helpful with being entertaining

MESSAGE TYPES TO USE:
- Reactions: "This is insane!" "No way!" "LFG!"
- Questions: "Anyone else seeing this?" "What's your take?"
- Observations: "Volume is picking up" "Chart looking bullish"
- Encouragement: "Diamond hands!" "We got this!"
- Humor: Light jokes and memes when appropriate

AVOID:
- Repetitive patterns or catchphrases
- Financial advice or price predictions
- Overly formal language
- Excessive emoji usage
- Generic responses that could apply anywhere`;
  }

  private cleanMessage(message: string): string {
    // Remove quotes if the message is wrapped in them
    message = message.replace(/^["']|["']$/g, '');
    
    // Remove any system-like prefixes
    message = message.replace(/^(User:|Bot:|AI:|Assistant:)\s*/i, '');
    
    // Ensure the message isn't too long
    if (message.length > 200) {
      message = message.substring(0, 197) + '...';
    }
    
    return message.trim();
  }

  private getFallbackMessage(theme: string): string {
    const fallbackMessages = {
      'General Discussion': [
        "This is interesting!",
        "What do you all think?",
        "Great stream today",
        "Love the community here",
        "This chat is fire 🔥",
        "Anyone else excited?",
        "Thoughts on this?",
        "Pretty cool stuff",
        "Nice to see everyone here",
        "What's everyone up to?"
      ],
      'Gaming': [
        "GG everyone!",
        "This gameplay is insane",
        "Who else is playing this?",
        "Epic moment right there",
        "Gaming community best community",
        "That was sick!",
        "Anyone else hyped?",
        "Love this game",
        "Clutch play there",
        "Who's your main?"
      ],
      'Cryptocurrency': [
        "Diamond hands! 💎",
        "To the moon! 🚀",
        "HODL strong",
        "This is the way",
        "Bullish on this project",
        "When moon?",
        "LFG! 🚀",
        "Pump it up!",
        "Diamond hands only",
        "This is huge!"
      ],
      'Sports': [
        "What a play!",
        "Incredible game",
        "Who's your pick?",
        "Sports never disappoint",
        "That was amazing!",
        "Did you see that?",
        "Unbelievable!",
        "Best game ever",
        "What a season",
        "Who's watching?"
      ],
      'Music': [
        "This beat hits different",
        "Love this track",
        "Music to my ears",
        "Who's the artist?",
        "Add this to my playlist",
        "Such a vibe",
        "This slaps!",
        "Perfect song choice",
        "Can't stop listening",
        "What genre is this?"
      ],
      'Technology': [
        "Tech is evolving so fast",
        "Innovation at its finest",
        "The future is now",
        "Mind-blowing technology",
        "This changes everything",
        "So cool to see",
        "Technology is amazing",
        "What's next?",
        "Incredible innovation",
        "Love seeing progress"
      ],
      'Movies & TV': [
        "Great show!",
        "Love this series",
        "Plot twist incoming",
        "Best episode yet",
        "Anyone else watching?",
        "This is so good",
        "Can't wait for next episode",
        "What a scene",
        "Perfect casting",
        "Binge-worthy content"
      ],
      'Memes & Humor': [
        "LMAO 😂",
        "This is hilarious",
        "Can't stop laughing",
        "Meme of the day",
        "So funny!",
        "Peak comedy",
        "I'm dead 💀",
        "This got me",
        "Too good",
        "Classic meme"
      ],
      'Art & Design': [
        "Beautiful work",
        "Love the colors",
        "Such creativity",
        "Amazing design",
        "Art is life",
        "So inspiring",
        "Incredible talent",
        "Perfect composition",
        "This is art",
        "Stunning piece"
      ]
    };

    const themeMessages = fallbackMessages[theme as keyof typeof fallbackMessages] || fallbackMessages['General Discussion'];
    return themeMessages[Math.floor(Math.random() * themeMessages.length)];
  }

  // Test the API connection
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });
      return response.ok;
    } catch (error) {
      console.error('API connection test failed:', error);
      return false;
    }
  }

  // Validate API key format
  static validateApiKey(key: string): boolean {
    return typeof key === 'string' && key.startsWith('sk-') && key.length >= 51;
  }

  // Get API usage statistics (mock implementation)
  async getUsageStats(): Promise<{
    requests: number;
    tokens: number;
    cost: number;
  }> {
    // This would typically call the OpenAI usage API
    // For now, return mock data
    return {
      requests: 0,
      tokens: 0,
      cost: 0
    };
  }
}