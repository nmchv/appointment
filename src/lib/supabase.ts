import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: "sb-auaespbjskmbmaylnevr-auth-token",
  },
});

export type Database = {
  public: {
    Tables: {
      appointment_settings: {
        Row: {
          id: string;
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: Json;
        };
        Update: {
          id?: string;
          key?: string;
          value?: Json;
        };
      };
      appointment_content: {
        Row: {
          id: string;
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: Json;
        };
        Update: {
          id?: string;
          key?: string;
          value?: Json;
        };
      };
      appointment_directions: {
        Row: {
          id: string;
          title: string;
          description: string;
          short_description: string;
          audience: string;
          topics: string[];
          goals: string[];
          materials: string[];
          duration_minutes: number;
          price: number;
          currency: string;
          format: string;
          booking_link: string | null;
          image_url: string | null;
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          short_description: string;
          audience: string;
          topics: string[];
          goals: string[];
          materials: string[];
          duration_minutes: number;
          price: number;
          currency: string;
          format: string;
          booking_link?: string | null;
          image_url?: string | null;
          order_index?: number;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          short_description?: string;
          audience?: string;
          topics?: string[];
          goals?: string[];
          materials?: string[];
          duration_minutes?: number;
          price?: number;
          currency?: string;
          format?: string;
          booking_link?: string | null;
          image_url?: string | null;
          order_index?: number;
          is_published?: boolean;
        };
      };
      appointment_services: {
        Row: {
          id: string;
          title: string;
          description: string;
          url: string;
          image_url: string | null;
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          url: string;
          image_url?: string | null;
          order_index?: number;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          url?: string;
          image_url?: string | null;
          order_index?: number;
          is_published?: boolean;
        };
      };
      appointment_schedule: {
        Row: {
          id: string;
          date: string;
          start_time: string;
          end_time: string;
          status: "free" | "booked" | "unavailable";
          duration_minutes: number;
          is_exception: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          start_time: string;
          end_time: string;
          status?: "free" | "booked" | "unavailable";
          duration_minutes?: number;
          is_exception?: boolean;
        };
        Update: {
          id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          status?: "free" | "booked" | "unavailable";
          duration_minutes?: number;
          is_exception?: boolean;
        };
      };
      appointment_schedule_exceptions: {
        Row: {
          id: string;
          date: string;
          title: string;
          start_time: string | null;
          end_time: string | null;
          status: "closed" | "modified";
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          title: string;
          start_time?: string | null;
          end_time?: string | null;
          status?: "closed" | "modified";
          note?: string | null;
        };
        Update: {
          id?: string;
          date?: string;
          title?: string;
          start_time?: string | null;
          end_time?: string | null;
          status?: "closed" | "modified";
          note?: string | null;
        };
      };
      appointment_reviews: {
        Row: {
          id: string;
          author: string;
          direction: string | null;
          text: string;
          result: string | null;
          rating: number | null;
          date: string;
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author: string;
          direction?: string | null;
          text: string;
          result?: string | null;
          rating?: number | null;
          date?: string;
          order_index?: number;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          author?: string;
          direction?: string | null;
          text?: string;
          result?: string | null;
          rating?: number | null;
          date?: string;
          order_index?: number;
          is_published?: boolean;
        };
      };
      appointment_faq: {
        Row: {
          id: string;
          category: string;
          question: string;
          answer: string;
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category: string;
          question: string;
          answer: string;
          order_index?: number;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          category?: string;
          question?: string;
          answer?: string;
          order_index?: number;
          is_published?: boolean;
        };
      };
      appointment_events: {
        Row: {
          id: string;
          title: string;
          description: string;
          event_date: string;
          registration_start: string | null;
          registration_end: string | null;
          url: string | null;
          audience: string | null;
          age_limit: string | null;
          status:
            | "registration_upcoming"
            | "registration_open"
            | "registration_closed"
            | "finished";
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          event_date: string;
          registration_start?: string | null;
          registration_end?: string | null;
          url?: string | null;
          audience?: string | null;
          age_limit?: string | null;
          status?:
            | "registration_upcoming"
            | "registration_open"
            | "registration_closed"
            | "finished";
          order_index?: number;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          event_date?: string;
          registration_start?: string | null;
          registration_end?: string | null;
          url?: string | null;
          audience?: string | null;
          age_limit?: string | null;
          status?:
            | "registration_upcoming"
            | "registration_open"
            | "registration_closed"
            | "finished";
          order_index?: number;
          is_published?: boolean;
        };
      };
      appointment_terms_cache: {
        Row: {
          id: string;
          term: string;
          definition: string;
          category: string | null;
          wiki_url: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          term: string;
          definition: string;
          category?: string | null;
          wiki_url?: string | null;
        };
        Update: {
          id?: string;
          term?: string;
          definition?: string;
          category?: string | null;
          wiki_url?: string | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
