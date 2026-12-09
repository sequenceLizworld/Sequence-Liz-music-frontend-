import React from 'react';
import { useAuth } from '../store/authStore';
import { env } from '../config/env';

interface FeatureModulePageProps {
  title: string;
  phase: string;
  description: string;
  mode?: 'PROFILE' | 'TERMS' | 'HELP' | 'PHASE_MODULE';
}

export const FeatureModulePage: React.FC<FeatureModulePageProps> = ({
  title,
  phase,
  description,
  mode = 'PHASE_MODULE',
}) => {
  const { user, artistProfile } = useAuth();

  if (mode === 'PROFILE') {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-zinc-100">Account Profile</h1>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2 text-sm">
          <p>
            <span className="text-zinc-400">Display Name:</span>{' '}
            <span className="font-medium text-zinc-100">{user?.displayName}</span>
          </p>
          <p>
            <span className="text-zinc-400">Email:</span>{' '}
            <span className="font-medium text-zinc-100">{user?.email}</span>
          </p>
          <p>
            <span className="text-zinc-400">Account Role:</span>{' '}
            <span className="font-semibold text-amber-400">{user?.role}</span>
          </p>
          {artistProfile && (
            <>
              <p>
                <span className="text-zinc-400">Artist Account Type:</span>{' '}
                <span className="text-zinc-100">{artistProfile.account_type}</span>
              </p>
              <p>
                <span className="text-zinc-400">Followers:</span>{' '}
                <span className="text-zinc-100">{artistProfile.follower_count}</span>
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'TERMS') {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-zinc-100">{env.appName} — Terms & Royalty Policy</h1>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2 text-xs sm:text-sm text-zinc-300 leading-relaxed">
          <p>1. Music Streaming & Music Video Revenue Share: 80% Artist / 20% Platform.</p>
          <p>2. SEQUENCE FAMILY Creator Revenue Share: 90% Creator / 10% Platform.</p>
          <p>3. SEQUENCE LIZ STUDIO: Artist's real voice always remains the lead vocal.</p>
          <p>4. Minimum Withdrawal Threshold: US$10.00 in verified available balance.</p>
        </div>
      </div>
    );
  }

  if (mode === 'HELP') {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-zinc-100">Help & Support</h1>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2 text-xs sm:text-sm text-zinc-300">
          <p>
            Official support channels (Phone, WhatsApp, TikTok) are configured by the Super Admin
            in Phase 6 Platform Settings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl font-bold text-zinc-100">{title}</h1>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
          Scheduled: {phase}
        </span>
      </div>
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-2">
        <p className="text-sm text-zinc-300">{description}</p>
        <p className="text-xs text-zinc-400">
          This module's database tables, storage buckets, and verified backend endpoints will be
          enabled when {phase} is deployed.
        </p>
      </div>
    </div>
  );
};
