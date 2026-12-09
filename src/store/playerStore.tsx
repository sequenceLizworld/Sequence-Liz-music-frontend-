import React, { createContext, useContext, useRef, useState, useEffect } from 'react';
import type { TrackItem } from '../types/domain';

type RepeatMode = 'OFF' | 'ALL' | 'ONE';

interface PlayerContextValue {
  queue: TrackItem[];
  currentTrack: TrackItem | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  playbackRate: number;
  nightMode: boolean;
  showLyrics: boolean;
  playTrack: (track: TrackItem, newQueue?: TrackItem[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  cycleRepeatMode: () => void;
  setPlaybackPreset: (mode: 'NORMAL' | 'SPEED_UP' | 'SLOW' | 'NIGHT') => void;
  setShowLyrics: React.Dispatch<React.SetStateAction<boolean>>;
  closePlayer: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('OFF');
  const [playbackRate, setPlaybackRate] = useState(1);
  const [nightMode, setNightMode] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (repeatMode === 'ONE') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [repeatMode]);

  const playTrack = (track: TrackItem, newQueue?: TrackItem[]) => {
    if (newQueue) setQueue(newQueue);
    setCurrentTrack(track);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.src = track.audioUrl;
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.volume = nightMode ? 0.55 : 1;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const playNext = () => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const nextIdx = idx + 1;
    if (nextIdx < queue.length) {
      playTrack(queue[nextIdx]);
    } else if (repeatMode === 'ALL') {
      playTrack(queue[0]);
    }
  };

  const playPrevious = () => {
    if (!currentTrack || queue.length === 0) return;
    if (currentTime > 3) {
      seekTo(0);
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = idx > 0 ? idx - 1 : queue.length - 1;
    playTrack(queue[prevIdx]);
  };

  const seekTo = (seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const cycleRepeatMode = () => {
    setRepeatMode((prev) => (prev === 'OFF' ? 'ALL' : prev === 'ALL' ? 'ONE' : 'OFF'));
  };

  const setPlaybackPreset = (mode: 'NORMAL' | 'SPEED_UP' | 'SLOW' | 'NIGHT') => {
    const audio = audioRef.current;
    if (mode === 'NORMAL') {
      setPlaybackRate(1);
      setNightMode(false);
      if (audio) {
        audio.playbackRate = 1;
        audio.volume = 1;
      }
    } else if (mode === 'SPEED_UP') {
      setPlaybackRate(1.25);
      if (audio) audio.playbackRate = 1.25;
    } else if (mode === 'SLOW') {
      setPlaybackRate(0.85);
      if (audio) audio.playbackRate = 0.85;
    } else if (mode === 'NIGHT') {
      const nextNight = !nightMode;
      setNightMode(nextNight);
      if (audio) audio.volume = nextNight ? 0.55 : 1;
    }
  };

  const closePlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    setCurrentTrack(null);
    setIsPlaying(false);
    setShowLyrics(false);
  };

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        repeatMode,
        playbackRate,
        nightMode,
        showLyrics,
        playTrack,
        togglePlay,
        playNext,
        playPrevious,
        seekTo,
        cycleRepeatMode,
        setPlaybackPreset,
        setShowLyrics,
        closePlayer,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
         }
