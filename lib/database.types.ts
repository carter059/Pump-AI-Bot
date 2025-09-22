export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      bot_accounts: {
        Row: {
          id: string
          user_id: string
          username: string
          personality: string
          active: boolean
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          username: string
          personality?: string
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          username?: string
          personality?: string
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_sessions: {
        Row: {
          id: string
          user_id: string
          stream_url: string
          theme: string
          topic: string | null
          intensity: number
          human_timing: boolean
          started_at: string
          ended_at: string | null
          status: string
        }
        Insert: {
          id?: string
          user_id: string
          stream_url: string
          theme?: string
          topic?: string | null
          intensity?: number
          human_timing?: boolean
          started_at?: string
          ended_at?: string | null
          status?: string
        }
        Update: {
          id?: string
          user_id?: string
          stream_url?: string
          theme?: string
          topic?: string | null
          intensity?: number
          human_timing?: boolean
          started_at?: string
          ended_at?: string | null
          status?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          session_id: string
          username: string
          message: string
          is_bot: boolean
          bot_account_id: string | null
          timestamp: string
          message_length: number
        }
        Insert: {
          id?: string
          session_id: string
          username: string
          message: string
          is_bot?: boolean
          bot_account_id?: string | null
          timestamp?: string
        }
        Update: {
          id?: string
          session_id?: string
          username?: string
          message?: string
          is_bot?: boolean
          bot_account_id?: string | null
          timestamp?: string
        }
      }
      session_analytics: {
        Row: {
          id: string
          session_id: string
          total_messages: number
          bot_messages: number
          user_messages: number
          messages_per_minute: number
          engagement_rate: number
          avg_message_length: number
          most_active_bot: string | null
          session_duration_minutes: number
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          total_messages?: number
          bot_messages?: number
          user_messages?: number
          messages_per_minute?: number
          engagement_rate?: number
          avg_message_length?: number
          most_active_bot?: string | null
          session_duration_minutes?: number
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          total_messages?: number
          bot_messages?: number
          user_messages?: number
          messages_per_minute?: number
          engagement_rate?: number
          avg_message_length?: number
          most_active_bot?: string | null
          session_duration_minutes?: number
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}