/*
  # PumpBot AI Database Schema

  1. New Tables
    - `bot_accounts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `username` (text, unique per user)
      - `personality` (text)
      - `active` (boolean)
      - `avatar_url` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `chat_sessions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `stream_url` (text)
      - `theme` (text)
      - `topic` (text, optional)
      - `intensity` (integer)
      - `human_timing` (boolean)
      - `started_at` (timestamp)
      - `ended_at` (timestamp, optional)
      - `status` (text)
    
    - `chat_messages`
      - `id` (uuid, primary key)
      - `session_id` (uuid, references chat_sessions)
      - `username` (text)
      - `message` (text)
      - `is_bot` (boolean)
      - `bot_account_id` (uuid, optional, references bot_accounts)
      - `timestamp` (timestamp)
      - `message_length` (integer)
    
    - `session_analytics`
      - `id` (uuid, primary key)
      - `session_id` (uuid, references chat_sessions)
      - `total_messages` (integer)
      - `bot_messages` (integer)
      - `user_messages` (integer)
      - `messages_per_minute` (decimal)
      - `engagement_rate` (decimal)
      - `avg_message_length` (decimal)
      - `most_active_bot` (text)
      - `session_duration_minutes` (decimal)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for reading/writing based on user ownership

  3. Indexes
    - Add indexes for frequently queried columns
    - Optimize for real-time queries and analytics
*/

-- Create bot_accounts table
CREATE TABLE IF NOT EXISTS bot_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  username text NOT NULL,
  personality text NOT NULL DEFAULT 'Friendly and engaging chat participant',
  active boolean DEFAULT true,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, username)
);

-- Create chat_sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  stream_url text NOT NULL,
  theme text NOT NULL DEFAULT 'General Discussion',
  topic text,
  intensity integer DEFAULT 5 CHECK (intensity >= 1 AND intensity <= 10),
  human_timing boolean DEFAULT true,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'error'))
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
  username text NOT NULL,
  message text NOT NULL,
  is_bot boolean DEFAULT false,
  bot_account_id uuid REFERENCES bot_accounts(id) ON DELETE SET NULL,
  timestamp timestamptz DEFAULT now(),
  message_length integer GENERATED ALWAYS AS (length(message)) STORED
);

-- Create session_analytics table
CREATE TABLE IF NOT EXISTS session_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL UNIQUE,
  total_messages integer DEFAULT 0,
  bot_messages integer DEFAULT 0,
  user_messages integer DEFAULT 0,
  messages_per_minute decimal DEFAULT 0,
  engagement_rate decimal DEFAULT 0,
  avg_message_length decimal DEFAULT 0,
  most_active_bot text,
  session_duration_minutes decimal DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE bot_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_analytics ENABLE ROW LEVEL SECURITY;

-- Create policies for bot_accounts
CREATE POLICY "Users can manage their own bot accounts"
  ON bot_accounts
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policies for chat_sessions
CREATE POLICY "Users can manage their own chat sessions"
  ON chat_sessions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create policies for chat_messages
CREATE POLICY "Users can manage messages from their sessions"
  ON chat_messages
  FOR ALL
  TO authenticated
  USING (
    session_id IN (
      SELECT id FROM chat_sessions WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    session_id IN (
      SELECT id FROM chat_sessions WHERE user_id = auth.uid()
    )
  );

-- Create policies for session_analytics
CREATE POLICY "Users can view analytics for their sessions"
  ON session_analytics
  FOR ALL
  TO authenticated
  USING (
    session_id IN (
      SELECT id FROM chat_sessions WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    session_id IN (
      SELECT id FROM chat_sessions WHERE user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bot_accounts_user_id ON bot_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_bot_accounts_active ON bot_accounts(user_id, active);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_timestamp ON chat_messages(session_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_chat_messages_is_bot ON chat_messages(session_id, is_bot);
CREATE INDEX IF NOT EXISTS idx_session_analytics_session_id ON session_analytics(session_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_bot_accounts_updated_at
  BEFORE UPDATE ON bot_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_session_analytics_updated_at
  BEFORE UPDATE ON session_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically create analytics record
CREATE OR REPLACE FUNCTION create_session_analytics()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO session_analytics (session_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to auto-create analytics
CREATE TRIGGER create_session_analytics_trigger
  AFTER INSERT ON chat_sessions
  FOR EACH ROW
  EXECUTE FUNCTION create_session_analytics();

-- Create function to update analytics in real-time
CREATE OR REPLACE FUNCTION update_session_analytics()
RETURNS TRIGGER AS $$
DECLARE
  session_start timestamptz;
  duration_minutes decimal;
BEGIN
  -- Get session start time
  SELECT started_at INTO session_start
  FROM chat_sessions
  WHERE id = NEW.session_id;

  -- Calculate duration
  duration_minutes := EXTRACT(EPOCH FROM (now() - session_start)) / 60.0;

  -- Update analytics
  UPDATE session_analytics
  SET
    total_messages = (
      SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id
    ),
    bot_messages = (
      SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id AND is_bot = true
    ),
    user_messages = (
      SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id AND is_bot = false
    ),
    messages_per_minute = CASE
      WHEN duration_minutes > 0 THEN
        (SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id) / duration_minutes
      ELSE 0
    END,
    engagement_rate = CASE
      WHEN (SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id) > 0 THEN
        (SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id AND is_bot = true) * 100.0 /
        (SELECT COUNT(*) FROM chat_messages WHERE session_id = NEW.session_id)
      ELSE 0
    END,
    avg_message_length = (
      SELECT AVG(message_length) FROM chat_messages WHERE session_id = NEW.session_id
    ),
    most_active_bot = (
      SELECT username
      FROM chat_messages
      WHERE session_id = NEW.session_id AND is_bot = true
      GROUP BY username
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ),
    session_duration_minutes = duration_minutes,
    updated_at = now()
  WHERE session_id = NEW.session_id;

  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to update analytics on new messages
CREATE TRIGGER update_session_analytics_trigger
  AFTER INSERT ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_session_analytics();