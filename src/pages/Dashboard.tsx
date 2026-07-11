import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  TrendingUp, 
  Users2, 
  ScrollText, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  Trophy,
  Activity,
  UserCheck,
  AlertTriangle,
  Clock
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    status, 
    teams, 
    logs, 
    setGameStatus, 
    resetGame, 
    setActiveView, 
    currentTurnTeamId,
    globalTimerSeconds,
    globalTimerIsRunning,
    globalTimerDuration,
    setGlobalTimerDuration,
    startGlobalTimer,
    pauseGlobalTimer,
    resetGlobalTimer
  } = useGameStore();

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  // Metrics extraction logic
  const totalTeams = teams.length;
  const activeTeamsCount = teams.filter(t => t.status === 'active').length;
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const topTeam = sortedTeams[0];
  const averageScore = totalTeams > 0 ? Math.round(teams.reduce((acc, curr) => acc + curr.score, 0) / totalTeams) : 0;

  // Active Team Turn
  const activeTurnTeam = teams.find(t => t.id === currentTurnTeamId);

  // Helper to format remaining timer seconds
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 15 } }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Upper Welcome Header & Game State Controls */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Overview</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Tournament Headquarters
          </h1>

        </div>

        {/* Global Controls Desk */}
        <div className="flex flex-wrap items-center gap-3">
          {status === 'idle' && (
            <button
              onClick={() => setGameStatus('playing')}
              id="btn-start-game"
              className="px-5 py-2.5 bg-indigo-600 rounded-lg text-sm font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-150 dark:shadow-none transition-all active:scale-95 cursor-pointer"
            >
              Start Game
            </button>
          )}

          {status === 'playing' && (
            <>
              <button
                onClick={() => setGameStatus('paused')}
                id="btn-pause-game"
                className="px-5 py-2.5 bg-amber-500 rounded-lg text-sm font-semibold text-white hover:bg-amber-600 shadow-lg shadow-amber-100 dark:shadow-none transition-all active:scale-95 cursor-pointer"
              >
                Pause Game
              </button>
              <button
                onClick={() => setShowEndConfirm(true)}
                id="btn-end-game-trigger"
                className="px-5 py-2.5 bg-rose-600 rounded-lg text-sm font-semibold text-white hover:bg-rose-700 shadow-lg shadow-rose-100 dark:shadow-none transition-all active:scale-95 cursor-pointer"
              >
                End Game
              </button>
            </>
          )}

          {status === 'paused' && (
            <>
              <button
                onClick={() => setGameStatus('playing')}
                id="btn-resume-game"
                className="px-5 py-2.5 bg-indigo-600 rounded-lg text-sm font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-150 dark:shadow-none transition-all active:scale-95 cursor-pointer"
              >
                Resume Game
              </button>
              <button
                onClick={() => setShowEndConfirm(true)}
                className="px-5 py-2.5 bg-rose-600 rounded-lg text-sm font-semibold text-white hover:bg-rose-700 shadow-lg shadow-rose-100 dark:shadow-none transition-all active:scale-95 cursor-pointer"
              >
                End Game
              </button>
            </>
          )}

          {status === 'ended' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Session Finished
            </span>
          )}

          <button
            onClick={() => setShowResetConfirm(true)}
            id="btn-reset-game-trigger"
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
          >
            Reset Game
          </button>
        </div>
      </motion.div>

      {/* Grid: Quick Performance Statistics */}
      <motion.div variants={itemVariants} className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* Teams Metric */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all dark:bg-slate-900 dark:border-slate-800 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:scale-125 transition duration-500" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Teams Registry</p>
          <div className="flex items-baseline gap-1.5 relative z-10">
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{activeTeamsCount}</span>
            <span className="text-xs text-slate-400 font-medium">/ {totalTeams} Registered</span>
          </div>
          <div className="mt-2 text-[10px] text-indigo-500 dark:text-indigo-400 font-bold flex items-center gap-1">
            <Users2 className="w-3.5 h-3.5" /> Synchronized & active
          </div>
        </motion.div>

        {/* Score Metric */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all dark:bg-slate-900 dark:border-slate-800 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-xl group-hover:scale-125 transition duration-500" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Average Score</p>
          <div className="flex items-baseline gap-1.5 relative z-10">
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">{averageScore}</span>
            <span className="text-xs text-slate-400 font-medium">Points / Team</span>
          </div>
          <div className="mt-2 text-[10px] text-pink-500 dark:text-pink-400 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> High competitive engagement
          </div>
        </motion.div>

        {/* Leader Metric */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all dark:bg-slate-900 dark:border-slate-800 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:scale-125 transition duration-500" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Current Leader</p>
          <div className="truncate relative z-10">
            <span className="text-sm font-black text-slate-900 dark:text-white block truncate">
              {topTeam ? topTeam.name : 'No Registered Teams'}
            </span>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">
              {topTeam ? `${topTeam.score} pts (Cell ${topTeam.currentPosition})` : 'Awaiting start'}
            </span>
          </div>
          <div className="mt-2 text-[10px] text-amber-500 dark:text-amber-450 font-bold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 animate-bounce" /> Leads the leaderboard
          </div>
        </motion.div>

        {/* Playroom status */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all dark:bg-slate-900 dark:border-slate-800 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition duration-500" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">🟢 Event Health</p>
          <div className="relative z-10">
            <span className="text-sm font-black text-slate-900 dark:text-white block">Board - Ready</span>
            <span className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Riddle Engine - Loaded

            </span>
          </div>
          <div className="mt-2 text-[10px] text-emerald-500 dark:text-emerald-400 font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" /> Leaderboard - Synced
          </div>
        </motion.div>
      </motion.div>

      {/* Global Event Timer Control Deck */}
      <motion.div 
        variants={itemVariants}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500 animate-pulse" /> Global Event Countdown Timer
            </h2>
            <p className="text-xs text-slate-500">
              Synchronized real-time clock projected onto the audience screen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Countdown clock display */}
            <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <span className={`text-2xl font-black font-mono tracking-tight ${globalTimerSeconds <= 120 ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-slate-800 dark:text-slate-100'}`}>
                {formatTime(globalTimerSeconds)}
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Left</span>
            </div>

            {/* Quick selectors */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-lg">
              {[900, 1800, 2700, 3600].map((sec) => (
                <button
                  key={sec}
                  onClick={() => setGlobalTimerDuration(sec)}
                  className={`px-2 py-1 rounded text-xs font-bold transition cursor-pointer ${
                    globalTimerDuration === sec
                      ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {sec / 60}m
                </button>
              ))}
            </div>

            {/* Timer controls */}
            <div className="flex items-center gap-2">
              {!globalTimerIsRunning ? (
                <button
                  onClick={startGlobalTimer}
                  id="btn-start-global-timer"
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-white stroke-none" /> Start Clock
                </button>
              ) : (
                <button
                  onClick={pauseGlobalTimer}
                  id="btn-pause-global-timer"
                  className="px-4 py-2 bg-amber-500 text-white hover:bg-amber-600 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Pause className="h-3.5 w-3.5 fill-white stroke-none" /> Pause Clock
                </button>
              )}
              <button
                onClick={resetGlobalTimer}
                id="btn-reset-global-timer"
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 active:scale-95 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Two Column Layout: Main details & Logs */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left: Interactive Control Deck / Contestants Tracking */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-indigo-500" /> Contestant Turn Hub
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Active turn highlights and direct control shortcuts for each team.
                </p>
              </div>

              {status === 'playing' && (
                <button
                  onClick={() => setActiveView('board')}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 transition"
                >
                  Dice Console &rarr;
                </button>
              )}
            </div>

            {totalTeams === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users2 className="h-12 w-12 text-slate-300 dark:text-slate-700 stroke-1 mb-3" />
                <p className="text-sm text-slate-500 max-w-sm">
                  There are no teams in the registry. Head over to the Teams Panel to seed contestants!
                </p>
                <button 
                  onClick={() => setActiveView('teams')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Register Teams Now
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/40">Team</th>
                      <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/40">Position</th>
                      <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/40 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((team) => {
                      const isActiveTurn = team.id === currentTurnTeamId;

                      return (
                        <tr 
                          key={team.id}
                          className={`border-b border-slate-50 hover:bg-slate-50/50 transition-colors dark:border-slate-800/50 dark:hover:bg-slate-800/30 ${
                            isActiveTurn ? 'bg-indigo-50/30 dark:bg-indigo-500/5' : ''
                          }`}
                        >
                          <td className="px-6 py-4 flex items-center gap-3">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }}></span>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-bold text-slate-900 dark:text-slate-150">{team.name}</p>
                                {isActiveTurn && (
                                  <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide shrink-0">
                                    Turn
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400">
                                {team.participant1.name}, {team.participant2.name}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Cell {team.currentPosition}
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-indigo-600 dark:text-indigo-400 text-right">
                            {team.score} pts
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>

        {/* Right: Realtime Log Feed Stream */}
        <motion.div variants={itemVariants} className="flex flex-col">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col flex-1 dark:bg-slate-900 dark:border-slate-800">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">Activity Stream</span>
              <button 
                onClick={() => setActiveView('logs')}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 cursor-pointer"
              >
                View Logs
              </button>
            </div>
            
            <div className="flex-1 p-6 space-y-5 overflow-y-auto max-h-[380px]">
              {logs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center h-full">
                  <ScrollText className="h-10 w-10 text-slate-300 dark:text-slate-700 stroke-1 mb-2" />
                  <p className="text-xs text-slate-400">No events logged yet.</p>
                </div>
              ) : (
                logs.slice(0, 15).map((log, index) => {
                  const colorsMap: Record<string, { bg: string, text: string }> = {
                    correct: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
                    wrong: { bg: 'bg-rose-50', text: 'text-rose-600' },
                    forced_riddle: { bg: 'bg-amber-50', text: 'text-amber-600' },
                    roll: { bg: 'bg-blue-50', text: 'text-blue-600' },
                    move: { bg: 'bg-indigo-50', text: 'text-indigo-600' },
                    system: { bg: 'bg-slate-100', text: 'text-slate-600' }
                  };
                  
                  const activeTheme = colorsMap[log.type] || { bg: 'bg-slate-50', text: 'text-slate-500' };

                  return (
                    <div key={log.id} className="flex gap-4 group">
                      <div className="relative flex flex-col items-center shrink-0">
                        <div className={`w-8 h-8 rounded-full ${activeTheme.bg} border border-slate-100 dark:border-slate-800 flex items-center justify-center ${activeTheme.text} z-10 text-xs font-bold`}>
                          {log.teamName ? log.teamName.slice(0, 2).toUpperCase() : 'SYS'}
                        </div>
                        {index < Math.min(logs.length, 15) - 1 && (
                          <div className="w-px h-full bg-slate-100 dark:bg-slate-800 absolute top-8"></div>
                        )}
                      </div>
                      <div className="pt-1 pb-2">
                        <p className="text-xs text-slate-800 dark:text-slate-300 leading-normal">
                          {log.teamName ? (
                            <span className="font-bold text-slate-900 dark:text-white mr-1">{log.teamName}</span>
                          ) : null}
                          {log.message}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{log.timestamp}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </motion.div>

      </div>

      {/* CONFIRMATION DIALOG MODALS */}
      <AnimatePresence>
        {/* Reset Confirmation */}
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-150 dark:bg-slate-900 dark:border-slate-800"
            >
              <div className="flex items-center gap-3 text-amber-600 dark:text-amber-500 mb-4">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="text-lg font-bold">Reset Game State?</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                This will revert all teams' scores back to 0, return all team tokens to Cell 1, and wipe out the game event logs. This action cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-reset"
                  onClick={() => {
                    resetGame();
                    setShowResetConfirm(false);
                  }}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
                >
                  Confirm Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* End Game Confirmation */}
        {showEndConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-150 dark:bg-slate-900 dark:border-slate-800"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-500 mb-4">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="text-lg font-bold">Conclude Current Game?</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                This will finalize the tournament. No further dice rolls or moves can occur unless reset. Do you wish to terminate the active game?
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setShowEndConfirm(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-end"
                  onClick={() => {
                    setGameStatus('ended');
                    setShowEndConfirm(false);
                  }}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                >
                  End Game
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
export default Dashboard;
