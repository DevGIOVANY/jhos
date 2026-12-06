/**
 * Tipos de la base de datos (espejo de supabase/migrations).
 * Puedes regenerarlos con `npm run db:types` cuando Supabase esté conectado.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileRole = "admin" | "recipient";

export type ContentKind =
  | "message"
  | "image"
  | "gallery"
  | "video"
  | "link"
  | "experience"
  | "finale";

type ProfileRow = {
  id: string;
  email: string | null;
  display_name: string;
  role: ProfileRole;
  avatar_asset_id: string | null;
  created_at: string;
  updated_at: string;
};

type CalendarRow = {
  id: string;
  slug: string;
  title: string;
  recipient_name: string;
  subtitle: string | null;
  welcome_message: string | null;
  finale_message: string | null;
  start_date: string;
  timezone: string;
  theme: Json;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type DayRow = {
  id: string;
  calendar_id: string;
  day_number: number;
  unlock_at: string;
  title: string | null;
  teaser: string | null;
  accent: string | null;
  is_special: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type ContentRow = {
  id: string;
  day_id: string;
  kind: ContentKind;
  title: string | null;
  body: string | null;
  config: Json;
  position: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type MediaRow = {
  id: string;
  owner_id: string | null;
  bucket: string;
  path: string;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  created_at: string;
};

type DayViewRow = {
  id: string;
  calendar_id: string;
  day_id: string;
  viewer_id: string | null;
  device_id: string | null;
  opened_at: string;
};

type InsertOf<T> = Partial<T> & Record<string, unknown>;
type UpdateOf<T> = Partial<T>;

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: InsertOf<ProfileRow>;
        Update: UpdateOf<ProfileRow>;
        Relationships: [];
      };
      advent_calendars: {
        Row: CalendarRow;
        Insert: InsertOf<CalendarRow>;
        Update: UpdateOf<CalendarRow>;
        Relationships: [];
      };
      advent_days: {
        Row: DayRow;
        Insert: InsertOf<DayRow>;
        Update: UpdateOf<DayRow>;
        Relationships: [];
      };
      advent_contents: {
        Row: ContentRow;
        Insert: InsertOf<ContentRow>;
        Update: UpdateOf<ContentRow>;
        Relationships: [];
      };
      media_assets: {
        Row: MediaRow;
        Insert: InsertOf<MediaRow>;
        Update: UpdateOf<MediaRow>;
        Relationships: [];
      };
      day_views: {
        Row: DayViewRow;
        Insert: InsertOf<DayViewRow>;
        Update: UpdateOf<DayViewRow>;
        Relationships: [];
      };
    };
    Views: Record<PropertyKey, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      day_is_unlocked: {
        Args: { p_day_id: string };
        Returns: boolean;
      };
      next_unlock_at: {
        Args: { p_calendar_id: string };
        Returns: string | null;
      };
    };
    Enums: {
      profile_role: ProfileRole;
      content_kind: ContentKind;
    };
    CompositeTypes: Record<PropertyKey, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type AdventCalendar = Database["public"]["Tables"]["advent_calendars"]["Row"];
export type AdventDay = Database["public"]["Tables"]["advent_days"]["Row"];
export type AdventContent = Database["public"]["Tables"]["advent_contents"]["Row"];
export type MediaAsset = Database["public"]["Tables"]["media_assets"]["Row"];
export type DayView = Database["public"]["Tables"]["day_views"]["Row"];
