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
      capacity_holds: {
        Row: {
          created_at: string
          donation_id: string
          held_lb: number
          id: string
          received_lb: number | null
          recipient_id: string
          released_at: string | null
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          donation_id: string
          held_lb: number
          id?: string
          received_lb?: number | null
          recipient_id: string
          released_at?: string | null
          week_start: string
        }
        Update: {
          created_at?: string
          donation_id?: string
          held_lb?: number
          id?: string
          received_lb?: number | null
          recipient_id?: string
          released_at?: string | null
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "capacity_holds_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capacity_holds_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          accepted_by: string | null
          created_at: string
          donor_id: string
          drop_off_possible: boolean
          food_type: Database["public"]["Enums"]["food_type"]
          id: string
          max_weight_lb: number
          notes: string | null
          photo_path: string | null
          pickup_ends_at: string
          pickup_starts_at: string
          safety_confirmed_at: string
          size: Database["public"]["Enums"]["donation_size"]
          status: Database["public"]["Enums"]["donation_status"]
          use_by_date: string
        }
        ComputedFields: never
        Insert: {
          accepted_by?: string | null
          created_at?: string
          donor_id: string
          drop_off_possible?: boolean
          food_type: Database["public"]["Enums"]["food_type"]
          id?: string
          max_weight_lb?: never
          notes?: string | null
          photo_path?: string | null
          pickup_ends_at: string
          pickup_starts_at: string
          safety_confirmed_at: string
          size: Database["public"]["Enums"]["donation_size"]
          status?: Database["public"]["Enums"]["donation_status"]
          use_by_date: string
        }
        Update: {
          accepted_by?: string | null
          created_at?: string
          donor_id?: string
          drop_off_possible?: boolean
          food_type?: Database["public"]["Enums"]["food_type"]
          id?: string
          max_weight_lb?: never
          notes?: string | null
          photo_path?: string | null
          pickup_ends_at?: string
          pickup_starts_at?: string
          safety_confirmed_at?: string
          size?: Database["public"]["Enums"]["donation_size"]
          status?: Database["public"]["Enums"]["donation_status"]
          use_by_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          approval_status: Database["public"]["Enums"]["driver_status"]
          area: string | null
          availability: string | null
          created_at: string
          map_location: unknown
          profile_id: string
          requirements_confirmed_at: string
          travel_radius_miles: number | null
          vehicle_type: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status: Database["public"]["Enums"]["driver_status"]
          area?: string | null
          availability?: string | null
          created_at?: string
          map_location?: unknown
          profile_id: string
          requirements_confirmed_at: string
          travel_radius_miles?: number | null
          vehicle_type?: string | null
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["driver_status"]
          area?: string | null
          availability?: string | null
          created_at?: string
          map_location?: unknown
          profile_id?: string
          requirements_confirmed_at?: string
          travel_radius_miles?: number | null
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drivers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          code_hash: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          organization_id: string
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          organization_id: string
          revoked_at?: string | null
        }
        Update: {
          code_hash?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          organization_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          organization_id: string
          profile_id: string
          role: Database["public"]["Enums"]["membership_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          organization_id: string
          profile_id: string
          role: Database["public"]["Enums"]["membership_role"]
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          organization_id?: string
          profile_id?: string
          role?: Database["public"]["Enums"]["membership_role"]
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          attempts: number
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          id: string
          message: string
          profile_id: string
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          message: string
          profile_id: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
        }
        Update: {
          attempts?: number
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          id?: string
          message?: string
          profile_id?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          created_at: string
          donation_id: string
          expires_at: string
          id: string
          recipient_id: string
          round: number
          score: number
          status: Database["public"]["Enums"]["offer_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          donation_id: string
          expires_at: string
          id?: string
          recipient_id: string
          round: number
          score: number
          status?: Database["public"]["Enums"]["offer_status"]
        }
        Update: {
          created_at?: string
          donation_id?: string
          expires_at?: string
          id?: string
          recipient_id?: string
          round?: number
          score?: number
          status?: Database["public"]["Enums"]["offer_status"]
        }
        Relationships: [
          {
            foreignKeyName: "offers_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_contacts: {
        Row: {
          address: string
          contact_name: string
          instructions: string | null
          map_location: unknown
          organization_id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          address: string
          contact_name: string
          instructions?: string | null
          map_location?: unknown
          organization_id: string
          phone: string
        }
        Update: {
          address?: string
          contact_name?: string
          instructions?: string | null
          map_location?: unknown
          organization_id?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_hours: {
        Row: {
          closes_at: string
          id: string
          opens_at: string
          organization_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          closes_at: string
          id?: string
          opens_at: string
          organization_id: string
          weekday: number
        }
        Update: {
          closes_at?: string
          id?: string
          opens_at?: string
          organization_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "organization_hours_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_reviews: {
        Row: {
          checked_by_method:
            | Database["public"]["Enums"]["eligibility_check"]
            | null
          created_at: string
          decision: Database["public"]["Enums"]["review_decision"] | null
          eligibility_proof: string | null
          id: string
          organization_id: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          checked_by_method?:
            | Database["public"]["Enums"]["eligibility_check"]
            | null
          created_at?: string
          decision?: Database["public"]["Enums"]["review_decision"] | null
          eligibility_proof?: string | null
          id?: string
          organization_id: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          checked_by_method?:
            | Database["public"]["Enums"]["eligibility_check"]
            | null
          created_at?: string
          decision?: Database["public"]["Enums"]["review_decision"] | null
          eligibility_proof?: string | null
          id?: string
          organization_id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organization_reviews_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_reviews_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          approval_status: Database["public"]["Enums"]["organization_status"]
          created_at: string
          general_area: string
          id: string
          name: string
          time_zone: string
          type: Database["public"]["Enums"]["organization_type"]
        }
        ComputedFields: never
        Insert: {
          approval_status?: Database["public"]["Enums"]["organization_status"]
          created_at?: string
          general_area: string
          id?: string
          name: string
          time_zone: string
          type: Database["public"]["Enums"]["organization_type"]
        }
        Update: {
          approval_status?: Database["public"]["Enums"]["organization_status"]
          created_at?: string
          general_area?: string
          id?: string
          name?: string
          time_zone?: string
          type?: Database["public"]["Enums"]["organization_type"]
        }
        Relationships: []
      }
      pickups: {
        Row: {
          canceled_at: string | null
          claimed_at: string | null
          created_at: string
          donation_id: string
          driver_id: string | null
          dropped_off_at: string | null
          estimated_miles: number | null
          id: string
          method: Database["public"]["Enums"]["pickup_method"]
          open_to: Database["public"]["Enums"]["pickup_drivers"] | null
          picked_up_at: string | null
          recipient_id: string
        }
        ComputedFields: never
        Insert: {
          canceled_at?: string | null
          claimed_at?: string | null
          created_at?: string
          donation_id: string
          driver_id?: string | null
          dropped_off_at?: string | null
          estimated_miles?: number | null
          id?: string
          method: Database["public"]["Enums"]["pickup_method"]
          open_to?: Database["public"]["Enums"]["pickup_drivers"] | null
          picked_up_at?: string | null
          recipient_id: string
        }
        Update: {
          canceled_at?: string | null
          claimed_at?: string | null
          created_at?: string
          donation_id?: string
          driver_id?: string | null
          dropped_off_at?: string | null
          estimated_miles?: number | null
          id?: string
          method?: Database["public"]["Enums"]["pickup_method"]
          open_to?: Database["public"]["Enums"]["pickup_drivers"] | null
          picked_up_at?: string | null
          recipient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pickups_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickups_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "pickups_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      problem_reports: {
        Row: {
          created_at: string
          donation_id: string
          id: string
          notes: string | null
          reporter_id: string | null
          resolved_at: string | null
          type: Database["public"]["Enums"]["problem_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          donation_id: string
          id?: string
          notes?: string | null
          reporter_id?: string | null
          resolved_at?: string | null
          type: Database["public"]["Enums"]["problem_type"]
        }
        Update: {
          created_at?: string
          donation_id?: string
          id?: string
          notes?: string | null
          reporter_id?: string | null
          resolved_at?: string | null
          type?: Database["public"]["Enums"]["problem_type"]
        }
        Relationships: [
          {
            foreignKeyName: "problem_reports_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problem_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_contacts: {
        Row: {
          phone: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          phone: string
          profile_id: string
        }
        Update: {
          phone?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_contacts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["account_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["account_role"]
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          role?: Database["public"]["Enums"]["account_role"]
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          p256dh_key: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh_key: string
          profile_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh_key?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recipient_settings: {
        Row: {
          accepted_foods: Database["public"]["Enums"]["food_type"][]
          organization_id: string
          paused: boolean
          top_needs: Database["public"]["Enums"]["food_type"][]
          travel_radius_miles: number
          weekly_capacity_lb: number
        }
        ComputedFields: never
        Insert: {
          accepted_foods?: Database["public"]["Enums"]["food_type"][]
          organization_id: string
          paused?: boolean
          top_needs?: Database["public"]["Enums"]["food_type"][]
          travel_radius_miles: number
          weekly_capacity_lb: number
        }
        Update: {
          accepted_foods?: Database["public"]["Enums"]["food_type"][]
          organization_id?: string
          paused?: boolean
          top_needs?: Database["public"]["Enums"]["food_type"][]
          travel_radius_miles?: number
          weekly_capacity_lb?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipient_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      status_events: {
        Row: {
          changed_by: string | null
          created_at: string
          donation_id: string
          id: number
          new_status: Database["public"]["Enums"]["donation_status"]
          old_status: Database["public"]["Enums"]["donation_status"] | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          donation_id: string
          id?: never
          new_status: Database["public"]["Enums"]["donation_status"]
          old_status?: Database["public"]["Enums"]["donation_status"] | null
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          donation_id?: string
          id?: never
          new_status?: Database["public"]["Enums"]["donation_status"]
          old_status?: Database["public"]["Enums"]["donation_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "status_events_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "status_events_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      account_role: "donor" | "recipient" | "driver" | "admin"
      donation_size: "small" | "medium" | "large"
      donation_status:
        | "posted"
        | "accepted"
        | "driver_assigned"
        | "picked_up"
        | "delivered"
        | "canceled"
        | "expired"
      driver_status:
        | "not_requested"
        | "pending"
        | "approved"
        | "rejected"
        | "suspended"
      eligibility_check: "irs_search" | "church" | "sponsored_program" | "other"
      food_type: "shelf_stable" | "whole_produce" | "packaged_bread"
      membership_role: "staff" | "volunteer"
      notification_channel: "push" | "email" | "in_app"
      notification_status: "waiting" | "sent" | "failed"
      offer_status: "open" | "accepted" | "declined" | "expired" | "closed"
      organization_status: "pending" | "approved" | "rejected" | "suspended"
      organization_type: "donor" | "recipient"
      pickup_drivers: "own_volunteers" | "any_approved"
      pickup_method: "staff" | "driver" | "donor_drop_off"
      problem_type:
        | "unusable_food"
        | "missed_delivery"
        | "business_closed"
        | "missing_food"
        | "other"
      review_decision: "approved" | "rejected"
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
      account_role: ["donor", "recipient", "driver", "admin"],
      donation_size: ["small", "medium", "large"],
      donation_status: [
        "posted",
        "accepted",
        "driver_assigned",
        "picked_up",
        "delivered",
        "canceled",
        "expired",
      ],
      driver_status: [
        "not_requested",
        "pending",
        "approved",
        "rejected",
        "suspended",
      ],
      eligibility_check: ["irs_search", "church", "sponsored_program", "other"],
      food_type: ["shelf_stable", "whole_produce", "packaged_bread"],
      membership_role: ["staff", "volunteer"],
      notification_channel: ["push", "email", "in_app"],
      notification_status: ["waiting", "sent", "failed"],
      offer_status: ["open", "accepted", "declined", "expired", "closed"],
      organization_status: ["pending", "approved", "rejected", "suspended"],
      organization_type: ["donor", "recipient"],
      pickup_drivers: ["own_volunteers", "any_approved"],
      pickup_method: ["staff", "driver", "donor_drop_off"],
      problem_type: [
        "unusable_food",
        "missed_delivery",
        "business_closed",
        "missing_food",
        "other",
      ],
      review_decision: ["approved", "rejected"],
    },
  },
} as const
