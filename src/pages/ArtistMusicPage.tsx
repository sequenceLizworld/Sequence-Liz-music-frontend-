import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Disc3, Upload, Sparkles } from 'lucide-react';
import { MUSIC_GENRES } from '../types/domain';
import { useAuth } from '../store/authStore';

export const ArtistMusicPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100">Artist Music</h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Stream independent releases across Afrobeats, Amapiano, Highlife, Gospel, Hip-Hop & more
          </p>
        </div>

        {user?.role === 'ARTIST' && (
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 self-start"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Track</span>
          </Link>
        )}
      </div>

      {/* Genre Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {MUSIC_GENRES.map((genre) => (
          <button
            key={genre}
            type="button"
            onClick={() => setSelectedGenre(genre)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedGenre === genre
                ? 'bg-amber-500 text-zinc-950'
                : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Honest Empty State until Phase 2 Music Catalog Migration is Applied */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center space-y-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 mx-auto">
          <Disc3 className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-zinc-100">
          No Published Tracks in {selectedGenre === 'All' ? 'Catalog' : selectedGenre} Yet
        </h2>
        <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
          Phase 1 Foundation is active with verified Supabase authentication and role protection.
          Published artist tracks, trending charts, and synchronised lyrics appear here once Phase 2
          music upload tables are deployed.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>View Your Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
