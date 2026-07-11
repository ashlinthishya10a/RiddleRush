import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Award, 
  TrendingUp,
  User,
  Crown,
  Sparkles,
  Zap,
  Target,
  ArrowUpDown
} from 'lucide-react';

type SortCriteria = 'score' | 'position' | 'riddles';

export const Leaderboard: React.FC = () => {
  const { teams } = useGameStore();
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>('score');

  // Sort teams based on criteria
  const sortedTeams = [...teams].sort((a, b) => {
    if (sortCriteria === 'score') {
      if (b.score !== a.score) return b.score - a.score;
      return b.currentPosition - a.currentPosition;
    } else if (sortCriteria === 'position') {
      if (b.currentPosition !== a.currentPosition) return b.currentPosition - a.currentPosition;
      return b.score - a.score;
    } else {
      const aAccuracy = a.riddlesCorrect;
      const bAccuracy = b.riddlesCorrect;
      if (bAccuracy !== aAccuracy) return bAccuracy - aAccuracy;
      return b.score - a.score;
    }
  });

  // Find premium records for Quick Stats Cards
  const topScorer = teams.length > 0 ? [...teams].sort((a, b) => b.score - a.score)[0] : null;
  const boardLeader = teams.length > 0 ? [...teams].sort((a, b) => b.currentPosition - a.currentPosition)[0] : null;
  const accuracyLeader = teams.length > 0 ? [...teams].sort((a, b) => b.riddlesCorrect - a.riddlesCorrect)[0] : null;

  // Podium positioning (2nd, 1st, 3rd)
  const topThree = [...teams].sort((a, b) => b.score - a.score).slice(0, 3);
  const podiumOrder = (() => {
    if (topThree.length === 1) return [topThree[0]];
    if (topThree.length === 2) return [topThree[1], topThree[0]];
    if (topThree.length >= 3) return [topThree[1], topThree[0], topThree[2]];
    return [];
  })();

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 ring-2 ring-white dark:ring-slate-900 animate-bounce">
            <Crown className="h-4 w-4" />
          </span>
        );
      case 2:
        return (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-400 text-white font-extrabold text-xs shadow-md shadow-slate-400/20 ring-2 ring-white dark:ring-slate-900">
            2
          </span>
        );
      case 3:
        return (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-700 text-white font-extrabold text-xs shadow-md shadow-amber-700/20 ring-2 ring-white dark:ring-slate-900">
            3
          </span>
        );
      default:
        return (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 font-bold text-xs dark:bg-slate-800 dark:text-slate-400">
            {rank}
          </span>
        );
    }
  };

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 15 } }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      
      {/* Upper Status Welcome Banner */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Session Standings</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Live Rankings & Analytics
          </h1>
        </div>
        
        {/* Sorting Toggles */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
          <button
            onClick={() => setSortCriteria('score')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              sortCriteria === 'score' 
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' 
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span>Score</span>
          </button>
          <button
            onClick={() => setSortCriteria('position')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              sortCriteria === 'position' 
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' 
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-indigo-500" />
            <span>Board Progress</span>
          </button>
          <button
            onClick={() => setSortCriteria('riddles')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              sortCriteria === 'riddles' 
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' 
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
            <span>Riddles Solved</span>
          </button>
        </div>
      </motion.div>

      {/* Dynamic Summary Cards */}
      {teams.length > 0 && (
        <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-3">
          {/* Top Scorer Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition duration-200">
            <div className="absolute top-0 right-0 p-2 text-indigo-500/10 pointer-events-none group-hover:scale-110 transition-transform duration-200">
              <Trophy className="h-16 w-16" />
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-100 dark:border-amber-500/10 shrink-0">
              <Trophy className="h-6 w-6 text-amber-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block leading-none mb-1.5">
                Session Top Scorer
              </span>
              <p className="text-sm font-black text-slate-800 dark:text-slate-200 truncate">
                {topScorer?.name || 'N/A'}
              </p>
              <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono leading-none">
                {topScorer?.score ?? 0} <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">PTS</span>
              </p>
            </div>
          </div>

          {/* Longest Trekker Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition duration-200">
            <div className="absolute top-0 right-0 p-2 text-indigo-500/10 pointer-events-none group-hover:scale-110 transition-transform duration-200">
              <MapPin className="h-16 w-16" />
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/10 shrink-0">
              <MapPin className="h-6 w-6 text-indigo-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block leading-none mb-1.5">
                Board Pioneer
              </span>
              <p className="text-sm font-black text-slate-800 dark:text-slate-200 truncate">
                {boardLeader?.name || 'N/A'}
              </p>
              <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono leading-none">
                Cell {boardLeader?.currentPosition ?? 1} <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">/ 24</span>
              </p>
            </div>
          </div>

          {/* Riddle Master Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition duration-200">
            <div className="absolute top-0 right-0 p-2 text-emerald-500/10 pointer-events-none group-hover:scale-110 transition-transform duration-200">
              <Award className="h-16 w-16" />
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/10 shrink-0">
              <Award className="h-6 w-6 text-emerald-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block leading-none mb-1.5">
                Riddle Maestro
              </span>
              <p className="text-sm font-black text-slate-800 dark:text-slate-200 truncate">
                {accuracyLeader?.name || 'N/A'}
              </p>
              <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-1 font-mono leading-none">
                {accuracyLeader?.riddlesCorrect ?? 0} <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SOLVED</span>
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Gamified 3D Podium Area */}
      {teams.length >= 2 && sortCriteria === 'score' && (
        <motion.div 
          variants={itemVariants}
          className="rounded-3xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white p-6 shadow-xl dark:border-slate-800/80 dark:bg-slate-950 dark:from-slate-900/90 dark:to-slate-950/80 relative overflow-hidden"
        >
          {/* Subtle star particle backgrounds */}
          <div className="absolute top-4 left-6 text-indigo-500/20">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div className="absolute bottom-8 right-12 text-indigo-500/10">
            <Sparkles className="h-8 w-8 animate-pulse" />
          </div>
 
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest block text-center mb-10">
            🥇 SESSION PODIUM STANDINGS 🥇
          </span>
 
          {/* Render the podium blocks */}
          <div className="flex items-end justify-center gap-4 sm:gap-8 max-w-xl mx-auto pt-8">
            <AnimatePresence mode="popLayout">
              {podiumOrder.map((team, index) => {
                const actualRank = topThree.findIndex(t => t.id === team.id) + 1;
                const isWinner = actualRank === 1;
                const isSecond = actualRank === 2;
                
                // Heights of columns for 3D look
                const columnHeight = isWinner ? 'h-36' : isSecond ? 'h-28' : 'h-20';
                
                // Rich glowing gradients for pedestals to look premium in dark mode
                const baseColor = isWinner 
                  ? 'bg-gradient-to-b from-amber-500/20 to-amber-500/5 dark:from-amber-500/30 dark:to-amber-500/10' 
                  : isSecond 
                    ? 'bg-gradient-to-b from-slate-400/20 to-slate-400/5 dark:from-slate-400/30 dark:to-slate-400/10' 
                    : 'bg-gradient-to-b from-amber-700/20 to-amber-700/5 dark:from-amber-700/30 dark:to-amber-700/10';
                
                const borderColor = isWinner 
                  ? 'border-amber-500/40 dark:border-amber-500/60' 
                  : isSecond 
                    ? 'border-slate-400/40 dark:border-slate-400/60' 
                    : 'border-amber-700/40 dark:border-amber-700/60';
                
                return (
                  <motion.div
                    key={team.id}
                    layoutId={`podium-${team.id}`}
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                    className="flex flex-col items-center flex-1 min-w-[100px]"
                  >
                    {/* Character Avatar bubble above the column */}
                    <div className="relative mb-3 flex flex-col items-center">
                      {isWinner && (
                        <Crown className="h-6 w-6 text-amber-500 animate-bounce absolute -top-5 left-1/2 -translate-x-1/2" />
                      )}
                      
                      <div 
                        className="h-14 h-14 w-14 rounded-full ring-4 ring-white dark:ring-slate-950 shadow-lg flex items-center justify-center text-white font-black text-lg relative"
                        style={{ 
                          backgroundColor: team.color,
                          boxShadow: `0 8px 16px ${team.color}25`
                        }}
                      >
                        {team.name.charAt(0).toUpperCase()}
                        <span className={`absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-full flex items-center justify-center text-xs font-black border-2 border-white dark:border-slate-950 shadow-md ${
                          isWinner 
                            ? 'bg-amber-500 text-white shadow-amber-500/30' 
                            : isSecond 
                              ? 'bg-slate-400 text-white shadow-slate-400/30' 
                              : 'bg-amber-800 text-white shadow-amber-800/30'
                        }`}>
                          {actualRank}
                        </span>
                      </div>
                      
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100 truncate w-24 text-center mt-2 leading-tight">
                        {team.name}
                      </p>
                      <p className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 mt-0.5 leading-none font-mono">
                        {team.score} PTS
                      </p>
                    </div>

                    {/* Physical Column pedestal stand */}
                    <div className={`w-full rounded-t-2xl border-t border-x ${columnHeight} ${baseColor} ${borderColor} flex items-center justify-center transition-all duration-300 relative shadow-inner overflow-hidden`}>
                      <span className={`text-3xl font-black ${
                        isWinner 
                          ? 'text-amber-500 dark:text-amber-400 drop-shadow-[0_2px_8px_rgba(245,158,11,0.4)]' 
                          : isSecond 
                            ? 'text-slate-500 dark:text-slate-300 drop-shadow-[0_2px_8px_rgba(148,163,184,0.4)]' 
                            : 'text-amber-700 dark:text-amber-600 drop-shadow-[0_2px_8px_rgba(180,83,9,0.4)]'
                      }`}>
                        {actualRank === 1 ? '1st' : actualRank === 2 ? '2nd' : '3rd'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Main Table card */}
      <motion.div variants={itemVariants} className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden dark:border-slate-800/80 dark:bg-slate-950">
        
        {/* Table Header Description bar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/20 dark:border-slate-800 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-indigo-500" />
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Interactive Contestant Rankings
            </span>
          </div>
          <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2.5 py-1 rounded-full dark:bg-indigo-500/10 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 self-start sm:self-auto leading-none">
            <ArrowUpDown className="h-3 w-3" /> sorted by {sortCriteria}
          </span>
        </div>

        {/* The Table Grid */}
        <div className="overflow-x-auto">
          {sortedTeams.length === 0 ? (
            <div className="p-16 text-center text-slate-400 dark:text-slate-500 text-sm">
              No registered teams are available in this session. Register teams in the Teams Panel.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
              <thead className="bg-slate-50/40 dark:bg-slate-900/10">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Rank</th>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Team / Members</th>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Board Position</th>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Board Progress</th>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Riddle Stats</th>
                  <th scope="col" className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Score</th>
                </tr>
              </thead>
              
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-white/10">
                <AnimatePresence mode="popLayout" initial={false}>
                  {sortedTeams.map((team, index) => {
                    const rank = index + 1;
                    const cellPercentage = Math.min(100, Math.round((team.currentPosition / 24) * 100));

                    return (
                      <motion.tr
                        layout
                        key={team.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                        className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition group"
                      >
                        {/* Rank Badge */}
                        <td className="whitespace-nowrap px-6 py-4.5 font-medium">
                          <div className="flex items-center justify-start h-8 w-8">
                            {getRankBadge(rank)}
                          </div>
                        </td>

                        {/* Team brand and participants */}
                        <td className="whitespace-nowrap px-6 py-4.5">
                          <div className="flex items-center gap-3">
                            <span 
                              className="h-4 w-4 rounded-full shadow-sm shrink-0 ring-2 ring-white dark:ring-slate-950 transition-transform group-hover:scale-110" 
                              style={{ backgroundColor: team.color }}
                            />
                            <div>
                              <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                                {team.name}
                                {rank === 1 && (
                                  <span className="text-[9px] font-extrabold bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded leading-none uppercase tracking-wide shrink-0">
                                    Leader
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 mt-1 leading-none">
                                <User className="h-3 w-3 text-slate-400/80" />
                                {team.participant1.name} &middot; {team.participant2.name}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Current Cell position */}
                        <td className="whitespace-nowrap px-6 py-4.5 text-sm text-slate-700 dark:text-slate-300 font-bold">
                          <div className="flex items-center gap-1.5 font-mono">
                            <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                            Cell {team.currentPosition} / 24
                          </div>
                        </td>

                        {/* Progress Bar represent board completion */}
                        <td className="whitespace-nowrap px-6 py-4.5 min-w-[150px]">
                          <div className="flex items-center gap-3">
                            <div className="w-24 bg-slate-100 rounded-full h-2 dark:bg-slate-800 shadow-inner overflow-hidden shrink-0">
                              <motion.div 
                                className="h-full rounded-full bg-indigo-600" 
                                style={{ backgroundColor: team.color }}
                                initial={{ width: 0 }}
                                animate={{ width: `${cellPercentage}%` }}
                                transition={{ duration: 0.8, type: 'spring' }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono shrink-0">{cellPercentage}%</span>
                          </div>
                        </td>

                        {/* Riddles statistics */}
                        <td className="whitespace-nowrap px-6 py-4.5 text-xs">
                          <div className="flex items-center gap-3.5">
                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold">
                              <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>{team.riddlesCorrect} ✓</span>
                            </div>
                            <div className="flex items-center gap-1 text-rose-500 font-extrabold">
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>{team.riddlesWrong} ✗</span>
                            </div>
                          </div>
                        </td>

                        {/* Core score tally */}
                        <td className="whitespace-nowrap px-6 py-4.5 text-right font-black text-sm text-slate-900 dark:text-white font-mono">
                          <span className="text-indigo-600 dark:text-indigo-400">{team.score}</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold ml-1 uppercase">pts</span>
                        </td>

                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>

      </motion.div>
    </motion.div>
  );
};
export default Leaderboard;
