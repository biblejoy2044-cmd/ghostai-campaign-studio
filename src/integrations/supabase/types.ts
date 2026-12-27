export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          id: number
          name: string
          target: number
        }
        ComputedFields: never
        Insert: {
          id: number
          name: string
          target: number
        }
        Update: {
          id?: number
          name?: string
          target?: number
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          daily_limit: number
          send_interval: number
          theme: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_limit?: number
          send_interval?: number
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          daily_limit?: number
          send_interval?: number
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          country: string
          created_at: string
          id: string
          language: string
          name: string
          planned: number
          sender: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          id?: string
          language: string
          name: string
          planned: number
          sender?: string | null
          status?: string
          user_id: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          language?: string
          name?: string
          planned?: number
          sender?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          created_at: string
          error: string | null
          id: string
          language: string
          provider_message_id: string | null
          queue_id: string
          recipient: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          language: string
          provider_message_id?: string | null
          queue_id: string
          recipient: string
          status: string
          user_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          language?: string
          provider_message_id?: string | null
          queue_id?: string
          recipient?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "email_queue"
            referencedColumns: ["id"]
          },
        ]
      }
      email_queue: {
        Row: {
          attempts: number
          body: string
          campaign_id: string
          created_at: string
          id: string
          lead_id: string
          status: string
          subject: string
          translation_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          body: string
          campaign_id: string
          created_at?: string
          id?: string
          lead_id: string
          status?: string
          subject: string
          translation_id: string
          user_id: string
        }
        Update: {
          attempts?: number
          body?: string
          campaign_id?: string
          created_at?: string
          id?: string
          lead_id?: string
          status?: string
          subject?: string
          translation_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_queue_campaign_id_user_id_fkey"
            columns: ["campaign_id", "user_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "email_queue_lead_id_user_id_fkey"
            columns: ["lead_id", "user_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "email_queue_translation_id_fkey"
            columns: ["translation_id"]
            isOneToOne: false
            referencedRelation: "email_translations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      email_translations: {
        Row: {
          body: string
          created_at: string
          id: string
          language: string
          subject: string
          template_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          language: string
          subject: string
          template_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          language?: string
          subject?: string
          template_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_translations_template_id_user_id_fkey"
            columns: ["template_id", "user_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      leads: {
        Row: {
          company: string
          country: string
          created_at: string
          deleted_at: string | null
          email: string
          id: string
          language: string
          unsubscribed: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company: string
          country?: string
          created_at?: string
          deleted_at?: string | null
          email: string
          id?: string
          language?: string
          unsubscribed?: boolean
          user_id: string
        }
        Update: {
          company?: string
          country?: string
          created_at?: string
          deleted_at?: string | null
          email?: string
          id?: string
          language?: string
          unsubscribed?: boolean
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sale_history: {
        Row: {
          after_record: NonNullable<Json>
          before_record: Json | null
          created_at: string
          id: string
          sale_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          after_record: NonNullable<Json>
          before_record?: Json | null
          created_at?: string
          id?: string
          sale_id: string
          user_id: string
        }
        Update: {
          after_record?: NonNullable<Json>
          before_record?: Json | null
          created_at?: string
          id?: string
          sale_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_history_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          amount: number
          campaign_id: string | null
          company: string
          created_at: string
          id: string
          notes: string
          sale_date: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          campaign_id?: string | null
          company: string
          created_at?: string
          id?: string
          notes?: string
          sale_date: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          campaign_id?: string | null
          company?: string
          created_at?: string
          id?: string
          notes?: string
          sale_date?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_campaign_id_user_id_fkey"
            columns: ["campaign_id", "user_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      smtp_credentials: {
        Row: {
          created_at: string
          password_ciphertext: string
          sender: string
          smtp_host: string
          updated_at: string
          user_id: string
          username_ciphertext: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          password_ciphertext: string
          sender: string
          smtp_host: string
          updated_at?: string
          user_id: string
          username_ciphertext: string
          verified_at?: string
        }
        Update: {
          created_at?: string
          password_ciphertext?: string
          sender?: string
          smtp_host?: string
          updated_at?: string
          user_id?: string
          username_ciphertext?: string
          verified_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: number
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: number
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: number
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_ghost_email: { Args: { p_campaign: string }; Returns: Json }
      create_ghost_campaign: {
        Args: {
          p_country: string
          p_language: string
          p_leads: string[]
          p_name: string
          p_planned: number
          p_sender: string
          p_translation: string
        }
        Returns: string
      }
      create_ghost_template: {
        Args: {
          p_body: string
          p_language: string
          p_name: string
          p_subject: string
        }
        Returns: string
      }
      finish_ghost_email: {
        Args: {
          p_confirmation?: string
          p_id: string
          p_status: string
          p_user: string
        }
        Returns: undefined
      }
      ghost_dashboard: {
        Args: { end_date?: string; start_date?: string }
        Returns: Json
      }
      import_ghost_leads: { Args: { p_contacts: Json }; Returns: number }
      remove_ghost_lead: { Args: { p_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
