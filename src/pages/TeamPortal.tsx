import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, 
  LogOut, 
  Clock, 
  Send, 
  Hourglass, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Trophy, 
  Users, 
  Lock, 
  Unlock, 
  Sparkles, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export const TeamPortal: React.FC = () => {
  const {
    teams,
    currentTurnTeamId,
    activeRiddle,
    activeRiddleTeamId,
    activeRiddleSecondsLeft,
    submittedAnswer,
    submittedAnswerStatus,
    submitTeamAnswer,
    globalTimerSeconds,
    globalTimerIsRunning,
    setAppMode,
    judgeMessage
  } = useGameStore();

  const [loginId, setLoginId] = useState('');
  const [loggedInTeamId, setLoggedInTeamId] = useState<string | null>(() => {
    return localStorage.getItem('riddle_rush_logged_in_team_id') || null;
  });
  const [answerInput, setAnswerInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Clean local login if team no longer exists
  const currentTeam = teams.find(t => t.id === loggedInTeamId);
  useEffect(() => {
    if (loggedInTeamId && !currentTeam) {
      setLoggedInTeamId(null);
      localStorage.removeItem('riddle_rush_logged_in_team_id');
    }
  }, [loggedInTeamId, currentTeam, teams]);

  // Keep answerInput state in sync or reset it when a new riddle loads
  useEffect(() => {
    if (activeRiddle && activeRiddleTeamId === loggedInTeamId) {
      if (submittedAnswer === null) {
        setAnswerInput('');
      } else {
        setAnswerInput(submittedAnswer);
      }
    } else {
      setAnswerInput('');
    }
  }, [activeRiddle, activeRiddleTeamId, loggedInTeamId, submittedAnswer]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const idClean = loginId.trim().toLowerCase();

    // Find team by case-insensitive ID match
    const team = teams.find(t => t.id.toLowerCase() === idClean);
    if (team) {
      setLoggedInTeamId(team.id);
      localStorage.setItem('riddle_rush_logged_in_team_id', team.id);
      setLoginId('');
    } else {
      setErrorMsg('Invalid Team ID. Please check the ID provided by the Judge.');
    }
  };

  const handleLogout = () => {
    setLoggedInTeamId(null);
    localStorage.removeItem('riddle_rush_logged_in_team_id');
    window.dispatchEvent(new CustomEvent('riddle-rush-logout'));
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim() || !activeRiddle) return;
    submitTeamAnswer(answerInput.trim());
  };

  // Format time (m:ss or h:mm:ss)
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Visual classes for difficulty badge
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      case 'Medium': return 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      case 'Hard': return 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      case 'Special': return 'text-purple-700 bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20';
      default: return 'text-slate-700 bg-slate-50 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400';
    }
  };

  // Render Login flow if not logged in
  if (!currentTeam) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6">
        {/* Header bar */}
        <div className="flex justify-between items-center max-w-md w-full mx-auto">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('riddle-rush-logout'))}
            className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
          >
            &larr; Return to Landing Page
          </button>
        </div>

        {/* Login form card */}
        <div className="max-w-md w-full mx-auto my-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Team Portal Access
            </h1>
            <p className="text-sm text-slate-400">
              Synchronize your device to receive active riddle challenges live from the head judge.
            </p>
          </div>

          <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
            <div className="space-y-2">
              <label htmlFor="team-id-input" className="block text-xs font-black uppercase text-slate-400 tracking-widest">
                Your Team ID / Join Code
              </label>
              <input
                id="team-id-input"
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="e.g. t1, t2, t3"
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-xl text-base text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors uppercase font-mono tracking-wider"
              />
            </div>

            <AnimatePresence mode="wait">
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              id="btn-login-team"
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-slate-100 font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Sync Device <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Test assistance block */}
          <div className="bg-slate-900/40 border border-slate-900/80 rounded-2xl p-5 space-y-3.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 block">
              Registered Teams (for reference):
            </span>
            <div className="grid grid-cols-1 gap-2">
              {teams.map((t) => (
                <div 
                  key={t.id} 
                  onClick={() => setLoginId(t.id)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-900/80 border border-slate-850 hover:border-indigo-950 cursor-pointer transition-all text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
                    <span className="font-extrabold text-slate-200">{t.name}</span>
                  </div>
                  <span className="font-mono text-indigo-400 uppercase font-black tracking-widest bg-indigo-950/40 px-2 py-0.5 rounded">
                    ID: {t.id}
                  </span>
                </div>
              ))}
              {teams.length === 0 && (
                <p className="text-xs italic text-slate-500 text-center">No teams registered. Use Judge Mode to register teams.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-slate-600">
          Riddle Rush Real-time synchronization layer is active.
        </div>
      </div>
    );
  }

  // Active States: Is it my turn?
  const isMyTurn = currentTurnTeamId === currentTeam.id;
  const isMyActiveRiddle = activeRiddle && activeRiddleTeamId === currentTeam.id;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      {/* Sleek Connected Sticky Header */}
      <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-850 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full animate-ping" style={{ backgroundColor: currentTeam.color }} />
            <div>
              <h2 className="text-sm font-black text-slate-100">{currentTeam.name}</h2>
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400">
                Connected &middot; Score: {currentTeam.score} pts
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Countdown clock in header */}
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 text-slate-400 text-xs font-bold">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              <span>{formatTime(globalTimerSeconds)}</span>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
              title="Disconnect"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-2xl w-full mx-auto px-6 py-8 flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!isMyTurn ? (
            /* STATE 1: Waiting for Turn */
            <motion.div
              key="waiting-turn"
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15 }}
              className="text-center space-y-6"
            >
              <div className="mx-auto h-24 w-24 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center relative">
                <Hourglass className="h-10 w-10 text-indigo-500 animate-spin" style={{ animationDuration: '6s' }} />
                <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Lock className="h-3 w-3 shrink-0" /> Turn is locked
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-200">
                  Waiting for Your Turn
                </h1>
                <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                  The head judge is currently orchestrating another team's challenge. Keep an eye on the boards and prepare your strategies!
                </p>
              </div>

              {/* Real-time Judge Message banner */}
              {judgeMessage && (
                <div className="bg-indigo-950/40 border border-indigo-500/20 rounded-2xl p-4 text-left space-y-1.5">
                  <span className="text-[9px] uppercase font-black tracking-widest text-indigo-400 flex items-center gap-1.5 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" /> Message from Head Judge:
                  </span>
                  <p className="text-xs text-slate-300 italic font-semibold leading-relaxed">
                    "{judgeMessage}"
                  </p>
                </div>
              )}

              {/* Tournament status card */}
              <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-5 text-left space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400">
                  Live Event Feed:
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-semibold">Remaining Event Time:</span>
                    <span className="font-mono font-black">{formatTime(globalTimerSeconds)}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-semibold">Current Turn:</span>
                    <span className="font-extrabold text-indigo-400">
                      {teams.find(t => t.id === currentTurnTeamId)?.name || 'None'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-semibold">Your Position:</span>
                    <span className="font-extrabold text-slate-200">Cell {currentTeam.currentPosition}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-semibold">Your Current Rank:</span>
                    <span className="font-extrabold text-amber-400">
                      #{teams.slice().sort((a,b) => b.score - a.score).findIndex(t => t.id === currentTeam.id) + 1}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : !isMyActiveRiddle ? (
            /* STATE 2: My Turn, but NO Active Riddle */
            <motion.div
              key="my-turn-no-riddle"
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15 }}
              className="text-center space-y-6"
            >
              <div className="mx-auto h-24 w-24 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center relative">
                <Unlock className="h-10 w-10 text-emerald-400 shrink-0" />
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-indigo-500/30 animate-spin" style={{ animationDuration: '10s' }} />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border border-emerald-500/20">
                  <Sparkles className="h-3 w-3 shrink-0" /> It is your turn!
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
                  You are in control
                </h1>
                <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                  Tell the Judge you are ready! The Judge is rolling the virtual dice to move your piece. Once you land on a riddle cell, the puzzle will display here instantly.
                </p>
              </div>

              {/* Real-time Judge Message banner */}
              {judgeMessage && (
                <div className="bg-indigo-950/40 border border-indigo-500/20 rounded-2xl p-4 text-left space-y-1.5">
                  <span className="text-[9px] uppercase font-black tracking-widest text-indigo-400 flex items-center gap-1.5 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" /> Message from Head Judge:
                  </span>
                  <p className="text-xs text-slate-300 italic font-semibold leading-relaxed">
                    "{judgeMessage}"
                  </p>
                </div>
              )}

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block text-center">
                  Current Location on Game Board
                </span>
                <div className="flex items-center justify-center gap-4">
                  <div className="px-5 py-2.5 bg-slate-950 rounded-xl border border-slate-850 text-center">
                    <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Cell</p>
                    <p className="text-2xl font-black text-indigo-400">{currentTeam.currentPosition}</p>
                  </div>
                  <div className="px-5 py-2.5 bg-slate-950 rounded-xl border border-slate-850 text-center">
                    <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Total Score</p>
                    <p className="text-2xl font-black text-indigo-400">{currentTeam.score}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* STATE 3: Riddle Active! Show riddle challenge interface */
            <motion.div
              key="my-turn-active-riddle"
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15 }}
              className="space-y-6"
            >
              {/* Card framing */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
                {/* Visual top bar matching team color */}
                <div className="absolute top-0 left-0 right-0 h-2 transition-all duration-300" style={{ backgroundColor: currentTeam.color }} />

                {/* Header info */}
                <div className="flex justify-between items-center pt-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${getDifficultyColor(activeRiddle.difficulty)}`}>
                    {activeRiddle.difficulty} Challenge &middot; {activeRiddle.points} PTS
                  </span>

                  {/* Dynamic countdown clock */}
                  <div className={`flex items-center gap-1.5 px-3 py-1 bg-slate-950 rounded-full border border-slate-850 text-xs font-extrabold ${activeRiddleSecondsLeft <= 10 && activeRiddleSecondsLeft > 0 ? 'text-rose-500 border-rose-500/20 animate-pulse' : 'text-slate-300'}`}>
                    <Clock className={`h-3.5 w-3.5 ${activeRiddleSecondsLeft <= 10 && activeRiddleSecondsLeft > 0 ? 'animate-bounce text-rose-500' : ''}`} />
                    <span>{activeRiddleSecondsLeft > 0 ? `${activeRiddleSecondsLeft}s Left` : 'TIMER EXPIRED'}</span>
                  </div>
                </div>

                {/* Riddle question display */}
                <div className="py-4 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3" /> Puzzle Question
                  </span>
                  <p className="text-lg sm:text-xl font-bold leading-relaxed text-slate-100">
                    "{activeRiddle.question}"
                  </p>
                </div>

                {/* Real-time Judge Message banner */}
                <AnimatePresence>
                  {judgeMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-indigo-950/40 border border-indigo-500/20 rounded-2xl p-4 space-y-1.5 overflow-hidden"
                    >
                      <span className="text-[9px] uppercase font-black tracking-widest text-indigo-400 flex items-center gap-1.5 animate-pulse">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" /> Judge Note / Live Hint:
                      </span>
                      <p className="text-xs text-slate-300 italic font-semibold leading-relaxed">
                        "{judgeMessage}"
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submission input block */}
                <AnimatePresence mode="wait">
                  {submittedAnswerStatus === null ? (
                    /* SUBSTATE A: Typing / Submit */
                    <motion.form 
                      key="submission-input"
                      onSubmit={handleAnswerSubmit} 
                      className="space-y-4 pt-4 border-t border-slate-800"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <div className="space-y-1.5">
                        <label htmlFor="team-response-input" className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                          Your Answer
                        </label>
                        <input
                          id="team-response-input"
                          type="text"
                          required
                          disabled={activeRiddleSecondsLeft === 0}
                          value={answerInput}
                          onChange={(e) => setAnswerInput(e.target.value)}
                          placeholder={activeRiddleSecondsLeft === 0 ? "Timer expired!" : "Type your answer here..."}
                          className="w-full px-5 py-4 bg-slate-950 border border-slate-850 rounded-xl text-base text-slate-100 placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!answerInput.trim() || activeRiddleSecondsLeft === 0}
                        id="btn-submit-answer"
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-slate-100 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                      >
                        <Send className="h-4 w-4" /> Submit Answer
                      </button>
                    </motion.form>
                  ) : submittedAnswerStatus === 'pending' ? (
                    /* SUBSTATE B: Submitted, Waiting for Decision */
                    <motion.div
                      key="pending-decision"
                      className="space-y-4 pt-4 border-t border-slate-800 text-center"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl flex flex-col items-center justify-center gap-2.5 animate-pulse">
                        <Hourglass className="h-6 w-6 animate-spin text-amber-500" style={{ animationDuration: '3s' }} />
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest">Waiting for Judge's Decision</p>
                          <p className="text-[10px] text-amber-500/70 font-semibold mt-0.5">Your response is locked. The Head Judge is reviewing.</p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 text-left">
                        <span className="text-[9px] font-bold uppercase text-slate-500 tracking-wider">Your Submitted Answer:</span>
                        <p className="text-slate-200 text-sm font-semibold mt-1">"{submittedAnswer}"</p>
                      </div>
                    </motion.div>
                  ) : (
                    /* SUBSTATE C: Decision Made (Correct / Incorrect / Skipped) */
                    <motion.div
                      key="decision-reached"
                      className="space-y-4 pt-4 border-t border-slate-800 text-center"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 100, damping: 14 }}
                    >
                      {submittedAnswerStatus === 'correct' ? (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl space-y-3 relative overflow-hidden">
                          {/* visual sparkles */}
                          <div className="absolute -inset-10 bg-emerald-500/5 animate-pulse pointer-events-none" />
                          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400 shrink-0 animate-bounce" />
                          <div className="space-y-1">
                            <h2 className="text-xl font-black text-emerald-400 tracking-tight">Correct! 🎉</h2>
                            <p className="text-xs text-emerald-500/80 font-bold uppercase tracking-wider">
                              Points Awarded: +{activeRiddle.points} PTS!
                            </p>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                            Fantastic job! Your decision is recorded and your team score has been upgraded in the rankings.
                          </p>
                        </div>
                      ) : submittedAnswerStatus === 'wrong' ? (
                        <div className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-2xl space-y-4">
                          <XCircle className="mx-auto h-12 w-12 text-rose-500 shrink-0 animate-pulse" />
                          <div className="space-y-1">
                            <h2 className="text-xl font-black text-rose-400 tracking-tight">Incorrect. Better luck next time!</h2>
                            <p className="text-xs text-rose-500/80 font-bold uppercase tracking-wider">
                              Penalty Applied: -{Math.round(activeRiddle.points / 2)} PTS
                            </p>
                          </div>
                          
                          <div className="p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl max-w-sm mx-auto text-left space-y-1">
                            <p className="text-[10px] uppercase font-black tracking-widest text-rose-400">Correct Answer:</p>
                            <p className="text-slate-200 text-sm font-extrabold">"{activeRiddle.answer}"</p>
                          </div>

                          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                            The solution eluded you this turn, but don't give up! Every puzzle is a lesson. Prepare for the next round!
                          </p>
                        </div>
                      ) : (
                        <div className="bg-slate-800/40 border border-slate-800 p-6 rounded-2xl space-y-3">
                          <AlertCircle className="mx-auto h-12 w-12 text-slate-500 shrink-0" />
                          <div className="space-y-1">
                            <h2 className="text-lg font-bold text-slate-300">Riddle Skipped</h2>
                            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                              No point adjustments
                            </p>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                            This puzzle challenge was skipped by the Head Judge. No point adjustments have been made.
                          </p>
                        </div>
                      )}

                      <div className="text-xs font-semibold text-slate-500 italic pt-2 flex items-center justify-center gap-1.5 animate-pulse">
                        <Clock className="h-3.5 w-3.5" /> Waiting for Judge to close challenge and proceed...
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Event Stats bar */}
      <div className="bg-slate-900/40 border-t border-slate-900/80 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span>Connected as <strong className="text-slate-300">{currentTeam.name}</strong></span>
          <div className="flex items-center justify-center gap-4 text-slate-400 font-bold">
            <span>Score: {currentTeam.score} pts</span>
            <span>&bull;</span>
            <span>Cell: {currentTeam.currentPosition}</span>
            <span>&bull;</span>
            <span>Correct: {currentTeam.riddlesCorrect} / {currentTeam.riddlesAttempted}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TeamPortal;
