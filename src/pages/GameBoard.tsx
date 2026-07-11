import React, { useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { BOARD_CELLS } from '../constants';
import { motion } from 'motion/react';
import { 
  Dices, 
  Sparkles, 
  AlertTriangle, 
  Gamepad2, 
  HelpCircle, 
  Trophy, 
  Zap, 
  HelpCircle as QuestionIcon,
  Play,
  RotateCcw,
  Volume2
} from 'lucide-react';

// Web Audio API Synth to play dice rolling sounds!
const playRollSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    // Play a sequence of fast high-pitched click sounds to simulate rolling
    const duration = 1.0;
    const clicksCount = 10;
    for (let i = 0; i < clicksCount; i++) {
      const time = ctx.currentTime + (i * duration) / clicksCount;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150 + Math.random() * 200, time);
      
      gain.gain.setValueAtTime(0.15, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
      
      osc.start(time);
      osc.stop(time + 0.06);
    }

    // Play a happy success beep at the end of the roll
    const endOsc = ctx.createOscillator();
    const endGain = ctx.createGain();
    endOsc.connect(endGain);
    endGain.connect(ctx.destination);
    
    endOsc.type = 'sine';
    endOsc.frequency.setValueAtTime(440, ctx.currentTime + duration);
    endOsc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + duration + 0.2);
    
    endGain.gain.setValueAtTime(0, ctx.currentTime + duration);
    endGain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + duration + 0.05);
    endGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration + 0.25);
    
    endOsc.start(ctx.currentTime + duration);
    endOsc.stop(ctx.currentTime + duration + 0.3);
  } catch (err) {
    console.warn("Audio Context couldn't start", err);
  }
};

export const GameBoard: React.FC = () => {
  const { 
    status, 
    teams, 
    currentTurnTeamId, 
    isDiceRolling, 
    lastRolledValue, 
    rollDice, 
    setGameStatus,
    manuallyMoveTeam
  } = useGameStore();

  const [soundEnabled, setSoundEnabled] = useState(true);

  // Active Team info
  const activeTeam = teams.find((t) => t.id === currentTurnTeamId);

  // Custom Dice Roll triggers
  const handleRollClick = () => {
    if (status !== 'playing' || isDiceRolling) return;
    if (soundEnabled) {
      playRollSound();
    }
    rollDice();
  };

  // Serpentine board calculation: rows 0,1,2,3 for 4x6 board
  // Returns grid column index (0-5) and row index (0-3)
  const getCellGridPosition = (cellNum: number) => {
    const zeroIndexed = cellNum - 1;
    const row = Math.floor(zeroIndexed / 6);
    const colInRow = zeroIndexed % 6;
    
    // In odd rows (1, 3), reverse the direction to make a snake serpentine board layout
    const col = row % 2 === 1 ? 5 - colInRow : colInRow;
    return { col, row };
  };

  // Construct serpentine layout representation for visual grid mapping
  const getVisualBoardCells = () => {
    const rows: (typeof BOARD_CELLS)[] = [[], [], [], []];
    BOARD_CELLS.forEach((cell) => {
      const zeroIndexed = cell.number - 1;
      const rowIndex = Math.floor(zeroIndexed / 6);
      rows[rowIndex].push(cell);
    });
    // Reverse odd rows (index 1 and 3)
    rows[1].reverse();
    rows[3].reverse();
    return rows.flat();
  };

  // Small direction helper to show direction of flow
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

  // Render physical tactile pips/dots for each dice face
  const renderDiceFaceDots = (num: number) => {
    const dotClass = "h-2.5 w-2.5 rounded-full bg-slate-800 dark:bg-slate-100 shadow-inner shrink-0 transition-colors duration-200";
    
    switch (num) {
      case 1:
        return (
          <div className="flex items-center justify-center w-full h-full">
            <div className={`${dotClass} h-4.5 w-4.5 bg-indigo-600 dark:bg-indigo-400`} />
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2.5">
            <div className="flex justify-start">
              <div className={dotClass} />
            </div>
            <div className="flex justify-end">
              <div className={dotClass} />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2">
            <div className="flex justify-start">
              <div className={dotClass} />
            </div>
            <div className="flex justify-center">
              <div className={dotClass} />
            </div>
            <div className="flex justify-end">
              <div className={dotClass} />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2.5">
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2.5">
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
            <div className="flex justify-center">
              <div className={`${dotClass} bg-indigo-600 dark:bg-indigo-400`} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
          </div>
        );
      case 6:
        return (
          <div className="flex flex-col justify-between w-full h-full p-2">
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
            <div className="flex justify-between">
              <div className={dotClass} />
              <div className={dotClass} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  // Returns CSS angles to show the correct face on our 3D Dice!
  const getDiceRotation = (val: number | null): string | undefined => {
    if (isDiceRolling) {
      return undefined;
    }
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

  const getCellColorClass = (type: string) => {
    switch (type) {
      case 'Start': return 'bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-900/60 dark:border-slate-800';
      case 'End': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:bg-emerald-500/5 dark:border-emerald-500/10';
      case 'Easy': return 'bg-blue-500/5 border-blue-500/20 text-blue-600 dark:bg-blue-500/5 dark:border-blue-500/10';
      case 'Medium': return 'bg-indigo-500/5 border-indigo-500/20 text-indigo-600 dark:bg-indigo-500/5 dark:border-indigo-500/10';
      case 'Hard': return 'bg-rose-500/5 border-rose-500/20 text-rose-600 dark:bg-rose-500/5 dark:border-rose-500/10';
      case 'Special': return 'bg-purple-500/5 border-purple-500/20 text-purple-600 dark:bg-purple-500/5 dark:border-purple-500/10';
      default: return 'bg-white border-slate-150 dark:bg-slate-900 dark:border-slate-800';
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
      {/* Upper Status Welcome Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Contest Arena</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Digital Game Board
          </h1>
        </div>

        {/* Global Turn Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-4 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              soundEnabled 
                ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-400' 
                : 'bg-white border-slate-200 text-slate-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            <Volume2 className="h-4 w-4" /> Sound: {soundEnabled ? 'ON' : 'OFF'}
          </button>
          
          {status !== 'playing' && (
            <button
              onClick={() => setGameStatus('playing')}
              className="px-4 py-2 bg-indigo-600 rounded-lg text-xs font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-150 transition cursor-pointer"
            >
              Start Game
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Bento Game Board Path (Col Span 2) */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
            <div>
              <h2 className="text-md font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-indigo-500" /> Interactive Arena Board
              </h2>
              <p className="text-xs text-slate-400">Serpentine snake pattern from Starting Gate (1) to Victory Arch (24).</p>
            </div>
            
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Synced
            </div>
          </div>

          {/* Serpente Board Grid */}
          <div className="relative grid grid-cols-6 gap-3 select-none">
            {getVisualBoardCells().map((cell) => {
              const cellNum = cell.number;
              const cellType = cell.type;
              
              // Find teams currently on this cell
              const teamsOnThisCell = teams.filter((t) => t.currentPosition === cellNum && t.status === 'active');
              
              // Is the current turn team on this cell?
              const hasActiveTurnTeam = teamsOnThisCell.some((t) => t.id === currentTurnTeamId);

              return (
                <div
                  key={cellNum}
                  className={`relative flex flex-col justify-between h-24 p-3 rounded-2xl border transition-all duration-300 overflow-hidden ${getCellColorClass(cellType)} ${
                    hasActiveTurnTeam 
                      ? 'cell-glow border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg shadow-indigo-500/10' 
                      : 'border-slate-150 dark:border-slate-800 hover:scale-104 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer'
                  }`}
                >
                  {/* Top line of cell */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 font-mono">
                        #{String(cellNum).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-extrabold text-slate-300 dark:text-slate-700 leading-none">
                        {getCellDirectionSymbol(cellNum)}
                      </span>
                    </div>
                    
                    {cellType !== 'Normal' && (
                      <span className={`rounded px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide ${getCellBadgeColor(cellType)}`}>
                        {cellType}
                      </span>
                    )}
                  </div>

                  {/* Cell title */}
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate mb-1">
                    {cell.name}
                  </div>

                  {/* Token Tray (absolute or flexible bottom spacing) */}
                  <div className="flex items-center flex-wrap gap-1 mt-auto h-6">
                    {teamsOnThisCell.map((team) => {
                      const firstLetter = team.name ? team.name.charAt(0).toUpperCase() : 'T';
                      return (
                        <motion.div
                          layoutId={`token-${team.id}`}
                          transition={{ type: 'spring', stiffness: 220, damping: 25 }}
                          key={team.id}
                          className="h-5 w-5 rounded-full ring-2 ring-white dark:ring-slate-900 shadow-md cursor-pointer flex items-center justify-center text-[9px] font-black text-white select-none relative overflow-hidden shrink-0 floating"
                          style={{ 
                            backgroundColor: team.color,
                            boxShadow: 'inset 0 1.5px 3px rgba(255,255,255,0.45), inset 0 -1.5px 3px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.15)' 
                          }}
                          title={`${team.name} is on cell ${cellNum}`}
                        >
                          <span className="relative z-10">{firstLetter}</span>
                          <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-2.5 h-1 bg-white/25 rounded-full blur-[0.2px]"></div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Watermark type icon */}
                  {cellType === 'Special' && (
                    <Zap className="absolute right-1 bottom-1 h-10 w-10 text-purple-500/10 dark:text-purple-500/5 -rotate-12 pointer-events-none" />
                  )}
                  {cellType === 'Hard' && (
                    <AlertTriangle className="absolute right-1 bottom-1 h-10 w-10 text-rose-500/10 dark:text-rose-500/5 -rotate-12 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Virtual 3D Dice and Quick Controls */}
        <div className="space-y-6">
          
          {/* Virtual 3D Dice Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 text-center">
            <h2 className="text-md font-extrabold text-slate-900 dark:text-white mb-1 flex items-center justify-center gap-2">
              <Dices className="h-5 w-5 text-indigo-500" /> Virtual Dice Engine
            </h2>
            <p className="text-xs text-slate-400 mb-6">Physically calculated 3D coordinate random roller.</p>

            {/* 3D Scene Wrapper */}
            <div className="flex items-center justify-center py-10">
              <div className="scene">
                <div 
                  className={`cube ${isDiceRolling ? 'rolling' : ''}`}
                  style={{ transform: getDiceRotation(lastRolledValue) }}
                >
                  <div className="cube-face face-1">{renderDiceFaceDots(1)}</div>
                  <div className="cube-face face-2">{renderDiceFaceDots(2)}</div>
                  <div className="cube-face face-3">{renderDiceFaceDots(3)}</div>
                  <div className="cube-face face-4">{renderDiceFaceDots(4)}</div>
                  <div className="cube-face face-5">{renderDiceFaceDots(5)}</div>
                  <div className="cube-face face-6">{renderDiceFaceDots(6)}</div>
                </div>
              </div>
            </div>

            {/* Last rolled value description */}
            <div className="mt-4 h-6">
              {lastRolledValue !== null && !isDiceRolling && (
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  You rolled a <span className="text-indigo-600 dark:text-indigo-400 font-extrabold text-base">{lastRolledValue}</span>!
                </span>
              )}
              {isDiceRolling && (
                <span className="text-xs font-semibold text-slate-400 animate-pulse uppercase tracking-wider">
                  Computing physical spin...
                </span>
              )}
            </div>

            {/* Roll Dice button trigger */}
            <div className="mt-6">
              <button
                disabled={status !== 'playing' || isDiceRolling || !activeTeam}
                onClick={handleRollClick}
                id="btn-roll-dice"
                className={`w-full py-4 rounded-xl text-sm font-black text-white shadow-xl transition-all duration-300 active:scale-98 cursor-pointer ${
                  status === 'playing' && !isDiceRolling && activeTeam
                    ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] hover:bg-right hover:shadow-indigo-500/25 animate-pulse-subtle'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                {isDiceRolling ? '🎲 Spinning Cube...' : `Roll for ${activeTeam ? activeTeam.name : 'Contestant'}`}
              </button>
              
              {status !== 'playing' && (
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider mt-2.5 flex items-center justify-center gap-1 bg-amber-500/10 p-2 rounded-lg border border-amber-500/15">
                  <AlertTriangle className="h-3 w-3" /> Activation required to roll.
                </p>
              )}
            </div>
          </div>

          {/* Quick Cheat / Override controls for Judges */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Judge Standing overrides
            </h3>
            <p className="text-xs text-slate-500 mb-4">Manually shift positions without dice calculations.</p>
            
            {activeTeam ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 dark:bg-slate-800/50 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Active Team:</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white" style={{ color: activeTeam.color }}>
                    {activeTeam.name} (Cell {activeTeam.currentPosition})
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 5].map((spaces) => (
                    <button
                      key={spaces}
                      onClick={() => manuallyMoveTeam(activeTeam.id, spaces)}
                      className="text-xs font-bold border border-slate-200 rounded-lg py-1.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      +{spaces}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No team turn currently active.</p>
            )}
          </div>

        </div>
      </div>
    </motion.div>
  );
};
export default GameBoard;
