import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { apiRequest } from '../lib/apiClient';
import type { ArtistProfile, UserProfile } from '../types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  artistProfile: ArtistProfile | null;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [artistProfile, setArtistProfile] = useState<ArtistProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadBackendProfile = useCallback(async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setUser(null);
      setArtistProfile(null);
      return;
    }

    const me = await apiRequest<{ user: UserProfile; artistProfile: ArtistProfile | null }>(
      '/auth/me',
      { requireAuth: true }
    );
    setUser(me.user);
    setArtistProfile(me.artistProfile);
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        await loadBackendProfile();
      } catch {
        if (mounted) {
          setUser(null);
          setArtistProfile(null);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setArtistProfile(null);
      } else {
        loadBackendProfile().catch(() => {});
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadBackendProfile]);

  const loginWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
    await loadBackendProfile();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setArtistProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        artistProfile,
        isLoading,
        loginWithEmail,
        refreshProfile: loadBackendProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
  }
