import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { BOARD_CELLS } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Maximize, 
  Minimize, 
  Users, 
  Clock, 
  Gamepad, 
  Trophy, 
  ArrowLeft,
  Tv,
  Sparkles,
  Zap,
  AlertTriangle,
  HelpCircle,
  Timer,
  LogOut
} from 'lucide-react';

export const AudienceView: React.FC = () => {
  const {
    status,
    teams,
    currentTurnTeamId,
    isDiceRolling,
    lastRolledValue,
    activeRiddle,
    activeRiddleTeamId,
    activeRiddleSecondsLeft,
    globalTimerSeconds,
    globalTimerIsRunning,
    globalTimerDuration,
    setAppMode,
    theme,
    setTheme
  } = useGameStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Auto-hide the translucent floating control bar after 3 seconds of mouse inactivity
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timeoutId);
    };
  }, []);

  // Listen to standard browser fullscreen changes (e.g. user pressing Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn("Fullscreen toggle failed", err);
    }
  };

  // Serpentine board calculation
  const getVisualBoardCells = () => {
    const rows: (typeof BOARD_CELLS)[] = [[], [], [], []];
    BOARD_CELLS.forEach((cell) => {
      const zeroIndexed = cell.number - 1;
      const rowIndex = Math.floor(zeroIndexed / 6);
      rows[rowIndex].push(cell);
    });
    rows[1].reverse();
    rows[3].reverse();
    return rows.flat();
  };

  const getCellDirectionSymbol = (cellNum: number) => {
    if (cellNum >= 1 && cellNum <= 5) return '→';
    if (cellNum === 6) return '↓';
    if (cellNum >= 7 && cellNum <= 11) return '←';
    if (cellNum === 12) return '↓';
    if (cellNum >= 13 && cellNum <= 17) return '→';
    if (cellNum === 18) return '↓';
    if (cellNum >= 19 && cellNum <= 23) return '←';
    if (cellNum === 24) return '★';
    return '';
  };

  const getCellColorClass = (type: string) => {
    switch (type) {
      case 'Start': return 'bg-slate-100/90 border-slate-300 text-slate-800 dark:bg-slate-900/60 dark:border-slate-800/80';
      case 'End': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:bg-emerald-500/5 dark:border-emerald-500/20';
      case 'Easy': return 'bg-blue-500/5 border-blue-500/30 text-blue-600 dark:bg-blue-500/5 dark:border-blue-500/20';
      case 'Medium': return 'bg-indigo-500/5 border-indigo-500/30 text-indigo-600 dark:bg-indigo-500/5 dark:border-indigo-500/20';
      case 'Hard': return 'bg-rose-500/5 border-rose-500/30 text-rose-600 dark:bg-rose-500/5 dark:border-rose-500/20';
      case 'Special': return 'bg-purple-500/5 border-purple-500/30 text-purple-600 dark:bg-purple-500/5 dark:border-purple-500/20';
      default: return 'bg-white border-slate-150 dark:bg-slate-900/50 dark:border-slate-800/60';
    }
  };

  const getCellBadgeColor = (type: string) => {
    switch (type) {
      case 'Easy': return 'bg-blue-500 text-white';
      case 'Medium': return 'bg-indigo-500 text-white';
      case 'Hard': return 'bg-rose-500 text-white';
      case 'Special': return 'bg-purple-500 text-white';
      case 'Start': return 'bg-slate-500 text-white';
      case 'End': return 'bg-emerald-500 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  // 3D Dice Dots Renderer
  const renderDiceFaceDots = (num: number) => {
    const dotClass = "h-3 w-3 rounded-full bg-slate-800 dark:bg-slate-100 shadow-inner shrink-0 transition-colors duration-200";
    
    switch (num) {
      case 1:
        return (
          <div className="flex items-center justify-center w-full h-full">
            <div className="h-5 w-5 bg-indigo-600 dark:bg-indigo-400 rounded-full shadow" />
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col justify-between w-full h-full p-3">
            <div className="flex justify-start"><div className={dotClass} /></div>
            <div className="flex justify-end"><div className={dotClass} /></div>
          </div>
        );
      case 3:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2.5">
            <div className="flex justify-start"><div className={dotClass} /></div>
            <div className="flex justify-center"><div className={dotClass} /></div>
            <div className="flex justify-end"><div className={dotClass} /></div>
          </div>
        );
      case 4:
        return (
          <div className="flex flex-col justify-between w-full h-full p-3">
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-col justify-between w-full h-full p-3">
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
            <div className="flex justify-center">
              <div className="h-3 w-3 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
          </div>
        );
      case 6:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2.5">
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} /><div className={dotClass} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const getDiceRotation = (val: number | null): string | undefined => {
    if (isDiceRolling) return undefined;
    switch (val) {
      case 1: return 'rotateY(0deg)';
      case 2: return 'rotateY(180deg)';
      case 3: return 'rotateY(-90deg)';
      case 4: return 'rotateY(90deg)';
      case 5: return 'rotateX(-90deg)';
      case 6: return 'rotateX(90deg)';
      default: return 'rotateX(30deg) rotateY(45deg)';
    }
  };

  // Formatting Event duration
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeTeam = teams.find((t) => t.id === currentTurnTeamId);
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const activeRiddleTeam = teams.find((t) => t.id === activeRiddleTeamId);

  // Maximum duration calculation for riddle circular timer
  const getMaxRiddleSeconds = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 30;
      case 'Medium': return 45;
      case 'Hard': return 60;
      case 'Special': return 75;
      default: return 45;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 transition-colors duration-300 font-sans flex flex-col relative overflow-hidden select-none">
      
      {/* Ambient background decoration */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none blur-3xl z-0" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/5 pointer-events-none blur-3xl rounded-full z-0" />

      {/* FLOATING ADMIN CONTROLS (Appears on Hover, disappears after 3s of idle mouse) */}
      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-2xl px-6 py-3 rounded-full flex items-center gap-6 backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <Tv className="h-5 w-5 text-indigo-500 animate-pulse" />
              <span className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Spectator Screen</span>
            </div>

            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />

            <div className="flex items-center gap-2">
              {/* Full Screen Toggle Button */}
              <button
                onClick={toggleFullscreen}
                id="btn-audience-fullscreen"
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition text-slate-600 dark:text-slate-300 cursor-pointer flex items-center gap-1.5 text-xs font-extrabold"
                title={isFullscreen ? "Exit Fullscreen" : "Go Fullscreen"}
              >
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                {isFullscreen ? "Exit Full" : "Fullscreen"}
              </button>

              {/* Theme Toggle in Audience Control Bar */}
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                id="btn-audience-theme"
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition text-slate-600 dark:text-slate-300 cursor-pointer flex items-center gap-1 text-xs font-extrabold"
              >
                {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
              </button>

              {/* Exit Arena (Logout) Button */}
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('riddle-rush-logout'))}
                id="btn-audience-logout"
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition text-xs font-black flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Exit Arena
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SPECTATOR HEADER TICKER */}
      <header className="relative z-10 border-b border-slate-200/60 dark:border-slate-900/80 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-500/20">
            R
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-slate-100 font-sans uppercase">
              Riddle Rush <span className="text-indigo-600 dark:text-indigo-400">Arena</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Game Broadcast
            </p>
          </div>
        </div>

        {/* Dynamic turn announcer and running global countdown */}
        <div className="flex items-center gap-8">
          {activeTeam && status === 'playing' && (
            <motion.div 
              layoutId="turn-banner"
              className="px-5 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-500/[0.04] border border-indigo-100/50 dark:border-indigo-500/10 flex items-center gap-3"
            >
              <div className="h-2.5 w-2.5 rounded-full animate-ping" style={{ backgroundColor: activeTeam.color }} />
              <div>
                <p className="text-[9px] font-black uppercase text-indigo-500 dark:text-indigo-400 tracking-widest leading-none">Up Now</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{activeTeam.name}</p>
              </div>
            </motion.div>
          )}

          {/* Running Countdown Clock */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest leading-none">Arena Clock</p>
              <p className={`text-xl font-extrabold font-mono tracking-tight ${globalTimerSeconds <= 120 ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-slate-800 dark:text-slate-100'}`}>
                {formatTime(globalTimerSeconds)}
              </p>
            </div>
            <div className="p-2.5 bg-slate-100 dark:bg-slate-900 rounded-2xl">
              <Timer className={`h-6 w-6 ${globalTimerIsRunning ? 'text-indigo-500 animate-spin' : 'text-slate-400'}`} style={{ animationDuration: '3s' }} />
            </div>
          </div>
        </div>
      </header>

      {/* SPECTATOR SPLIT LAYOUT */}
      <main className="flex-1 relative z-10 px-8 py-6 grid gap-6 lg:grid-cols-4 max-w-[1920px] mx-auto w-full overflow-hidden">
        
        {/* LEFT COLUMN: LARGE ANIMATED ARENA BOARD (Col Span 3) */}
        <section className="lg:col-span-3 bg-white/70 dark:bg-slate-900/30 border border-slate-200/80 dark:border-slate-900/60 p-6 rounded-3xl shadow-xl backdrop-blur-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-900/80 pb-3">
            <h2 className="text-sm font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
              <Gamepad className="h-5 w-5 text-indigo-500" /> Serpente Path Arena
            </h2>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Starting Gate (1) → Victory Arch (24)
            </div>
          </div>

          {/* 4x6 Serpentine layout optimized for spectator distance */}
          <div className="grid grid-cols-6 gap-4 select-none flex-1 py-2">
            {getVisualBoardCells().map((cell) => {
              const cellNum = cell.number;
              const cellType = cell.type;
              
              // Teams on this cell
              const teamsOnThisCell = teams.filter((t) => t.currentPosition === cellNum && t.status === 'active');
              const hasActiveTurnTeam = teamsOnThisCell.some((t) => t.id === currentTurnTeamId);

              return (
                <div
                  key={cellNum}
                  className={`relative flex flex-col justify-between h-[125px] p-4 rounded-2xl border transition-all duration-300 overflow-hidden ${getCellColorClass(cellType)} ${
                    hasActiveTurnTeam ? 'ring-4 ring-indigo-500/40 border-indigo-500 dark:ring-indigo-500/20 scale-[1.02] shadow-xl z-10' : 'border-slate-200 dark:border-slate-900'
                  }`}
                  style={{
                    boxShadow: hasActiveTurnTeam ? '0 10px 25px -5px rgba(99, 102, 241, 0.25)' : undefined
                  }}
                >
                  {/* Top Line */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 font-mono">
                      #{String(cellNum).padStart(2, '0')}
                    </span>
                    
                    {cellType !== 'Normal' && (
                      <span className={`rounded px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest ${getCellBadgeColor(cellType)}`}>
                        {cellType}
                      </span>
                    )}
                  </div>

                  {/* Cell title */}
                  <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300 truncate tracking-tight my-1">
                    {cell.name}
                  </div>

                  {/* Flow Direction Indicator */}
                  <div className="absolute right-3 top-10 text-xs font-black text-slate-300 dark:text-slate-800 select-none">
                    {getCellDirectionSymbol(cellNum)}
                  </div>

                  {/* Highly polished floating team token tray */}
                  <div className="flex items-center flex-wrap gap-1.5 mt-auto min-h-[30px] z-10">
                    {teamsOnThisCell.map((team) => {
                      const firstLetter = team.name ? team.name.charAt(0).toUpperCase() : 'T';
                      const isCurrentTurnTeam = team.id === currentTurnTeamId;
                      return (
                        <motion.div
                          layoutId={`spectator-token-${team.id}`}
                          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                          key={team.id}
                          className={`h-7 w-7 rounded-full ring-2 ring-white dark:ring-slate-950 shadow-lg cursor-pointer flex items-center justify-center text-[11px] font-black text-white relative overflow-hidden shrink-0 ${isCurrentTurnTeam ? 'animate-bounce' : 'floating'}`}
                          style={{ 
                            backgroundColor: team.color,
                            boxShadow: isCurrentTurnTeam ? `0 0 15px ${team.color}, inset 0 2px 4px rgba(255,255,255,0.5)` : 'inset 0 1.5px 3px rgba(255,255,255,0.45), inset 0 -1.5px 3px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.15)' 
                          }}
                        >
                          <span className="relative z-10">{firstLetter}</span>
                          <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-3 h-1 bg-white/30 rounded-full blur-[0.2px]"></div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Ambient Watermark Type Icon */}
                  {cellType === 'Special' && (
                    <Zap className="absolute right-1 bottom-1 h-12 w-12 text-purple-500/10 dark:text-purple-500/[0.04] -rotate-12 pointer-events-none" />
                  )}
                  {cellType === 'Hard' && (
                    <AlertTriangle className="absolute right-1 bottom-1 h-12 w-12 text-rose-500/10 dark:text-rose-500/[0.04] -rotate-12 pointer-events-none" />
                  )}
                  {cellType === 'Easy' && (
                    <HelpCircle className="absolute right-1 bottom-1 h-12 w-12 text-blue-500/10 dark:text-blue-500/[0.04] -rotate-12 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT COLUMN: REAL-TIME STANDINGS & GAME STATS (Col Span 1) */}
        <aside className="space-y-6 flex flex-col h-full">
          
          {/* SPECTATOR LEADERBOARD CARD */}
          <div className="flex-1 bg-white/70 dark:bg-slate-900/30 border border-slate-200/80 dark:border-slate-900/60 p-6 rounded-3xl shadow-xl backdrop-blur-sm flex flex-col">
            <h2 className="text-sm font-black uppercase text-slate-400 tracking-widest mb-4 border-b border-slate-100 dark:border-slate-900/80 pb-3 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-indigo-500" /> Competitor Standings
            </h2>

            {/* List of Teams */}
            <div className="space-y-3 flex-1 overflow-y-auto">
              {sortedTeams.map((team, index) => {
                const isWinner = index === 0;
                const isSecond = index === 1;
                const isThird = index === 2;
                
                return (
                  <div
                    key={team.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 ${
                      team.id === currentTurnTeamId 
                        ? 'bg-indigo-500/10 border-indigo-500/30 dark:bg-indigo-500/[0.04]' 
                        : 'bg-white/40 dark:bg-slate-950/20 border-slate-200 dark:border-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Medals & Rankings */}
                      <div className="flex items-center justify-center h-7 w-7 rounded-full text-xs font-black shrink-0">
                        {isWinner ? (
                          <span className="text-lg" title="Gold Medal">🥇</span>
                        ) : isSecond ? (
                          <span className="text-lg" title="Silver Medal">🥈</span>
                        ) : isThird ? (
                          <span className="text-lg" title="Bronze Medal">🥉</span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600 font-mono">#{index + 1}</span>
                        )}
                      </div>

                      {/* Team Tag Color Indicator & Info */}
                      <div className="flex items-center gap-2">
                        <div className="h-3.5 w-3.5 rounded-full ring-2 ring-white dark:ring-slate-950 shadow-sm shrink-0" style={{ backgroundColor: team.color }} />
                        <div>
                          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100 line-clamp-1">{team.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Position #{String(team.currentPosition).padStart(2, '0')}</p>
                        </div>
                      </div>
                    </div>

                    {/* Team points scoreboard */}
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-800 dark:text-slate-100 font-mono">{team.score}</p>
                      <p className="text-[8px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">PTS</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE STATUS & PROGRESS SUMMARY CARDS */}
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white p-6 rounded-3xl shadow-xl flex flex-col justify-between relative overflow-hidden">
            {/* Gloss overlay decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-200 leading-none mb-1">Arena Stats</h3>
              <h4 className="text-lg font-black tracking-tight uppercase">Game Progress</h4>
            </div>

            <div className="grid grid-cols-2 gap-4 my-4">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest">Active Crews</p>
                <p className="text-xl font-black font-mono">{teams.length}</p>
              </div>
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest">Lead Position</p>
                <p className="text-xl font-black font-mono">#{String(Math.max(...teams.map(t => t.currentPosition))).padStart(2, '0')}</p>
              </div>
            </div>

            <div className="text-[10px] font-black uppercase text-indigo-200/80 tracking-widest leading-relaxed border-t border-white/10 pt-3">
              👑 {sortedTeams[0]?.name || "None"} leads with {sortedTeams[0]?.score || 0} pts
            </div>
          </div>

        </aside>
      </main>

      {/* GIANT REAL-TIME DICE ROLLING OVERLAY */}
      <AnimatePresence>
        {isDiceRolling && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-6"
          >
            <div className="max-w-md space-y-6">
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 20 }}
                className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden text-center"
              >
                <Sparkles className="absolute right-4 top-4 h-6 w-6 text-indigo-500 animate-spin" style={{ animationDuration: '4s' }} />
                
                <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">Live Roll Triggered</h3>
                <h2 className="text-xl font-black text-slate-900 dark:text-slate-50 leading-tight uppercase font-sans">
                  {activeTeam?.name || "Team"}
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-8">Physically spinning coordinates...</p>

                {/* 3D Dice Scene */}
                <div className="flex items-center justify-center py-6 h-40">
                  <div className="scene">
                    <div className="cube rolling">
                      <div className="cube-face face-1 light-face dark-face">{renderDiceFaceDots(1)}</div>
                      <div className="cube-face face-2 light-face dark-face">{renderDiceFaceDots(2)}</div>
                      <div className="cube-face face-3 light-face dark-face">{renderDiceFaceDots(3)}</div>
                      <div className="cube-face face-4 light-face dark-face">{renderDiceFaceDots(4)}</div>
                      <div className="cube-face face-5 light-face dark-face">{renderDiceFaceDots(5)}</div>
                      <div className="cube-face face-6 light-face dark-face">{renderDiceFaceDots(6)}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLASH ANNOUNCER WHEN DICE COMPLETE ROLLING */}
      <AnimatePresence>
        {!isDiceRolling && lastRolledValue !== null && activeTeam && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -30 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 bg-indigo-600 dark:bg-indigo-500 text-white shadow-2xl px-8 py-4 rounded-2xl flex items-center gap-5 border border-white/10"
          >
            <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center text-lg font-black font-mono">
              🎲
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-indigo-200 leading-none mb-1">Physical Roll Completed</p>
              <p className="text-sm font-extrabold text-white">
                <span className="underline decoration-indigo-200 underline-offset-2">{activeTeam.name}</span> rolled a <span className="text-yellow-300 font-black text-base">{lastRolledValue}</span>!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GIANT REAL-TIME RIDDLE OVERLAY */}
      <AnimatePresence>
        {activeRiddle && activeRiddleTeam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/25 dark:bg-slate-950/45 backdrop-blur-[1.5px] flex flex-col items-center justify-center text-center p-8 pointer-events-none"
          >
            {/* Concentric ambient background rings */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_0,transparent_60%)] pointer-events-none" />

            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-4xl w-full bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800/80 p-10 rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col items-center pointer-events-auto"
            >
              {/* Point value tag */}
              <div className="absolute top-6 right-6 bg-indigo-600 text-white font-extrabold px-4 py-1.5 rounded-full text-xs font-mono tracking-widest shadow-lg">
                +{activeRiddle.points} POINTS
              </div>

              {/* Riddle Indicator */}
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: activeRiddleTeam.color }} />
                <span className="text-xs font-black uppercase tracking-widest text-indigo-500 dark:text-indigo-400">Riddle Challenge Arena</span>
              </div>

              <h2 className="text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight font-sans text-center mb-1 max-w-2xl uppercase">
                {activeRiddleTeam.name}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-10">Landed on difficulty: <span className="font-black text-indigo-500 dark:text-indigo-400">{activeRiddle.difficulty}</span></p>

              {/* Giant Riddle Question */}
              <div className="p-8 bg-slate-50 dark:bg-slate-950/50 rounded-3xl border border-slate-100 dark:border-slate-900/60 w-full mb-10">
                <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-200 leading-relaxed text-center font-sans tracking-tight">
                  "{activeRiddle.question}"
                </p>
              </div>

              {/* Polish Circular Countdown Timer */}
              <div className="relative flex items-center justify-center h-44 w-44">
                <svg className="absolute w-44 h-44" viewBox="0 0 176 176">
                  <circle
                    cx="88"
                    cy="88"
                    r="72"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100 dark:text-slate-800"
                    transform="rotate(-90 88 88)"
                  />
                  <motion.circle
                    cx="88"
                    cy="88"
                    r="72"
                    stroke="currentColor"
                    strokeWidth="10"
                    fill="transparent"
                    className={activeRiddleSecondsLeft <= 10 ? 'text-rose-500' : 'text-indigo-500'}
                    strokeDasharray={2 * Math.PI * 72}
                    animate={{
                      strokeDashoffset: (1 - activeRiddleSecondsLeft / getMaxRiddleSeconds(activeRiddle.difficulty)) * (2 * Math.PI * 72)
                    }}
                    transition={{ duration: 1, ease: 'linear' }}
                    transform="rotate(-90 88 88)"
                  />
                </svg>

                {/* Counter text */}
                <div className="text-center z-10">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none mb-1">Time Left</p>
                  <p className={`text-4xl font-extrabold font-mono tracking-tight ${activeRiddleSecondsLeft <= 10 ? 'text-rose-500 animate-bounce' : 'text-slate-850 dark:text-slate-100'}`}>
                    {activeRiddleSecondsLeft}
                  </p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Seconds</p>
                </div>
              </div>

              {/* Translucent warning when time is running low */}
              {activeRiddleSecondsLeft <= 10 && activeRiddleSecondsLeft > 0 && (
                <div className="mt-6 flex items-center gap-1.5 text-rose-500 text-xs font-black animate-pulse uppercase tracking-widest">
                  <AlertTriangle className="h-4 w-4" /> Final Countdown activated!
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CHAMPIONS WINNER CELEBRATION OVERLAY */}
      <AnimatePresence>
        {status === 'ended' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/98 flex flex-col items-center justify-center p-8 select-none"
          >
            {/* Glowing background halos */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />

            <motion.div
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="max-w-4xl w-full text-center flex flex-col items-center relative z-10"
            >
              {/* Confetti / Trophy header */}
              <div className="text-5xl mb-6 flex items-center gap-3 animate-bounce">
                ✨ 🏆 ✨
              </div>

              <h1 className="text-xs font-black tracking-widest text-yellow-500 uppercase mb-2">Tournament Complete</h1>
              <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight uppercase max-w-2xl leading-none">
                Victory Celebration!
              </h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-3 mb-16">The Riddle Rush Tournament has officially concluded.</p>

              {/* 3D-STYLE CHAMPIONS PODIUM */}
              <div className="flex items-end justify-center gap-4 w-full max-w-xl h-64 mt-6">
                
                {/* 2nd Place (Left) */}
                {sortedTeams[1] && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, type: 'spring' }}
                    className="flex-1 flex flex-col items-center"
                  >
                    <div className="text-center mb-2">
                      <p className="text-xs font-black text-slate-300 line-clamp-1">{sortedTeams[1].name}</p>
                      <p className="text-[10px] font-extrabold font-mono text-slate-400">{sortedTeams[1].score} pts</p>
                    </div>
                    <div 
                      className="w-full bg-slate-800 border-t border-slate-700 h-28 rounded-t-2xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden"
                      style={{ borderTopColor: sortedTeams[1].color }}
                    >
                      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: sortedTeams[1].color }} />
                      <span className="text-3xl font-black text-slate-400 font-mono">2</span>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest leading-none mt-1">Runner Up</p>
                    </div>
                  </motion.div>
                )}

                {/* 1st Place (Center - Champion) */}
                {sortedTeams[0] && (
                  <motion.div
                    initial={{ opacity: 0, y: 70 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="flex-1 flex flex-col items-center scale-105 z-10"
                  >
                    {/* Champion Crown */}
                    <div className="text-2xl mb-1 animate-pulse">👑</div>
                    <div className="text-center mb-2">
                      <p className="text-sm font-black text-yellow-400 line-clamp-1">{sortedTeams[0].name}</p>
                      <p className="text-[11px] font-black font-mono text-white">{sortedTeams[0].score} pts</p>
                    </div>
                    <div 
                      className="w-full bg-slate-900 border-2 border-yellow-500 h-40 rounded-t-3xl shadow-2xl shadow-indigo-500/10 flex flex-col items-center justify-center relative overflow-hidden"
                      style={{ borderTopColor: sortedTeams[0].color }}
                    >
                      {/* Champion Gold ribbon glow */}
                      <div className="absolute -inset-1 bg-gradient-to-tr from-yellow-500/10 via-transparent to-transparent opacity-50 animate-pulse pointer-events-none" />
                      <span className="text-5xl font-black text-yellow-500 font-mono drop-shadow-[0_0_10px_rgba(234,179,8,0.3)]">1</span>
                      <p className="text-[10px] font-black uppercase text-yellow-500 tracking-widest leading-none mt-1">CHAMPION</p>
                    </div>
                  </motion.div>
                )}

                {/* 3rd Place (Right) */}
                {sortedTeams[2] && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, type: 'spring' }}
                    className="flex-1 flex flex-col items-center"
                  >
                    <div className="text-center mb-2">
                      <p className="text-xs font-black text-amber-700/80 line-clamp-1">{sortedTeams[2].name}</p>
                      <p className="text-[10px] font-extrabold font-mono text-amber-700/60">{sortedTeams[2].score} pts</p>
                    </div>
                    <div 
                      className="w-full bg-slate-800 border-t border-slate-700 h-20 rounded-t-2xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden"
                      style={{ borderTopColor: sortedTeams[2].color }}
                    >
                      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: sortedTeams[2].color }} />
                      <span className="text-2xl font-black text-amber-600/80 font-mono">3</span>
                      <p className="text-[8px] font-black uppercase text-amber-700/60 tracking-widest leading-none mt-1">3rd Place</p>
                    </div>
                  </motion.div>
                )}

              </div>

              {/* Control buttons in Victory screen */}
              <div className="mt-16 flex gap-4">
                <button
                  onClick={() => setAppMode('judge')}
                  id="btn-audience-victory-judge"
                  className="px-6 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-full hover:bg-slate-800 transition text-xs font-black uppercase tracking-widest cursor-pointer"
                >
                  Return to Judge Controls
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AudienceView;
