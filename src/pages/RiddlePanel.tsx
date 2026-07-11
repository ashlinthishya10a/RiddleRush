import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileQuestion, 
  Clock, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  CornerDownRight, 
  AlertTriangle,
  Play,
  Award,
  Sparkles,
  UserCheck,
  ListOrdered,
  History,
  AlertCircle,
  RotateCcw,
  Cpu
} from 'lucide-react';
import { BOARD_CELLS, SAMPLE_RIDDLES } from '../constants';

// Beep synth to alert when time is critical (<= 10 seconds)
const playBeepSound = (seconds: number) => {
  if (seconds > 10 || seconds <= 0) return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const isCritical = seconds <= 4;
    osc.frequency.setValueAtTime(isCritical ? 1000 : 750, ctx.currentTime);
    osc.type = 'triangle';
    
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Fail silently if browser audio block policies are active
  }
};

export const RiddlePanel: React.FC = () => {
  const {
    activeRiddle,
    activeRiddleTeamId,
    activeRiddleSecondsLeft,
    isAnswerRevealed,
    isForcedRiddleActive,
    teams,
    decrementTimer,
    revealAnswer,
    submitRiddleResult,
    closeRiddle,
    closeForcedRiddleModal,
    submittedAnswer,
    submittedAnswerStatus,
    proceedTurn,
    logs,
    addLog,
    riddles,
    exhaustedDifficulty,
    resetRiddlesUsage,
    generateAIRiddle,
    triggerRiddle,
    setJudgeMessage
  } = useGameStore();

  const [confirmDecision, setConfirmDecision] = useState<'correct' | 'wrong' | 'skip' | null>(null);
  const [judgeNotes, setJudgeNotes] = useState('');

  const activeTeam = teams.find((t) => t.id === activeRiddleTeamId);

  // Reset judge notes when riddle is closed
  useEffect(() => {
    if (!activeRiddle) {
      setJudgeNotes('');
    }
  }, [activeRiddle]);

  // Set up the countdown clock when a riddle challenge is active
  useEffect(() => {
    if (!activeRiddle || activeRiddleSecondsLeft <= 0) return;

    const timer = setInterval(() => {
      decrementTimer();
    }, 1000);

    return () => clearInterval(timer);
  }, [activeRiddle, activeRiddleSecondsLeft, decrementTimer]);

  // Trigger audio warning beep when seconds decrease under 10s
  useEffect(() => {
    if (activeRiddle && activeRiddleSecondsLeft > 0 && activeRiddleSecondsLeft <= 10) {
      playBeepSound(activeRiddleSecondsLeft);
    }
  }, [activeRiddleSecondsLeft, activeRiddle]);

  const getMaxSeconds = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 30;
      case 'Medium': return 45;
      case 'Hard': return 60;
      case 'Special': return 75;
      default: return 45;
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      case 'Medium': return 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      case 'Hard': return 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      case 'Special': return 'text-purple-700 bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20';
      default: return 'text-slate-700 bg-slate-50 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20';
    }
  };

  const maxSeconds = activeRiddle ? getMaxSeconds(activeRiddle.difficulty) : 45;
  const timerPercentage = activeRiddle ? Math.max(0, Math.min(100, (activeRiddleSecondsLeft / maxSeconds) * 100)) : 100;

  // Visual status color for progress meters
  const getTimerColorClass = () => {
    if (timerPercentage > 50) return 'bg-emerald-500 shadow-emerald-500/20';
    if (timerPercentage > 20) return 'bg-amber-500 shadow-amber-500/20';
    return 'bg-rose-500 shadow-rose-500/20 animate-pulse';
  };

  const getTimerTextClass = () => {
    if (activeRiddleSecondsLeft > 10) return 'text-emerald-600 dark:text-emerald-400';
    if (activeRiddleSecondsLeft > 0) return 'text-rose-600 dark:text-rose-400 font-extrabold animate-pulse';
    return 'text-slate-400 dark:text-slate-500 line-through';
  };

  const getResultBadgeClass = (result: string) => {
    switch (result) {
      case 'Correct':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'Wrong':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20';
    }
  };

  // Extract riddle attempt logs for history
  const riddleAttempts = logs
    .filter((log) => ['correct', 'wrong', 'skip'].includes(log.type))
    .slice(0, 5)
    .map((log) => {
      let difficulty = 'Medium';
      if (log.message.includes('10')) difficulty = 'Easy';
      else if (log.message.includes('20')) difficulty = 'Medium';
      else if (log.message.includes('30')) difficulty = 'Hard';
      else if (log.message.includes('40')) difficulty = 'Special';
      
      return {
        team: log.teamName || 'Host System',
        difficulty,
        result: log.type === 'correct' ? 'Correct' : log.type === 'wrong' ? 'Wrong' : 'Skipped',
        message: log.message,
        timestamp: log.timestamp
      };
    });

  const getQueueColorDot = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'bg-emerald-500';
      case 'Medium': return 'bg-indigo-500';
      case 'Hard': return 'bg-rose-500';
      case 'Special': return 'bg-purple-500';
      default: return 'bg-slate-500';
    }
  };

  // Motion animation parameters for staggered entry of elements
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 14 } }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* 1. Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">
            Riddle Control Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor and manage live riddle challenges during the event.
          </p>
        </div>
      </motion.div>

      {/* Grid Layout: Main Control (Left) & Pool Metrics/History (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Active Duel Console */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {activeRiddle && activeTeam ? (
              <motion.div
                key="riddle-active"
                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -20 }}
                transition={{ type: 'spring', stiffness: 100, damping: 16 }}
                className="space-y-6"
              >
                {/* 2. Current Challenge Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden space-y-4">
                  {/* Outer decorative gradient border based on team color */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 transition-all duration-300" style={{ backgroundColor: activeTeam.color }} />
                  
                  {/* Dynamic Live Timer progress bar at the very top of the card */}
                  <div className="absolute top-1.5 left-0 right-0 h-1 bg-slate-100 dark:bg-slate-950">
                    <motion.div 
                      className={`h-full transition-all duration-300 ${getTimerColorClass()}`}
                      style={{ width: `${timerPercentage}%` }}
                      initial={{ width: '100%' }}
                      animate={{ width: `${timerPercentage}%` }}
                    />
                  </div>

                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pt-1">
                    Live Duel Stats
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Active Team</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeTeam.color }} />
                        <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{activeTeam.name}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Difficulty & Points</p>
                      <div className="mt-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${getDifficultyColor(activeRiddle.difficulty)}`}>
                          {activeRiddle.difficulty} &middot; {activeRiddle.points} PTS
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Board Position</p>
                      <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300 mt-1">
                        Cell {activeTeam.currentPosition} &middot; {BOARD_CELLS[activeTeam.currentPosition - 1]?.name || 'Mystery Cell'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Current Score</p>
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100 mt-1">
                        {activeTeam.score} PTS
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Challenge Status</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          submittedAnswerStatus && submittedAnswerStatus !== 'pending'
                            ? 'bg-emerald-500' 
                            : submittedAnswer || submittedAnswerStatus === 'pending'
                            ? 'bg-amber-500 animate-pulse' 
                            : activeRiddleSecondsLeft === 0 
                            ? 'bg-rose-500' 
                            : 'bg-indigo-500 animate-pulse'
                        }`} />
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          {submittedAnswerStatus && submittedAnswerStatus !== 'pending'
                            ? `Completed (${submittedAnswerStatus})` 
                            : submittedAnswer || submittedAnswerStatus === 'pending'
                            ? 'Reviewing Response' 
                            : activeRiddleSecondsLeft === 0 
                            ? 'Timer Expired' 
                            : 'Awaiting Answer'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Countdown Timer</p>
                      <div className={`text-xs font-black flex items-center gap-1.5 mt-1 ${getTimerTextClass()}`}>
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{activeRiddleSecondsLeft}s Left</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Riddle Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                      <FileQuestion className="h-4 w-4 text-indigo-500" /> Active Riddle Question
                    </span>
                  </div>

                  <div className="py-2">
                    <p className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 leading-relaxed italic">
                      "{activeRiddle.question}"
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-100 dark:border-slate-900 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-slate-500">
                        Expected Solution (Masked)
                      </span>
                      {!isAnswerRevealed && (
                        <button
                          onClick={revealAnswer}
                          id="btn-reveal-answer"
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-[10px] font-bold text-white rounded-lg shadow transition cursor-pointer active:scale-95 flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" /> Reveal Answer
                        </button>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      {isAnswerRevealed ? (
                        <motion.div
                          key="revealed"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-start gap-2.5 p-1 text-indigo-600 dark:text-indigo-400 font-extrabold text-sm"
                        >
                          <CornerDownRight className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{activeRiddle.answer}</span>
                        </motion.div>
                      ) : (
                        <motion.p
                          key="blurred"
                          className="text-xs font-bold text-slate-400 dark:text-slate-500 italic blur-sm select-none"
                        >
                          This answer is hidden. Click Reveal to display the correct solution.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* 4. Team Response Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4 text-emerald-500" /> Live Team Response
                    </span>
                    {submittedAnswer ? (
                      <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Response Lodged
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        Awaiting input
                      </span>
                    )}
                  </div>

                  {submittedAnswer ? (
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-900">
                      <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Submitted Response:</p>
                      <p className="text-lg font-black text-slate-800 dark:text-slate-100 mt-1 leading-relaxed">
                        "{submittedAnswer}"
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20">
                      <Clock className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 animate-pulse mb-2" />
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                        Waiting for team response...
                      </p>
                    </div>
                  )}
                </div>

                {/* 5. Judge Decision Panel */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-indigo-500" /> Judge Decision Panel
                    </span>
                  </div>

                  {submittedAnswerStatus && submittedAnswerStatus !== 'pending' ? (
                    <div className="space-y-4">
                      <div className={`p-4 rounded-xl text-center border font-extrabold text-sm ${
                        submittedAnswerStatus === 'correct'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : submittedAnswerStatus === 'wrong'
                          ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                          : 'bg-slate-500/10 border-slate-500/20 text-slate-600 dark:text-slate-400'
                      }`}>
                        Decision Registered: {submittedAnswerStatus === 'correct' ? 'CORRECT (+Points Awarded)' : submittedAnswerStatus === 'wrong' ? 'INCORRECT (Penalty Applied)' : 'SKIPPED'}.
                      </div>
                      {judgeNotes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center">
                          Judge Notes recorded: "{judgeNotes}"
                        </p>
                      )}
                      <button
                        onClick={() => {
                          proceedTurn();
                          setJudgeNotes('');
                        }}
                        id="btn-proceed-turn"
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-sm font-black text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 active:scale-95 animate-pulse-subtle"
                      >
                        <Play className="h-3.5 w-3.5 fill-white stroke-none" /> Close Challenge & Proceed to Next Turn
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Optional Judge Notes */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                            Optional Judge Notes / Incident Log
                          </label>
                          <span className="text-[9px] text-indigo-500 font-bold animate-pulse flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Broadcasting to Team Live
                          </span>
                        </div>
                        <textarea
                          value={judgeNotes}
                          onChange={(e) => {
                            setJudgeNotes(e.target.value);
                            setJudgeMessage(e.target.value);
                          }}
                          placeholder="Type observations (e.g. 'Completed with 5 seconds remaining', 'Partial spelling correct')..."
                          className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 resize-none h-16"
                        />
                      </div>

                      <AnimatePresence mode="wait">
                        {confirmDecision ? (
                          <motion.div
                            key="confirm"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-3"
                          >
                            <p className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4" />
                              <span>Confirm Decision: Mark as <strong className="uppercase font-black text-amber-600 dark:text-amber-400">{confirmDecision}</strong>?</span>
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              This will immediately update {activeTeam.name}'s points in the standings and record your decision in the activity logs.
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                onClick={() => {
                                  submitRiddleResult(confirmDecision);
                                  if (judgeNotes) {
                                    addLog('system', `Judge notes added: "${judgeNotes}"`, activeTeam.name);
                                  }
                                  setConfirmDecision(null);
                                }}
                                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-lg shadow cursor-pointer transition active:scale-95"
                              >
                                Confirm & Log
                              </button>
                              <button
                                onClick={() => setConfirmDecision(null)}
                                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg cursor-pointer transition"
                              >
                                Cancel
                              </button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="buttons"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col md:flex-row gap-3"
                          >
                            <button
                              onClick={() => setConfirmDecision('correct')}
                              id="btn-riddle-correct"
                              className="flex-1 px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-sm font-extrabold text-white rounded-xl shadow-md hover:shadow-emerald-600/30 hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-600/30 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-0.5 active:scale-95 group"
                            >
                              <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 transition-transform group-hover:scale-110" /> Correct
                              </span>
                              <span className="text-[10px] text-emerald-100/90 font-medium">Add +{activeRiddle.points} PTS to score</span>
                            </button>
                            
                            <button
                              onClick={() => setConfirmDecision('wrong')}
                              id="btn-riddle-wrong"
                              className="flex-1 px-5 py-3.5 bg-rose-600 hover:bg-rose-700 text-sm font-extrabold text-white rounded-xl shadow-md hover:shadow-rose-600/30 hover:scale-[1.02] hover:shadow-lg hover:shadow-rose-600/30 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-0.5 active:scale-95 group"
                            >
                              <span className="flex items-center gap-1.5">
                                <XCircle className="h-4 w-4 transition-transform group-hover:scale-110" /> Wrong / Penalty
                              </span>
                              <span className="text-[10px] text-rose-100/90 font-medium">Subtract -{Math.round(activeRiddle.points / 2)} PTS</span>
                            </button>

                            <button
                              onClick={() => setConfirmDecision('skip')}
                              id="btn-riddle-skip"
                              className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 rounded-xl shadow-sm hover:scale-[1.02] hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-0.5 active:scale-95"
                            >
                              <span>Skip Riddle</span>
                              <span className="text-[10px] text-slate-400 font-bold">No adjustments</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

              </motion.div>
            ) : (
              /* 8. Empty State when no active challenge */
              <motion.div
                key="riddle-idle"
                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -20 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 md:p-14 shadow-sm text-center space-y-6"
              >
                <div className="mx-auto h-24 w-24 rounded-full bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/60 shadow-inner relative">
                  <div className="absolute -inset-1 rounded-full bg-indigo-500/10 animate-ping pointer-events-none" />
                  <FileQuestion className="h-12 w-12 text-indigo-500 dark:text-indigo-400 stroke-[1.5]" />
                </div>
                <div className="space-y-2 max-w-sm mx-auto">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">No Active Riddle</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    The next challenge will automatically appear when a team lands on a riddle square.
                  </p>
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/40 animate-pulse">
                    ● System Ready &middot; Live Monitoring Active
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Next Riddle Queue Pool & Recent Activity Logs */}
        <div className="space-y-6">
          
          {/* 6. Next Riddle Queue */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <ListOrdered className="w-4 h-4 text-indigo-500" /> Next Riddle Queue Pool
            </h3>

            <div className="space-y-2.5">
              {[
                { difficulty: 'Easy', points: '10 PTS', total: riddles.filter(r => r.difficulty === 'Easy').length, unused: riddles.filter(r => r.difficulty === 'Easy' && !r.usedInCurrentGame).length },
                { difficulty: 'Medium', points: '20 PTS', total: riddles.filter(r => r.difficulty === 'Medium').length, unused: riddles.filter(r => r.difficulty === 'Medium' && !r.usedInCurrentGame).length },
                { difficulty: 'Hard', points: '30 PTS', total: riddles.filter(r => r.difficulty === 'Hard').length, unused: riddles.filter(r => r.difficulty === 'Hard' && !r.usedInCurrentGame).length },
                { difficulty: 'Special', points: '40 PTS', total: riddles.filter(r => r.difficulty === 'Special').length, unused: riddles.filter(r => r.difficulty === 'Special' && !r.usedInCurrentGame).length },
              ].map((item) => (
                <div 
                  key={item.difficulty}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-200 dark:hover:border-slate-750 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${getQueueColorDot(item.difficulty)}`} />
                    <div>
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100">{item.difficulty}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{item.points}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{item.unused} Available</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">/{item.total} total</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Recent Challenge History */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <History className="w-4 h-4 text-indigo-500" /> Recent Challenge History
            </h3>

            {riddleAttempts.length > 0 ? (
              <div className="space-y-3">
                {riddleAttempts.map((attempt, index) => (
                  <div 
                    key={index}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-800 dark:text-slate-200 leading-tight">
                        {attempt.team}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase shrink-0">
                        {attempt.timestamp}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${getDifficultyColor(attempt.difficulty)}`}>
                        {attempt.difficulty}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${getResultBadgeClass(attempt.result)}`}>
                        {attempt.result}
                      </span>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-1 italic">
                      {attempt.message}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-slate-400 italic">No riddle responses registered yet.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* FORCED RIDDLE WARNING MODAL */}
      <AnimatePresence>
        {isForcedRiddleActive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 120, damping: 15 }}
              className="w-full max-w-md rounded-2xl bg-slate-900 text-white p-6 shadow-2xl border border-red-500/30 text-center relative overflow-hidden"
            >
              {/* Pulsing hazard decoration */}
              <div className="absolute -inset-10 bg-gradient-to-r from-red-600/10 via-amber-600/10 to-red-600/10 animate-pulse pointer-events-none" />

              <AlertTriangle className="mx-auto h-14 w-14 text-amber-500 animate-bounce mb-3" />
              
              <h3 className="text-lg font-black text-white uppercase tracking-wider">
                VORTEX TRIGGER ACTIVATED
              </h3>
              
              <div className="mt-3 text-xs text-slate-300 leading-relaxed">
                {activeTeam ? (
                  <p>
                    <span className="font-extrabold text-indigo-400">{activeTeam.name}</span> has survived 4 consecutive turns without landing on a single riddle. The game core has forced a random vortex challenge!
                  </p>
                ) : (
                  <p>A team has spent too long in safe zones. A random vortex challenge is initiated!</p>
                )}
              </div>

              <div className="mt-6">
                <button
                  onClick={closeForcedRiddleModal}
                  id="btn-forced-riddle-confirm"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 transition cursor-pointer active:scale-95 shadow-md"
                >
                  <Play className="h-3.5 w-3.5 fill-slate-950 stroke-none" /> Launch Challenge
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EXHAUSTED RIDDLE DECISION MODAL */}
      <AnimatePresence>
        {exhaustedDifficulty && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 120, damping: 15 }}
              className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4 text-center relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-600 animate-pulse" />
              
              <AlertTriangle className="mx-auto h-12 w-12 text-rose-500 animate-bounce" />
              
              <h3 className="text-lg font-black text-white uppercase tracking-widest">
                {exhaustedDifficulty} Riddle Pool Exhausted
              </h3>
              
              <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                A team landed on a <strong className="text-rose-400 uppercase">{exhaustedDifficulty}</strong> cell, but there are no remaining unused riddles of this difficulty in the active deck!
              </p>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-left space-y-2">
                <p className="text-[10px] uppercase font-black tracking-wider text-slate-500">What is the used status prevent repeats feature?</p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  The tournament prevents repeating riddles until all riddles of that difficulty have been used. Since they have all been used, you must either reset the used status list, or generate a brand new riddle using the AI compiler.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    resetRiddlesUsage(exhaustedDifficulty);
                    if (activeRiddleTeamId) {
                      triggerRiddle(activeRiddleTeamId, exhaustedDifficulty);
                    }
                  }}
                  id="btn-exhaustion-reset"
                  className="px-4 py-3 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-xs rounded-xl shadow transition cursor-pointer flex flex-col items-center justify-center gap-1.5 active:scale-95"
                >
                  <RotateCcw className="h-4 w-4 text-slate-700" />
                  <span>Reset & Trigger New</span>
                  <span className="text-[9px] text-slate-400 font-medium">Re-use existing {exhaustedDifficulty} riddles</span>
                </button>

                <button
                  onClick={() => {
                    generateAIRiddle(exhaustedDifficulty, 'Logic');
                    // Reset the warning trigger, then trigger!
                    useGameStore.setState({ exhaustedDifficulty: null });
                    if (activeRiddleTeamId) {
                      setTimeout(() => {
                        triggerRiddle(activeRiddleTeamId, exhaustedDifficulty);
                      }, 200);
                    }
                  }}
                  id="btn-exhaustion-ai-compile"
                  className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-extrabold text-xs rounded-xl shadow transition cursor-pointer flex flex-col items-center justify-center gap-1.5 active:scale-95"
                >
                  <Cpu className="h-4 w-4 text-indigo-100" />
                  <span>AI Generate New Riddle</span>
                  <span className="text-[9px] text-indigo-100/80 font-medium">Add a fresh logical puzzle to pool</span>
                </button>
              </div>

              <button
                onClick={() => useGameStore.setState({ exhaustedDifficulty: null, activeRiddleTeamId: null })}
                className="text-[10px] font-bold text-slate-500 hover:text-slate-300 underline block mx-auto pt-2 cursor-pointer"
              >
                Skip challenge & resume board play
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default RiddlePanel;
