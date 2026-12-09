import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  Mic2,
  X,
  MoreVertical,
  Moon,
  Gauge,
} from 'lucide-react';
import { usePlayer } from '../../store/playerStore';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const PersistentPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    repeatMode,
    playbackRate,
    nightMode,
    showLyrics,
    togglePlay,
    playNext,
    playPrevious,
    seekTo,
    cycleRepeatMode,
    setPlaybackPreset,
    setShowLyrics,
    closePlayer,
  } = usePlayer();

  const [menuOpen, setMenuOpen] = useState(false);

  if (!currentTrack) return null;

  const activeLyricIndex =
    currentTrack.lyrics?.reduce(
      (acc, line, idx) => (currentTime >= line.timeSec ? idx : acc),
      -1
    ) ?? -1;

  return (
    <>
      {showLyrics && (
        <div className="fixed bottom-24 right-4 left-4 sm:left-auto sm:w-96 max-h-64 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900/95 backdrop-blur-md p-4 shadow-2xl z-40">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Synchronised Lyrics
            </span>
            <button
              type="button"
              onClick={() => setShowLyrics(false)}
              className="text-zinc-400 hover:text-zinc-100"
              aria-label="Close lyrics"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {currentTrack.lyrics && currentTrack.lyrics.length > 0 ? (
            <div className="space-y-1.5 text-sm">
              {currentTrack.lyrics.map((line, i) => (
                <p
                  key={`${line.timeSec}-${i}`}
                  className={
                    i === activeLyricIndex
                      ? 'font-semibold text-amber-400'
                      : 'text-zinc-400'
                  }
                >
                  {line.text}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              No synchronised lyrics uploaded for this track yet.
            </p>
          )}
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 z-50 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md px-3 py-2.5 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <span className="w-9 text-right">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || currentTrack.durationSec || 100}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Track progress"
              className="flex-1 accent-amber-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
            />
            <span className="w-9">{formatTime(duration || currentTrack.durationSec)}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-100">{currentTrack.title}</p>
              <p className="truncate text-xs text-zinc-400">{currentTrack.artistName}</p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={playPrevious}
                aria-label="Previous track"
                className="p-1.5 text-zinc-300 hover:text-white"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="h-9 w-9 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center hover:bg-amber-400 transition"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Next track"
                className="p-1.5 text-zinc-300 hover:text-white"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={cycleRepeatMode}
                aria-label="Repeat mode"
                className={`p-1.5 ${repeatMode !== 'OFF' ? 'text-amber-400' : 'text-zinc-400 hover:text-white'}`}
              >
                {repeatMode === 'ONE' ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
              </button>
            </div>

            <div className="relative flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setShowLyrics((s) => !s)}
                aria-label="Lyrics"
                className={`p-1.5 rounded-lg ${showLyrics ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-white'}`}
              >
                <Mic2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((m) => !m)}
                aria-label="Player options"
                className="p-1.5 text-zinc-400 hover:text-white"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute bottom-11 right-0 w-48 rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 shadow-xl text-xs space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackPreset('NORMAL');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200"
                  >
                    <span className="flex items-center gap-1.5">
                      <Gauge className="h-3.5 w-3.5" /> Normal (1.0x)
                    </span>
                    {playbackRate === 1 && !nightMode && <span className="text-amber-400">Active</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackPreset('SPEED_UP');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200"
                  >
                    <span>Speed-Up Mode (1.25x)</span>
                    {playbackRate === 1.25 && <span className="text-amber-400">Active</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackPreset('SLOW');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200"
                  >
                    <span>Slow Mode (0.85x)</span>
                    {playbackRate === 0.85 && <span className="text-amber-400">Active</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaybackPreset('NIGHT');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-200"
                  >
                    <span className="flex items-center gap-1.5">
                      <Moon className="h-3.5 w-3.5" /> Night Mode
                    </span>
                    {nightMode && <span className="text-amber-400">On</span>}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={closePlayer}
                aria-label="Close player"
                className="p-1.5 text-zinc-400 hover:text-rose-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
