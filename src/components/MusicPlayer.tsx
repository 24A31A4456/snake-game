import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { DUMMY_TRACKS } from '../constants';

export const MusicPlayer: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentProgress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(currentProgress);
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  return (
    <div className="w-full max-w-md bg-black/40 backdrop-blur-xl rounded-3xl border border-pink-500/30 p-6 shadow-[0_0_50px_-12px_rgba(236,72,153,0.5)]">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center gap-6 mb-8">
        <motion.div 
          key={currentTrack.id}
          initial={{ rotate: -10, scale: 0.9, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          className="relative w-24 h-24 flex-shrink-0"
        >
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title}
            className={`w-full h-full object-cover rounded-2xl shadow-lg border-2 border-pink-500/50 ${isPlaying ? 'animate-pulse' : ''}`}
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-2 -right-2 bg-pink-500 p-1.5 rounded-lg shadow-lg">
            <Music className="w-4 h-4 text-black drop-shadow-[0_0_2px_rgba(0,0,0,0.5)]" />
          </div>
        </motion.div>

        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-black text-white truncate tracking-tight mb-1">
            {currentTrack.title}
          </h3>
          <p className="text-pink-400 font-medium text-sm tracking-widest uppercase">
            {currentTrack.artist}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-pink-500 to-purple-500 shadow-[0_0_10px_rgba(236,72,153,0.8)]"
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-500">
            <Volume2 className="w-4 h-4 drop-shadow-[0_0_3px_rgba(100,116,139,0.5)]" />
            <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
              <div className="w-2/3 h-full bg-slate-600" />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={prevTrack}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-6 h-6 fill-current drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]" />
            </button>
            
            <button 
              onClick={togglePlay}
              className="w-14 h-14 flex items-center justify-center bg-white text-black rounded-full hover:scale-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current drop-shadow-[0_0_3px_rgba(0,0,0,0.3)]" /> : <Play className="w-6 h-6 fill-current ml-1 drop-shadow-[0_0_3px_rgba(0,0,0,0.3)]" />}
            </button>

            <button 
              onClick={nextTrack}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-6 h-6 fill-current drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]" />
            </button>
          </div>

          <div className="w-20" /> {/* Spacer for balance */}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/5">
        <p className="text-xs text-slate-500 font-mono uppercase tracking-[0.2em] mb-4">Up Next</p>
        <div className="space-y-3">
          {DUMMY_TRACKS.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`w-full flex items-center gap-3 p-2 rounded-xl transition-colors ${
                idx === currentTrackIndex ? 'bg-pink-500/10 border border-pink-500/20' : 'hover:bg-white/5'
              }`}
            >
              <img src={track.cover} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
              <div className="flex-1 text-left min-w-0">
                <p className={`text-sm font-bold truncate ${idx === currentTrackIndex ? 'text-pink-400' : 'text-slate-300'}`}>
                  {track.title}
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{track.artist}</p>
              </div>
              {idx === currentTrackIndex && isPlaying && (
                <div className="flex gap-0.5 items-end h-3">
                  <motion.div animate={{ height: [4, 12, 6] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-pink-500" />
                  <motion.div animate={{ height: [8, 4, 10] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-pink-500" />
                  <motion.div animate={{ height: [6, 10, 4] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-0.5 bg-pink-500" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
