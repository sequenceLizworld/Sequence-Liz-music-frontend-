export type UserRole = 'LISTENER' | 'ARTIST' | 'SUPER_ADMIN';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  isSuspended: boolean;
}

export interface ArtistProfile {
  user_id: string;
  artist_display_name: string;
  account_type: string;
  bio: string;
  cover_banner_url: string | null;
  genres: string[];
  location: string;
  follower_count: number;
  badge_tier: 'NONE' | 'ORANGE' | 'BLUE' | 'SUPER_ADMIN';
  is_verified: boolean;
}

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface TrackItem {
  id: string;
  title: string;
  artistName: string;
  genre: string;
  durationSec: number;
  audioUrl: string;
  coverUrl?: string;
  lyrics?: LyricLine[];
}

export const MUSIC_GENRES = [
  'All',
  'Afrobeats',
  'Amapiano',
  'Hip-Hop',
  'Trap',
  'Caribbean',
  'Native / Indigenous',
  'Gospel',
  'R&B',
  'Dancehall',
  'Reggae',
  'Highlife',
] as const;
