import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

export const LiveEventBanner: React.FC = () => {
  const logs = useGameStore((state) => state.logs);
  const [activeBanner, setActiveBanner] = useState<{ id: string; message: string; type: string } | null>(null);

  useEffect(() => {
    if (logs.length > 0) {
      const latestLog = logs[logs.length - 1];
      if (latestLog.message && !latestLog.message.includes('game platform booted')) {
        setActiveBanner({
          id: latestLog.id,
          message: latestLog.message,
          type: latestLog.type
        });

        // Auto-dismiss after 6 seconds
        const timer = setTimeout(() => {
          setActiveBanner(null);
        }, 6000);

        return () => clearTimeout(timer);
      }
    }
  }, [logs]);

  if (!activeBanner) return null;

  const getEmojiAndStyle = (type: string, msg: string) => {
    const lMsg = msg.toLowerCase();
    if (lMsg.includes('consecutive') || type === 'forced_riddle') {
      return { emoji: '⚡', bg: 'bg-red-500/10 border-red-500/20 text-red-500 dark:bg-red-950/20 shadow-lg shadow-red-500/5' };
    }
    switch (type) {
      case 'roll':
        return { emoji: '🎲', bg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 dark:bg-indigo-950/20 shadow-lg shadow-indigo-500/5' };
      case 'move':
        return { emoji: '🧩', bg: 'bg-blue-500/10 border-blue-500/20 text-blue-500 dark:bg-blue-950/20 shadow-lg shadow-blue-500/5' };
      case 'correct':
        return { emoji: '🔥', bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:bg-emerald-950/20 shadow-lg shadow-emerald-500/5' };
      case 'wrong':
        return { emoji: '❌', bg: 'bg-rose-500/10 border-rose-500/20 text-rose-500 dark:bg-rose-950/20 shadow-lg shadow-rose-500/5' };
      case 'skip':
        return { emoji: '⏩', bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500 dark:bg-amber-950/20 shadow-lg shadow-amber-500/5' };
      default:
        if (lMsg.includes('takes the lead') || lMsg.includes('winning streak') || lMsg.includes('unlocked') || lMsg.includes('approved')) {
          return { emoji: '🏆', bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500 dark:bg-amber-950/20 shadow-lg shadow-amber-500/5' };
        }
        return { emoji: '⚙️', bg: 'bg-slate-500/10 border-slate-500/20 text-slate-500 dark:bg-slate-950/20 shadow-lg shadow-slate-500/5' };
    }
  };

  const config = getEmojiAndStyle(activeBanner.type, activeBanner.message);

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBanner.id}
          initial={{ opacity: 0, y: -30, scale: 0.9, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, scale: 0.95, filter: 'blur(5px)' }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="pointer-events-auto"
        >
          <div className={`flex items-center justify-between p-3.5 rounded-2xl border backdrop-blur-md transition-all duration-300 ${config.bg} relative overflow-hidden`}>
            {/* Ambient sliding highlight overlay */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-current to-transparent opacity-40 animate-pulse" />
            
            <div className="flex items-center gap-3">
              <span className="text-xl shrink-0 animate-bounce">{config.emoji}</span>
              <p className="text-xs font-extrabold tracking-wide text-slate-800 dark:text-slate-100 uppercase font-mono">
                {activeBanner.message}
              </p>
            </div>

            <button
              onClick={() => setActiveBanner(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/10 dark:hover:bg-slate-800/40 transition shrink-0 ml-4 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default LiveEventBanner;
