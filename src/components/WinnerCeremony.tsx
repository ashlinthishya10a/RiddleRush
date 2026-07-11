import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Sparkles, 
  RotateCcw, 
  Download, 
  X, 
  Crown, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Star,
  Activity
} from 'lucide-react';

export const WinnerCeremony: React.FC = () => {
  const { teams, resetGame, setGameStatus } = useGameStore();
  const [isOpen, setIsOpen] = useState(true);
  const [particleDelay, setParticleDelay] = useState(true);

  // Sound placeholder
  useEffect(() => {
    try {
      console.log('[Sound Placeholder] Playing Championship Winner Fanfare!');
    } catch (e) {}
    
    const timer = setTimeout(() => {
      setParticleDelay(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Determine the winning team (highest score, tie-breaker: furthest position)
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.currentPosition - a.currentPosition;
  });

  const winner = sortedTeams[0];

  if (!winner || !isOpen) return null;

  // Real data-driven download results helper
  const handleDownloadResults = () => {
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Rank,Team Name,Score,Position,Correct Answers,Wrong Answers\n";
      
      sortedTeams.forEach((t, i) => {
        csvContent += `${i + 1},"${t.name}",${t.score},Cell ${t.currentPosition},${t.riddlesCorrect},${t.riddlesWrong}\n`;
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "Riddle_Rush_Tournament_Results.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to export results", err);
    }
  };

  const handleReplayMatch = () => {
    resetGame();
    setGameStatus('playing');
    setIsOpen(false);
  };

  // Generate 45 randomized floating particle configs
  const particles = Array.from({ length: 45 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100 + 100,
    size: Math.random() * 8 + 4,
    color: ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'][Math.floor(Math.random() * 5)],
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2,
    scale: Math.random() * 0.8 + 0.4
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      
      {/* CONFETTI & SPARKS BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {!particleDelay && particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ 
              opacity: 0, 
              y: '110vh', 
              x: `${p.x}vw`, 
              scale: p.scale,
              rotate: 0 
            }}
            animate={{ 
              opacity: [0, 1, 1, 0], 
              y: '-10vh',
              x: `${p.x + (Math.random() * 20 - 10)}vw`,
              rotate: 360 
            }}
            transition={{ 
              duration: p.duration, 
              repeat: Infinity, 
              delay: p.delay, 
              ease: 'easeOut' 
            }}
            className="absolute rounded-full"
            style={{ 
              width: p.size, 
              height: p.size, 
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}80`
            }}
          />
        ))}

        {/* Ambient golden rays */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[160px] animate-pulse" />
      </div>

      {/* WINNER CARD CONTAINER */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15 }}
        className="w-full max-w-2xl bg-slate-900/80 border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl relative z-10 text-center space-y-8 backdrop-blur-xl"
      >
        
        {/* CLOSE BUTTON */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute right-6 top-6 p-2 text-slate-500 hover:text-slate-350 bg-slate-950/40 rounded-full border border-slate-800 hover:scale-105 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* HEADER BADGE */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="relative"
          >
            {/* Crown decoration */}
            <Crown className="w-10 h-10 text-amber-400 absolute -top-8 left-1/2 -translate-x-1/2 rotate-12 drop-shadow-lg" />
            
            {/* Neon back ring */}
            <div className="absolute inset-0 bg-amber-500/10 rounded-full blur-md animate-ping" />
            
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-2xl shadow-amber-500/20 relative">
              <Trophy className="w-12 h-12 text-slate-950" />
            </div>
          </motion.div>
        </div>

        {/* ANNOUNCEMENT */}
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-400 font-mono flex items-center justify-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" /> Grand Champion Crowned <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
          </span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-none">
            {winner.name}
          </h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium">
            Conquered the Riddle Rush board in spectacular fashion, establishing absolute dominance in the arena.
          </p>
        </div>

        {/* WINNING STATS BENTO GROUP */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/40 border border-slate-950 rounded-2xl p-5 text-left">
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-black uppercase text-slate-500 block">Final Score</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-amber-400 font-mono">{winner.score}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase font-sans">pts</span>
            </div>
          </div>

          <div className="space-y-1.5 border-l border-slate-800/50 pl-4">
            <span className="text-[9px] font-mono font-black uppercase text-slate-500 block">Position</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-white font-mono flex items-center gap-1">
                <MapPin className="w-4 h-4 text-indigo-400" /> Cell {winner.currentPosition}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 border-y md:border-y-0 md:border-l border-slate-800/50 py-3 md:py-0 md:pl-4 col-span-2 md:col-span-1">
            <span className="text-[9px] font-mono font-black uppercase text-slate-500 block">Solved Rates</span>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-0.5">
                <CheckCircle className="w-3.5 h-3.5" /> {winner.riddlesCorrect}
              </span>
              <span className="text-xs font-bold text-rose-500 flex items-center gap-0.5">
                <XCircle className="w-3.5 h-3.5" /> {winner.riddlesWrong}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 border-l border-slate-800/50 pl-4">
            <span className="text-[9px] font-mono font-black uppercase text-slate-500 block">Achievements</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
              <Star className="w-3 h-3 fill-indigo-400 stroke-none" /> Perfect Run
            </span>
          </div>
        </div>

        {/* HERO IMAGE OR ILLUSTRATION OF VICTORY */}
        <div className="flex items-center gap-3 justify-center p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
          <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-bold text-slate-300">
            Performance accuracy calculated at {winner.riddlesAttempted > 0 ? Math.round((winner.riddlesCorrect / winner.riddlesAttempted) * 100) : 100}% solver precision.
          </span>
        </div>

        {/* GRAND ACTION DECK */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 justify-center">
          <button
            onClick={handleReplayMatch}
            className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Replay Match
          </button>
          <button
            onClick={handleDownloadResults}
            className="w-full sm:w-auto px-6 py-3.5 bg-slate-950 hover:bg-slate-850 text-slate-200 border border-slate-850 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Export Results CSV
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer"
          >
            Review Board Standings
          </button>
        </div>

      </motion.div>
    </div>
  );
};
