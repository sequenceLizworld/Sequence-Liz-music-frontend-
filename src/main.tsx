// src/App.tsx
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/authStore';
import { PlayerProvider } from './store/playerStore';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ClaimSuperAdminPage } from './pages/auth/ClaimSuperAdminPage';
import { ArtistMusicPage } from './pages/ArtistMusicPage';
import { FeatureModulePage } from './pages/FeatureModulePage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requireSuperAdmin?: boolean }> = ({
  children,
  requireSuperAdmin = false,
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-xs text-zinc-400">
        Restoring authenticated session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireSuperAdmin && user.role !== 'SUPER_ADMIN') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <PlayerProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/claim-super-admin" element={<ClaimSuperAdminPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route index element={<ArtistMusicPage />} />
              <Route
                path="discover"
                element={
                  <FeatureModulePage
                    title="Discover & Search"
                    phase="Phase 2"
                    description="Universal search across songs, artists, albums, music videos, playlists, shows, and SEQUENCE FAMILY creators."
                  />
                }
              />
              <Route
                path="charts"
                element={
                  <FeatureModulePage
                    title="Music Charts"
                    phase="Phase 2"
                    description="Fraud-resistant rankings for most-streamed songs, trending songs, popular artists, genre charts, and regional/international charts."
                  />
                }
              />
              <Route
                path="favourites"
                element={
                  <FeatureModulePage
                    title="Favourite Songs & Playlists"
                    phase="Phase 2"
                    description="Account-synced favourite songs, custom playlists, track reordering, and 30-day in-app offline listening."
                  />
                }
              />
              <Route
                path="videos"
                element={
                  <FeatureModulePage
                    title="Artist Videos"
                    phase="Phase 2"
                    description="Dedicated music-video streaming with captions, timed lyrics, comments, and artist video management."
                  />
                }
              />
              <Route
                path="shows"
                element={
                  <FeatureModulePage
                    title="Watch Shows / YouTube"
                    phase="Phase 2"
                    description="Authorised YouTube embeds, entertainment programmes, and featured video collections."
                  />
                }
              />
              <Route
                path="family"
                element={
                  <FeatureModulePage
                    title="SEQUENCE FAMILY"
                    phase="Phase 3"
                    description="Full-screen vertical short-video, photo, and timed-caption social media feed."
                  />
                }
              />
              <Route
                path="chats"
                element={
                  <FeatureModulePage
                    title="Private Chats"
                    phase="Phase 3"
                    description="Access-controlled private messaging with text, images, videos, audio messages, read receipts, and blocking/reporting."
                  />
                }
              />
              <Route
                path="family-charts"
                element={
                  <FeatureModulePage
                    title="Family Charts"
                    phase="Phase 3"
                    description="Engagement rankings for trending creators, most-viewed videos, and emerging regional creators."
                  />
                }
              />
              <Route
                path="studio"
                element={
                  <FeatureModulePage
                    title="SEQUENCE LIZ STUDIO"
                    phase="Phase 4"
                    description="Vocal-preserving AI music production (Make Music, Inspired Music, Beats & Instrumentals) with 3-preview lifetime allowance."
                  />
                }
              />
              <Route
                path="picture-to-video"
                element={
                  <FeatureModulePage
                    title="Sequence Liz Picture to Video"
                    phase="Phase 4"
                    description="Backend-tracked AI image-to-video generation with verified Flutterwave purchase unlock."
                  />
                }
              />
              <Route
                path="purchased-ai"
                element={
                  <FeatureModulePage
                    title="Purchased AI Creations"
                    phase="Phase 4"
                    description="Library of verified AI studio and picture-to-video purchases with transaction history."
                  />
                }
              />
              <Route
                path="profile"
                element={
                  <FeatureModulePage
                    title="Profile"
                    phase="Phase 1"
                    description="Your verified account profile."
                    mode="PROFILE"
                  />
                }
              />
              <Route
                path="upload"
                element={
                  <FeatureModulePage
                    title="Upload Music / Video"
                    phase="Phase 2"
                    description="Validated audio, cover artwork, lyrics, and music-video publishing pipeline."
                  />
                }
              />
              <Route
                path="artist-dashboard"
                element={
                  <FeatureModulePage
                    title="Artist Dashboard"
                    phase="Phase 2"
                    description="Stream analytics, follower growth, upload management, and Promote Your Song campaigns."
                  />
                }
              />
              <Route
                path="earn"
                element={
                  <FeatureModulePage
                    title="SEQUENCE EARN — Earnings & Withdrawals"
                    phase="Phase 5"
                    description="Unified royalty wallet (80/20 Music, 90/10 Family, $10 minimum withdrawal) backed by Flutterwave verification."
                  />
                }
              />
              <Route
                path="settings"
                element={
                  <FeatureModulePage
                    title="Settings"
                    phase="Phase 1"
                    description="Account security, notification preferences, and session management."
                    mode="PROFILE"
                  />
                }
              />
              <Route
                path="terms"
                element={
                  <FeatureModulePage
                    title="Terms and Conditions"
                    phase="Phase 1"
                    description="Platform terms and royalty splits."
                    mode="TERMS"
                  />
                }
              />
              <Route
                path="help"
                element={
                  <FeatureModulePage
                    title="Help"
                    phase="Phase 1"
                    description="Support and platform documentation."
                    mode="HELP"
                  />
                }
              />
              <Route
                path="super-admin"
                element={
                  <ProtectedRoute requireSuperAdmin>
                    <FeatureModulePage
                      title="Super Admin Command Centre"
                      phase="Phase 6"
                      description="Protected administrative command centre for user governance, content approvals, wallet/withdrawal oversight, and audit logs."
                    />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlayerProvider>
    </AuthProvider>
  );
};
