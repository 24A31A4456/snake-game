import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Gamepad2, Music } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <header className="relative z-10 pt-12 pb-8 px-6 text-center">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-cyan-400">System Online</span>
        </motion.div>
        
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter italic mb-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-pink-500 drop-shadow-[0_0_30px_rgba(6,182,212,0.3)]">
            NEON RHYTHM
          </span>
        </h1>
        <p className="text-slate-400 font-medium tracking-[0.2em] uppercase text-sm max-w-lg mx-auto">
          Combine your reflexes with the beat in the ultimate synth-wave experience.
        </p>
      </header>

      <main className="relative z-10 container mx-auto px-6 pb-24">
        <div className="flex flex-col items-center justify-center gap-12 max-w-4xl mx-auto">
          {/* Snake Game - Main Focus */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full flex justify-center"
          >
            <SnakeGame />
          </motion.div>

          {/* Music Player - Secondary Focus */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-full flex justify-center"
          >
            <MusicPlayer />
          </motion.div>

          {/* Info Section - Centered */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <div className="p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md">
              <div className="flex items-center gap-3 mb-4 text-cyan-400">
                <Gamepad2 className="w-5 h-5 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <h4 className="font-bold uppercase tracking-widest text-xs">Controls</h4>
              </div>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex justify-between"><span>Move</span> <span className="text-white font-mono">Arrows</span></li>
                <li className="flex justify-between"><span>Pause</span> <span className="text-white font-mono">Space</span></li>
              </ul>
            </div>

            <div className="p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md">
              <div className="flex items-center gap-3 mb-4 text-pink-400">
                <Music className="w-5 h-5 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
                <h4 className="font-bold uppercase tracking-widest text-xs">Now Playing</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Music is synced to the game environment. Feel the pulse, find the rhythm.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-12 border-t border-white/5 text-center">
        <p className="text-slate-600 text-xs font-mono tracking-widest uppercase">
          &copy; 2026 Neon Rhythm Labs // Built for the Future
        </p>
      </footer>
    </div>
  );
}
