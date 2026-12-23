import type { MediaAsset } from "@/lib/database.types";

export type DayStatus = "locked" | "available" | "opened";

export type PublicDay = {
  id: string;
  dayNumber: number;
  unlockAt: string;
  title: string | null;
  teaser: string | null;
  accent: string | null;
  isSpecial: boolean;
  isPublished: boolean;
  status: DayStatus;
};

export type PublicCalendar = {
  id: string;
  slug: string;
  title: string;
  recipientName: string;
  subtitle: string | null;
  welcomeMessage: string | null;
  startDate: string;
  timezone: string;
  isPublished: boolean;
  days: PublicDay[];
  openedCount: number;
  totalDays: number;
  nextUnlockAt: string | null;
};

export type ResolvedMedia = {
  src: string;
  alt: string;
  caption?: string;
};

export type FlipCardTheme = "army" | "caporal" | "adventurer" | "dreamer" | "custom";

export type ResolvedFlipCard = {
  title?: string;
  badge?: string;
  front: string;
  back: string;
  theme?: FlipCardTheme;
  media?: ResolvedMedia;
};

export type ResolvedConstellationStar = {
  id: string;
  label: string;
  title: string;
  message: string;
  x: number;
  y: number;
};

export type ResolvedExperience =
  | {
      type: "flip_cards";
      subtitle?: string;
      hint?: string;
      cards: ResolvedFlipCard[];
      finale?: {
        headline: string;
        message: string;
        signature?: string;
      };
    }
  | {
      type: "constellation";
      subtitle?: string;
      constellationName?: string;
      hint?: string;
      stars: ResolvedConstellationStar[];
      finale: {
        headline: string;
        message: string;
        signature?: string;
      };
    }
  | {
      type: "question";
      prompt: string;
      options: string[];
      correctIndex: number;
      successMessage: string;
      errorMessage?: string;
    }
  | {
      type: "coupon";
      title: string;
      description: string;
      recipient?: string;
      options?: string[];
      code?: string;
      expires?: string;
      note?: string;
      whatsappPhone?: string;
      autoRedirect?: boolean;
    }
  | {
      type: "reveal";
      label?: string;
      message: string;
      media?: ResolvedMedia;
    }
  | {
      type: "roulette";
      message?: string;
      prizes: string[];
      whatsappPhone?: string;
    }
  | {
      type: "puzzle";
      media: ResolvedMedia;
      caption?: string;
      difficulty: "easy" | "normal";
    };

export type DayContent =
  | {
      id: string;
      kind: "message";
      title: string | null;
      body: string;
      signature?: string;
    }
  | {
      id: string;
      kind: "image";
      title: string | null;
      body: string;
      media: ResolvedMedia;
    }
  | {
      id: string;
      kind: "gallery";
      title: string | null;
      body: string;
      layout: "carousel" | "grid";
      items: ResolvedMedia[];
    }
  | {
      id: string;
      kind: "video";
      title: string | null;
      body: string;
      provider: "youtube" | "vimeo" | "tiktok" | "file";
      embedUrl?: string;
      src?: string;
      poster?: string;
      caption?: string;
    }
  | {
      id: string;
      kind: "link";
      title: string | null;
      body: string;
      url: string;
      label: string;
      description?: string;
      provider: "youtube" | "spotify" | "web";
    }
  | {
      id: string;
      kind: "experience";
      title: string | null;
      body: string;
      experience: ResolvedExperience;
    }
  | {
      id: string;
      kind: "finale";
      title: string | null;
      body: string;
      headline?: string;
      signature?: string;
      closing?: string;
    };

export type PublicDayExperience =
  | {
      state: "locked";
      day: PublicDay;
      nextUnlockAt: string | null;
      calendarTitle: string;
      recipientName: string;
    }
  | {
      state: "unlocked";
      day: PublicDay;
      contents: DayContent[];
      calendar: {
        title: string;
        recipientName: string;
        welcomeMessage: string | null;
        finaleMessage: string | null;
        timezone: string;
      };
      isFinale: boolean;
      opened: boolean;
    };

export type AdminMedia = MediaAsset & {
  url: string | null;
};

export type AdminRecentView = {
  id: string;
  dayNumber: number;
  openedAt: string;
  visitor: string;
};

export type AdminStats = {
  totalDays: number;
  publishedDays: number;
  totalContents: number;
  publishedContents: number;
  totalViews: number;
  uniqueVisitors: number;
  openedToday: number;
  recentViews: AdminRecentView[];
};

export type AdminCalendarOverview = {
  id: string;
  title: string;
  recipientName: string;
  startDate: string;
  isPublished: boolean;
  totalDays: number;
  publishedDays: number;
};
