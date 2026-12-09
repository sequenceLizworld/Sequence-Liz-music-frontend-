import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { apiRequest } from '../services/apiClient';

export type UserRole = 'LISTENER' | 'ARTIST' | 'SUPER_ADMIN';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatarUrl: string | null;
  isSuspended: boolean;
  termsAcceptedAt: string;
  createdAt: string;
}

export interface ArtistProfile {
  user_id: string;
  artist_display_name: string;
  account_type: string;
  bio: string;
  cover_banner_url: string | null;
  genres: string[];
  location: string;
  social_links: Record<string, string>;
  follower_count: number;
  badge_tier: 'NONE' | 'ORANGE' | 'BLUE' | 'SUPER_ADMIN';
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

interface SessionProfilePayload {
  user: UserProfile;
  artistProfile: ArtistProfile | null;
}

interface AuthContextValue {
  user: UserProfile | null;
  artistProfile: ArtistProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [artistProfile, setArtistProfile] = useState<ArtistProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session?.access_token) {
        setUser(null);
        setArtistProfile(null);
        return;
      }

      const sessionData = await apiRequest<SessionProfilePayload>('/auth/me', {
        method: 'GET',
        requireAuth: true,
      });

      setUser(sessionData.user);
      setArtistProfile(sessionData.artistProfile ?? null);
    } catch {
      setUser(null);
      setArtistProfile(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      await refreshProfile();
      if (mounted) {
        setLoading(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setArtistProfile(null);
        setLoading(false);
        return;
      }
      void refreshProfile().finally(() => {
        if (mounted) setLoading(false);
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', requireAuth: true });
    } catch {
      // Proceed with local Supabase sign-out even if backend audit ping fails
    }
    await supabase.auth.signOut();
    setUser(null);
    setArtistProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        artistProfile,
        isAuthenticated: Boolean(user && !user.isSuspended),
        loading,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
        }
