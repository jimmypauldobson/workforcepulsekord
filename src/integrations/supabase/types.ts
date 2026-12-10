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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      locations: {
        Row: {
          active: boolean
          address: string
          client: string | null
          created_at: string
          id: string
          lat: number | null
          lng: number | null
          name: string
          radius_m: number
          start_time: string
          type: string
        }
        Insert: {
          active?: boolean
          address?: string
          client?: string | null
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          radius_m?: number
          start_time?: string
          type: string
        }
        Update: {
          active?: boolean
          address?: string
          client?: string | null
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          radius_m?: number
          start_time?: string
          type?: string
        }
        Relationships: []
      }
      profile_private: {
        Row: {
          phone: string | null
          user_id: string
        }
        Insert: {
          phone?: string | null
          user_id: string
        }
        Update: {
          phone?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_private_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          acknowledged_location_notice_at: string | null
          active: boolean
          created_at: string
          full_name: string
          id: string
          username: string
        }
        Insert: {
          acknowledged_location_notice_at?: string | null
          active?: boolean
          created_at?: string
          full_name: string
          id: string
          username: string
        }
        Update: {
          acknowledged_location_notice_at?: string | null
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          username?: string
        }
        Relationships: []
      }
      request_items: {
        Row: {
          active: boolean
          category: string
          id: string
          name: string
        }
        Insert: {
          active?: boolean
          category: string
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          category?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      requests: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          delivered_at: string | null
          id: string
          item_id: string | null
          item_text: string | null
          location_id: string
          needed_by: string | null
          notes: string | null
          on_the_way_at: string | null
          priority: string
          quantity: string
          requested_at: string
          requested_by: string
          status: string
          type: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          delivered_at?: string | null
          id?: string
          item_id?: string | null
          item_text?: string | null
          location_id: string
          needed_by?: string | null
          notes?: string | null
          on_the_way_at?: string | null
          priority?: string
          quantity: string
          requested_at?: string
          requested_by: string
          status?: string
          type: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          delivered_at?: string | null
          id?: string
          item_id?: string | null
          item_text?: string | null
          location_id?: string
          needed_by?: string | null
          notes?: string | null
          on_the_way_at?: string | null
          priority?: string
          quantity?: string
          requested_at?: string
          requested_by?: string
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          break_after_hours: number
          break_minutes: number
          default_radius: number
          default_start: string
          grace_minutes: number
          id: boolean
        }
        Insert: {
          break_after_hours?: number
          break_minutes?: number
          default_radius?: number
          default_start?: string
          grace_minutes?: number
          id?: boolean
        }
        Update: {
          break_after_hours?: number
          break_minutes?: number
          default_radius?: number
          default_start?: string
          grace_minutes?: number
          id?: boolean
        }
        Relationships: []
      }
      time_entries: {
        Row: {
          clock_in_at: string
          clock_out_at: string | null
          created_at: string
          created_by: string
          id: string
          in_accuracy_m: number | null
          in_distance_m: number | null
          in_flag: string
          in_lat: number | null
          in_lng: number | null
          location_id: string
          note: string | null
          out_accuracy_m: number | null
          out_distance_m: number | null
          out_flag: string
          out_lat: number | null
          out_lng: number | null
          source: string
          user_id: string
          void_reason: string | null
          voided: boolean
        }
        Insert: {
          clock_in_at?: string
          clock_out_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          in_accuracy_m?: number | null
          in_distance_m?: number | null
          in_flag?: string
          in_lat?: number | null
          in_lng?: number | null
          location_id: string
          note?: string | null
          out_accuracy_m?: number | null
          out_distance_m?: number | null
          out_flag?: string
          out_lat?: number | null
          out_lng?: number | null
          source?: string
          user_id: string
          void_reason?: string | null
          voided?: boolean
        }
        Update: {
          clock_in_at?: string
          clock_out_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          in_accuracy_m?: number | null
          in_distance_m?: number | null
          in_flag?: string
          in_lat?: number | null
          in_lng?: number | null
          location_id?: string
          note?: string | null
          out_accuracy_m?: number | null
          out_distance_m?: number | null
          out_flag?: string
          out_lat?: number | null
          out_lng?: number | null
          source?: string
          user_id?: string
          void_reason?: string | null
          voided?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      time_entry_corrections: {
        Row: {
          corrected_at: string
          corrected_by: string
          field: string
          id: string
          new_value: string | null
          old_value: string | null
          reason: string
          time_entry_id: string
        }
        Insert: {
          corrected_at?: string
          corrected_by: string
          field: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          reason: string
          time_entry_id: string
        }
        Update: {
          corrected_at?: string
          corrected_by?: string
          field?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          reason?: string
          time_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_entry_corrections_corrected_by_fkey"
            columns: ["corrected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entry_corrections_time_entry_id_fkey"
            columns: ["time_entry_id"]
            isOneToOne: false
            referencedRelation: "time_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      yard_activities: {
        Row: {
          activity: string
          ended_at: string | null
          id: string
          note: string | null
          started_at: string
          user_id: string
        }
        Insert: {
          activity: string
          ended_at?: string | null
          id?: string
          note?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          activity?: string
          ended_at?: string | null
          id?: string
          note?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "yard_activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      ops_action: { Args: { p: Json }; Returns: Json }
      ops_distance: {
        Args: { a: number; b: number; c: number; d: number }
        Returns: number
      }
      ops_gang_people: { Args: never; Returns: Json }
      ops_role: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
      }
      ops_snapshot: {
        Args: { from_date: string; to_date: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "site" | "ganger" | "yard" | "admin"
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
    Enums: {
      app_role: ["site", "ganger", "yard", "admin"],
    },
  },
} as const
