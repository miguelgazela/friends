export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          timezone: string | null;
          default_contact_frequency_days: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          timezone?: string | null;
          default_contact_frequency_days?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          timezone?: string | null;
          default_contact_frequency_days?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      friends: {
        Row: {
          id: string;
          user_id: string;
          first_name: string;
          last_name: string | null;
          nickname: string | null;
          email: string | null;
          phone: string | null;
          birthday: string | null;
          location: string | null;
          company: string | null;
          job_title: string | null;
          how_we_met: string | null;
          family_details: string | null;
          interests: string[] | null;
          food_preferences: string | null;
          notes: string | null;
          avatar_url: string | null;
          desired_contact_frequency_days: number;
          last_interaction_at: string | null;
          archived_at: string | null;
          relationship_type: string;
          anniversary: string | null;
          family_role: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          first_name: string;
          last_name?: string | null;
          nickname?: string | null;
          email?: string | null;
          phone?: string | null;
          birthday?: string | null;
          location?: string | null;
          company?: string | null;
          job_title?: string | null;
          how_we_met?: string | null;
          family_details?: string | null;
          interests?: string[] | null;
          food_preferences?: string | null;
          notes?: string | null;
          avatar_url?: string | null;
          desired_contact_frequency_days?: number;
          last_interaction_at?: string | null;
          archived_at?: string | null;
          relationship_type?: string;
          anniversary?: string | null;
          family_role?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          first_name?: string;
          last_name?: string | null;
          nickname?: string | null;
          email?: string | null;
          phone?: string | null;
          birthday?: string | null;
          location?: string | null;
          company?: string | null;
          job_title?: string | null;
          how_we_met?: string | null;
          family_details?: string | null;
          interests?: string[] | null;
          food_preferences?: string | null;
          notes?: string | null;
          avatar_url?: string | null;
          desired_contact_frequency_days?: number;
          last_interaction_at?: string | null;
          archived_at?: string | null;
          relationship_type?: string;
          anniversary?: string | null;
          family_role?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "friends_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      interactions: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          type: Database["public"]["Enums"]["interaction_type"];
          date: string;
          notes: string | null;
          promises: Json | null;
          mood: Database["public"]["Enums"]["mood_type"] | null;
          parsed_topics: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          type: Database["public"]["Enums"]["interaction_type"];
          date: string;
          notes?: string | null;
          promises?: Json | null;
          mood?: Database["public"]["Enums"]["mood_type"] | null;
          parsed_topics?: string[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          type?: Database["public"]["Enums"]["interaction_type"];
          date?: string;
          notes?: string | null;
          promises?: Json | null;
          mood?: Database["public"]["Enums"]["mood_type"] | null;
          parsed_topics?: string[] | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "interactions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "interactions_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
        ];
      };
      threads: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          title: string;
          description: string | null;
          status: Database["public"]["Enums"]["thread_status"];
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          title: string;
          description?: string | null;
          status?: Database["public"]["Enums"]["thread_status"];
          resolved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          title?: string;
          description?: string | null;
          status?: Database["public"]["Enums"]["thread_status"];
          resolved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "threads_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "threads_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
        ];
      };
      thread_updates: {
        Row: {
          id: string;
          thread_id: string;
          interaction_id: string | null;
          note: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          thread_id: string;
          interaction_id?: string | null;
          note: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          thread_id?: string;
          interaction_id?: string | null;
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "thread_updates_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "threads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "thread_updates_interaction_id_fkey";
            columns: ["interaction_id"];
            isOneToOne: false;
            referencedRelation: "interactions";
            referencedColumns: ["id"];
          },
        ];
      };
      circles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string | null;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color?: string | null;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string | null;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "circles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      friend_circles: {
        Row: {
          friend_id: string;
          circle_id: string;
        };
        Insert: {
          friend_id: string;
          circle_id: string;
        };
        Update: {
          friend_id?: string;
          circle_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "friend_circles_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "friend_circles_circle_id_fkey";
            columns: ["circle_id"];
            isOneToOne: false;
            referencedRelation: "circles";
            referencedColumns: ["id"];
          },
        ];
      };
      gift_ideas: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          title: string;
          url: string | null;
          price_range: Database["public"]["Enums"]["price_range"] | null;
          occasion: string | null;
          notes: string | null;
          purchased: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          title: string;
          url?: string | null;
          price_range?: Database["public"]["Enums"]["price_range"] | null;
          occasion?: string | null;
          notes?: string | null;
          purchased?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          title?: string;
          url?: string | null;
          price_range?: Database["public"]["Enums"]["price_range"] | null;
          occasion?: string | null;
          notes?: string | null;
          purchased?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gift_ideas_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gift_ideas_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
        ];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string | null;
          type: Database["public"]["Enums"]["reminder_type"];
          title: string;
          description: string | null;
          due_at: string;
          status: Database["public"]["Enums"]["reminder_status"];
          snoozed_until: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id?: string | null;
          type: Database["public"]["Enums"]["reminder_type"];
          title: string;
          description?: string | null;
          due_at: string;
          status?: Database["public"]["Enums"]["reminder_status"];
          snoozed_until?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string | null;
          type?: Database["public"]["Enums"]["reminder_type"];
          title?: string;
          description?: string | null;
          due_at?: string;
          status?: Database["public"]["Enums"]["reminder_status"];
          snoozed_until?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reminders_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
        ];
      };
      briefings: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          content: string;
          stale: boolean;
          generated_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          content: string;
          stale?: boolean;
          generated_at: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          content?: string;
          stale?: boolean;
          generated_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "briefings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "briefings_friend_id_fkey";
            columns: ["friend_id"];
            isOneToOne: false;
            referencedRelation: "friends";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      interaction_type:
        | "coffee"
        | "dinner"
        | "drinks"
        | "call"
        | "video_call"
        | "text"
        | "social_media"
        | "activity"
        | "date_night"
        | "family_gathering"
        | "other";
      mood_type: "great" | "good" | "neutral" | "difficult";
      thread_status: "open" | "resolved";
      price_range: "budget" | "moderate" | "splurge";
      reminder_type: "birthday" | "drift" | "custom" | "anniversary";
      reminder_status: "pending" | "dismissed" | "snoozed" | "acted";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never;
