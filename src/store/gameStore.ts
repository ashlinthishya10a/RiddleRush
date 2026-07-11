import { create } from 'zustand';
import { GameState, GameStatus, ViewType, Team, ActivityLog, Riddle, RiddleDifficulty } from '../types';
import { BOARD_CELLS, SAMPLE_RIDDLES } from '../constants';

interface GameActions {
  setTheme: (theme: 'light' | 'dark') => void;
  setAppMode: (mode: 'judge' | 'audience' | 'team') => void;
  setActiveView: (view: ViewType) => void;
  setSearchQuery: (query: string) => void;
  setGameStatus: (status: GameStatus) => void;
  addTeam: (team: { name: string; participant1: { name: string; email: string }; participant2: { name: string; email: string }; color: string }) => void;
  updateTeam: (id: string, updated: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  addLog: (type: ActivityLog['type'], message: string, teamName?: string) => void;
  nextTurn: () => void;
  resetGame: () => void;
  
  // Game Actions
  rollDice: () => void;
  setDiceRolling: (rolling: boolean, value?: number) => void;
  triggerRiddle: (teamId: string, difficulty: RiddleDifficulty) => void;
  closeRiddle: () => void;
  submitRiddleResult: (result: 'correct' | 'wrong' | 'skip') => void;
  decrementTimer: () => void;
  revealAnswer: () => void;
  closeForcedRiddleModal: () => void;
  triggerForcedRiddle: (teamId: string) => void;
  manuallyMoveTeam: (teamId: string, spaces: number) => void;
  submitTeamAnswer: (answer: string) => void;
  proceedTurn: () => void;
  setJudgeMessage: (msg: string) => void;

  // Global Event Timer Actions
  setGlobalTimerDuration: (duration: number) => void;
  startGlobalTimer: () => void;
  pauseGlobalTimer: () => void;
  resetGlobalTimer: () => void;
  decrementGlobalTimer: () => void;

  // Riddle Management System Actions
  addRiddle: (riddle: { question: string; answer: string; difficulty: RiddleDifficulty; points: number; category: string }) => void;
  updateRiddle: (id: string, updated: Partial<Riddle>) => void;
  deleteRiddle: (id: string) => void;
  resetRiddlesUsage: (difficulty?: RiddleDifficulty) => void;
  setExhaustedDifficulty: (difficulty: RiddleDifficulty | null) => void;
  generateAIRiddle: (difficulty: RiddleDifficulty, category: string) => void;
}

const initialTeams: Team[] = [
  {
    id: 't1',
    name: 'Cyber Cipherers',
    participant1: { name: 'Alice Smith', email: 'alice@mit.edu' },
    participant2: { name: 'Bob Jones', email: 'bob@mit.edu' },
    color: '#3b82f6', // Blue
    score: 120,
    currentPosition: 4,
    status: 'active',
    consecutiveNonRiddleTurns: 1,
    riddlesAttempted: 4,
    riddlesCorrect: 3,
    riddlesWrong: 1,
  },
  {
    id: 't2',
    name: 'Enigma Architects',
    participant1: { name: 'Charlie Miller', email: 'charlie@stanford.edu' },
    participant2: { name: 'Diana Prince', email: 'diana@stanford.edu' },
    color: '#6366f1', // Indigo
    score: 95,
    currentPosition: 1,
    status: 'active',
    consecutiveNonRiddleTurns: 2,
    riddlesAttempted: 3,
    riddlesCorrect: 2,
    riddlesWrong: 1,
  },
  {
    id: 't3',
    name: 'Binary Beasts',
    participant1: { name: 'Ethan Hunt', email: 'ethan@gatech.edu' },
    participant2: { name: 'Fiona Gallagher', email: 'fiona@gatech.edu' },
    color: '#ec4899', // Pink
    score: 140,
    currentPosition: 8,
    status: 'active',
    consecutiveNonRiddleTurns: 0,
    riddlesAttempted: 5,
    riddlesCorrect: 4,
    riddlesWrong: 1,
  }
];

const getSavedState = () => {
  try {
    const saved = localStorage.getItem('riddle_rush_game_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Failed to parse saved game state", e);
  }
  return null;
};

const savedState = getSavedState();
const savedTheme = savedState?.theme || 'dark';

const DEFAULT_RIDDLES: Riddle[] = SAMPLE_RIDDLES.map((r) => ({
  id: r.id,
  question: r.question,
  answer: r.answer,
  difficulty: r.difficulty,
  points: r.points,
  category: r.difficulty === 'Easy' ? 'Logic' : r.difficulty === 'Medium' ? 'Math' : r.difficulty === 'Hard' ? 'Programming' : 'General Knowledge',
  usedInCurrentGame: false,
  timesAsked: 0,
  timesCorrect: 0,
  timesWrong: 0
}));

// Pre-apply theme class on the document root to avoid flashing
if (typeof window !== 'undefined') {
  const root = window.document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(savedTheme);
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  status: savedState?.status || 'idle',
  currentTurnTeamId: savedState?.currentTurnTeamId !== undefined ? savedState.currentTurnTeamId : (initialTeams.length > 0 ? initialTeams[0].id : null),
  activeView: savedState?.activeView || 'dashboard',
  theme: savedTheme,
  appMode: savedState?.appMode || 'judge',
  teams: savedState?.teams || initialTeams,
  logs: savedState?.logs || [
    { id: 'l1', timestamp: '11:00:00 AM', type: 'system', message: 'Riddle Rush game platform booted.' },
    { id: 'l2', timestamp: '11:05:00 AM', type: 'system', message: 'Preset team registrations activated.' },
  ],
  searchQuery: '',
  isDiceRolling: false,
  lastRolledValue: savedState?.lastRolledValue || null,
  
  activeRiddle: savedState?.activeRiddle || null,
  activeRiddleTeamId: savedState?.activeRiddleTeamId || null,
  activeRiddleSecondsLeft: savedState?.activeRiddleSecondsLeft || 0,
  isAnswerRevealed: savedState?.isAnswerRevealed || false,
  isForcedRiddleActive: savedState?.isForcedRiddleActive || false,
  submittedAnswer: savedState?.submittedAnswer || null,
  submittedAnswerStatus: savedState?.submittedAnswerStatus || null,
  judgeMessage: savedState?.judgeMessage || '',

  // Global Event Timer defaults (default is 1800 seconds / 30 minutes)
  globalTimerSeconds: savedState?.globalTimerSeconds !== undefined ? savedState.globalTimerSeconds : 1800,
  globalTimerIsRunning: savedState?.globalTimerIsRunning || false,
  globalTimerDuration: savedState?.globalTimerDuration || 1800,

  // Riddle Library State
  riddles: savedState?.riddles || DEFAULT_RIDDLES,
  exhaustedDifficulty: savedState?.exhaustedDifficulty || null,

  setTheme: (theme) => {
    set({ theme });
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  },

  setAppMode: (appMode) => set({ appMode }),

  setJudgeMessage: (judgeMessage) => set({ judgeMessage }),

  setActiveView: (activeView) => set({ activeView }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setGameStatus: (status) => {
    set({ status });
    const msg = status === 'playing' ? 'Tournament kicked off by Head Judge.' 
              : status === 'paused' ? 'Game paused.' 
              : status === 'ended' ? 'Tournament officially closed.' 
              : 'Setup phase activated.';
    get().addLog('system', msg);
  },

  addTeam: (newTeam) => set((state) => {
    const team: Team = {
      id: `t_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      ...newTeam,
      score: 0,
      currentPosition: 1,
      status: 'active',
      consecutiveNonRiddleTurns: 0,
      riddlesAttempted: 0,
      riddlesCorrect: 0,
      riddlesWrong: 0
    };
    
    // Auto-set currentTurnTeamId if it was null
    const updatedTurnId = state.currentTurnTeamId === null ? team.id : state.currentTurnTeamId;
    
    const logs = [
      {
        id: `l_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'system' as const,
        message: `Registered team "${team.name}"`
      },
      ...state.logs
    ];

    return { 
      teams: [...state.teams, team], 
      currentTurnTeamId: updatedTurnId,
      logs 
    };
  }),

  updateTeam: (id, updated) => set((state) => ({
    teams: state.teams.map((t) => (t.id === id ? { ...t, ...updated } : t)),
  })),

  deleteTeam: (id) => set((state) => {
    const remainingTeams = state.teams.filter((t) => t.id !== id);
    let nextTurnId = state.currentTurnTeamId;
    if (nextTurnId === id) {
      nextTurnId = remainingTeams.length > 0 ? remainingTeams[0].id : null;
    }
    return {
      teams: remainingTeams,
      currentTurnTeamId: nextTurnId,
    };
  }),

  addLog: (type, message, teamName) => set((state) => {
    const newLog: ActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      teamName,
      message,
    };
    return { logs: [newLog, ...state.logs] };
  }),

  nextTurn: () => set((state) => {
    const activeTeams = state.teams.filter((t) => t.status === 'active');
    if (activeTeams.length === 0) return {};
    const currentIndex = activeTeams.findIndex((t) => t.id === state.currentTurnTeamId);
    const nextIndex = (currentIndex + 1) % activeTeams.length;
    return { currentTurnTeamId: activeTeams[nextIndex].id };
  }),

  resetGame: () => {
    set((state) => {
      const resetTeams = state.teams.map((t) => ({
        ...t,
        score: 0,
        currentPosition: 1,
        consecutiveNonRiddleTurns: 0,
        riddlesAttempted: 0,
        riddlesCorrect: 0,
        riddlesWrong: 0
      }));
      return {
        status: 'idle',
        currentTurnTeamId: resetTeams.length > 0 ? resetTeams[0].id : null,
        teams: resetTeams,
        isDiceRolling: false,
        lastRolledValue: null,
        activeRiddle: null,
        activeRiddleTeamId: null,
        isForcedRiddleActive: false,
        submittedAnswer: null,
        submittedAnswerStatus: null,
        logs: [
          {
            id: `log_reset_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            type: 'system',
            message: 'Game data fully reset. All teams moved back to Cell 1.'
          }
        ]
      };
    });
  },

  setDiceRolling: (isDiceRolling, lastRolledValue) => set((state) => {
    const updates: Partial<GameState> = { isDiceRolling };
    if (lastRolledValue !== undefined) {
      updates.lastRolledValue = lastRolledValue;
    }
    return updates;
  }),

  rollDice: () => {
    const { status, currentTurnTeamId, teams, isDiceRolling } = get();
    if (status !== 'playing' || isDiceRolling || !currentTurnTeamId) return;

    const team = teams.find((t) => t.id === currentTurnTeamId);
    if (!team || team.status !== 'active') return;

    // Set rolling
    set({ isDiceRolling: true });
    get().addLog('roll', `Rolling dice for ${team.name}...`);

    // Simulate standard 3D roll over 1.2s (matching transition in css)
    setTimeout(() => {
      const rollValue = Math.floor(Math.random() * 6) + 1;
      set({ isDiceRolling: false, lastRolledValue: rollValue });
      
      get().manuallyMoveTeam(team.id, rollValue);
    }, 1200);
  },

  manuallyMoveTeam: (teamId, spaces) => {
    const { teams } = get();
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;

    const oldPosition = team.currentPosition;
    let newPosition = oldPosition + spaces;
    
    // cap at 24 cells
    if (newPosition > 24) {
      newPosition = 24;
    }

    // Update position
    get().updateTeam(teamId, { currentPosition: newPosition });
    get().addLog('move', `Rolled ${spaces} and advanced to Cell ${newPosition} (${BOARD_CELLS[newPosition - 1].name})`, team.name);

    // Check cells type to see if we land on riddle
    const landedCell = BOARD_CELLS[newPosition - 1];
    
    setTimeout(() => {
      if (landedCell.type !== 'Normal' && landedCell.type !== 'Start' && landedCell.type !== 'End') {
        // LANDED ON A RIDDLE!
        get().updateTeam(teamId, { consecutiveNonRiddleTurns: 0 });
        get().triggerRiddle(teamId, landedCell.type as RiddleDifficulty);
      } else {
        // NON-RIDDLE CELL (Normal, Start, or End)
        const updatedConsecutive = team.consecutiveNonRiddleTurns + 1;
        get().updateTeam(teamId, { consecutiveNonRiddleTurns: updatedConsecutive });
        
        if (updatedConsecutive >= 4) {
          // TRIGGER FORCED RIDDLE!
          get().triggerForcedRiddle(teamId);
        } else {
          // Just proceed turn
          get().nextTurn();
        }
      }
    }, 800);
  },

  triggerRiddle: (teamId, difficulty) => {
    const unusedRiddles = get().riddles.filter((r) => r.difficulty === difficulty && !r.usedInCurrentGame);
    
    if (unusedRiddles.length === 0) {
      // EXHAUSTED! Set exhausted difficulty and team ID so we can recover
      set({ 
        exhaustedDifficulty: difficulty,
        activeRiddleTeamId: teamId
      });
      const team = get().teams.find((t) => t.id === teamId);
      get().addLog('system', `⚠️ All ${difficulty} riddles have been exhausted! Judge decision required.`, team?.name);
      return;
    }

    const selectedRiddle = unusedRiddles[Math.floor(Math.random() * unusedRiddles.length)];
    
    // Mark as used and update timesAsked
    get().updateRiddle(selectedRiddle.id, { 
      usedInCurrentGame: true,
      timesAsked: selectedRiddle.timesAsked + 1 
    });

    set({
      activeRiddle: selectedRiddle,
      activeRiddleTeamId: teamId,
      activeRiddleSecondsLeft: difficulty === 'Easy' ? 30 : difficulty === 'Medium' ? 45 : difficulty === 'Hard' ? 60 : 75,
      isAnswerRevealed: false,
      activeView: 'riddles', // Redirect to Riddle Console / show Drawer
      submittedAnswer: null,
      submittedAnswerStatus: null
    });

    const team = get().teams.find((t) => t.id === teamId);
    get().addLog('system', `Landed on a ${difficulty} cell. Riddle triggered!`, team?.name);
  },

  triggerForcedRiddle: (teamId) => {
    const unusedRiddles = get().riddles.filter((r) => (r.difficulty === 'Special' || r.difficulty === 'Hard') && !r.usedInCurrentGame);
    
    if (unusedRiddles.length === 0) {
      // Try to reset or use any (since forced riddles are special)
      const fallbackRiddles = get().riddles.filter((r) => r.difficulty === 'Special' || r.difficulty === 'Hard');
      const selectedRiddle = fallbackRiddles[Math.floor(Math.random() * fallbackRiddles.length)] || get().riddles[0];
      
      set({
        activeRiddle: selectedRiddle,
        activeRiddleTeamId: teamId,
        activeRiddleSecondsLeft: 45,
        isAnswerRevealed: false,
        isForcedRiddleActive: true,
        activeView: 'riddles',
        submittedAnswer: null,
        submittedAnswerStatus: null
      });
      
      const team = get().teams.find((t) => t.id === teamId);
      get().addLog('forced_riddle', `⚠️ 4 consecutive turns without riddle! FORCED RIDDLE ACTIVATED!`, team?.name);
      return;
    }

    const selectedRiddle = unusedRiddles[Math.floor(Math.random() * unusedRiddles.length)];
    
    // Mark as used and update timesAsked
    get().updateRiddle(selectedRiddle.id, { 
      usedInCurrentGame: true,
      timesAsked: selectedRiddle.timesAsked + 1 
    });

    set({
      activeRiddle: selectedRiddle,
      activeRiddleTeamId: teamId,
      activeRiddleSecondsLeft: 45,
      isAnswerRevealed: false,
      isForcedRiddleActive: true, // triggers modal overlay
      activeView: 'riddles',
      submittedAnswer: null,
      submittedAnswerStatus: null
    });

    const team = get().teams.find((t) => t.id === teamId);
    get().addLog('forced_riddle', `⚠️ 4 consecutive turns without riddle! FORCED RIDDLE ACTIVATED!`, team?.name);
  },

  closeForcedRiddleModal: () => set({ isForcedRiddleActive: false }),

  closeRiddle: () => set({
    activeRiddle: null,
    activeRiddleTeamId: null,
    activeRiddleSecondsLeft: 0,
    isAnswerRevealed: false,
    isForcedRiddleActive: false,
    submittedAnswer: null,
    submittedAnswerStatus: null,
    judgeMessage: ''
  }),

  submitRiddleResult: (result) => {
    const { activeRiddle, activeRiddleTeamId, teams } = get();
    if (!activeRiddle || !activeRiddleTeamId) return;

    const team = teams.find((t) => t.id === activeRiddleTeamId);
    if (!team) return;

    const points = activeRiddle.points;
    let scoreDelta = 0;
    let logType: ActivityLog['type'] = 'system';
    let logMsg = '';

    if (result === 'correct') {
      scoreDelta = points;
      logType = 'correct';
      logMsg = `answered the riddle CORRECTLY! (+${points} points)`;
      
      get().updateTeam(activeRiddleTeamId, {
        score: team.score + scoreDelta,
        riddlesAttempted: team.riddlesAttempted + 1,
        riddlesCorrect: team.riddlesCorrect + 1,
        consecutiveNonRiddleTurns: 0
      });
      // Update riddle stats
      get().updateRiddle(activeRiddle.id, {
        timesCorrect: activeRiddle.timesCorrect + 1
      });
      set({ submittedAnswerStatus: 'correct' });
    } else if (result === 'wrong') {
      scoreDelta = -Math.round(points / 2);
      logType = 'wrong';
      logMsg = `answered the riddle INCORRECTLY! (${scoreDelta} points)`;
      
      get().updateTeam(activeRiddleTeamId, {
        score: Math.max(0, team.score + scoreDelta),
        riddlesAttempted: team.riddlesAttempted + 1,
        riddlesWrong: team.riddlesWrong + 1,
        consecutiveNonRiddleTurns: 0
      });
      // Update riddle stats
      get().updateRiddle(activeRiddle.id, {
        timesWrong: activeRiddle.timesWrong + 1
      });
      set({ submittedAnswerStatus: 'wrong' });
    } else {
      // SKIP
      logType = 'skip';
      logMsg = `skipped the riddle. No points affected.`;
      get().updateTeam(activeRiddleTeamId, {
        consecutiveNonRiddleTurns: 0
      });
      set({ submittedAnswerStatus: 'skipped' });
    }

    get().addLog(logType, logMsg, team.name);
  },

  // Riddle Management System implementation
  addRiddle: (newRiddle) => set((state) => {
    const r: Riddle = {
      id: `r_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ...newRiddle,
      usedInCurrentGame: false,
      timesAsked: 0,
      timesCorrect: 0,
      timesWrong: 0
    };
    return { riddles: [...state.riddles, r] };
  }),

  updateRiddle: (id, updated) => set((state) => ({
    riddles: state.riddles.map((r) => r.id === id ? { ...r, ...updated } : r)
  })),

  deleteRiddle: (id) => set((state) => ({
    riddles: state.riddles.filter((r) => r.id !== id)
  })),

  resetRiddlesUsage: (difficulty) => set((state) => {
    const updatedRiddles = state.riddles.map((r) => {
      if (!difficulty || r.difficulty === difficulty) {
        return { ...r, usedInCurrentGame: false };
      }
      return r;
    });
    return { 
      riddles: updatedRiddles,
      exhaustedDifficulty: difficulty === state.exhaustedDifficulty ? null : state.exhaustedDifficulty
    };
  }),

  setExhaustedDifficulty: (exhaustedDifficulty) => set({ exhaustedDifficulty }),

  generateAIRiddle: (difficulty, category) => set((state) => {
    const pool = [
      {
        question: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
        answer: "An Echo",
        points: 10,
        category: "Logic"
      },
      {
        question: "I am a semi-conductor of ideas, stored in silicon gates. I hold your variables and run your functions. What am I?",
        answer: "A microchip / CPU",
        points: 20,
        category: "Programming"
      },
      {
        question: "I represent nothing, but when placed behind others, I multiply their worth. What am I?",
        answer: "Zero (0)",
        points: 10,
        category: "Math"
      },
      {
        question: "The more of me you make, the more space I consume in memory, but I have no mass. What am I?",
        answer: "Data / Objects",
        points: 10,
        category: "Programming"
      },
      {
        question: "I have branches, but no leaves, trunk, or fruit. I help you track history across time. What am I?",
        answer: "A Git repository (or Git branch)",
        points: 20,
        category: "Programming"
      },
      {
        question: "I am a path that never ends, yet has a beginning. I repeat until a condition is broken. What am I?",
        answer: "An infinite loop",
        points: 20,
        category: "Logic"
      },
      {
        question: "I am a single number that can't be divided by any other except myself and one. What am I?",
        answer: "Prime Number",
        points: 10,
        category: "Math"
      },
      {
        question: "I am a paradox: I exist only when there is light, yet light kills me instantly if it shines directly. What am I?",
        answer: "Shadow",
        points: 10,
        category: "Logic"
      },
      {
        question: "I can be cracked, made, told, and played. What am I?",
        answer: "A Joke",
        points: 10,
        category: "General Knowledge"
      },
      {
        question: "I am an invisible force that attracts everything, pulling matter to my core. What am I?",
        answer: "Gravity",
        points: 20,
        category: "Science"
      },
      {
        question: "I have no weight, but you can see me. If you put me in a bucket of water, I make it lighter. What am I?",
        answer: "A Hole",
        points: 20,
        category: "Logic"
      },
      {
        question: "I live in the cloud but I am not rain. I store your memories but have no brain. What am I?",
        answer: "Cloud Database",
        points: 30,
        category: "Programming"
      },
      {
        question: "I am a bridge between two worlds: I compile your English-like thoughts into binary machine instructions. What am I?",
        answer: "A Compiler",
        points: 40,
        category: "Programming"
      }
    ];

    let filtered = pool.filter((p) => {
      const pDiff = p.points <= 10 ? 'Easy' : p.points <= 20 ? 'Medium' : p.points <= 30 ? 'Hard' : 'Special';
      return pDiff === difficulty;
    });

    if (category && category !== 'All') {
      const catFiltered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      if (catFiltered.length > 0) {
        filtered = catFiltered;
      }
    }

    const template = filtered[Math.floor(Math.random() * filtered.length)] || pool[Math.floor(Math.random() * pool.length)];
    
    const r: Riddle = {
      id: `r_ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      question: template.question,
      answer: template.answer,
      difficulty: difficulty,
      points: difficulty === 'Easy' ? 10 : difficulty === 'Medium' ? 20 : difficulty === 'Hard' ? 30 : 40,
      category: template.category,
      usedInCurrentGame: false,
      timesAsked: 0,
      timesCorrect: 0,
      timesWrong: 0
    };

    return { riddles: [...state.riddles, r] };
  }),

  submitTeamAnswer: (answer) => {
    set({
      submittedAnswer: answer,
      submittedAnswerStatus: 'pending'
    });
    const team = get().teams.find(t => t.id === get().activeRiddleTeamId);
    get().addLog('system', `submitted answer to the riddle: "${answer}"`, team?.name);
  },

  proceedTurn: () => {
    get().closeRiddle();
    get().nextTurn();
    set({ activeView: 'board' });
  },

  decrementTimer: () => set((state) => {
    if (state.submittedAnswerStatus !== null) return {};
    if (state.activeRiddleSecondsLeft <= 0) return {};
    const seconds = state.activeRiddleSecondsLeft - 1;
    
    // If timer runs out, auto-trigger a penalty / reveal
    if (seconds === 0) {
      const team = state.teams.find((t) => t.id === state.activeRiddleTeamId);
      get().addLog('wrong', `⏰ Timer ran out on the riddle challenge!`, team?.name);
    }

    return { activeRiddleSecondsLeft: seconds };
  }),

  revealAnswer: () => set({ isAnswerRevealed: true }),

  setGlobalTimerDuration: (duration) => set({ 
    globalTimerDuration: duration, 
    globalTimerSeconds: duration 
  }),

  startGlobalTimer: () => set({ globalTimerIsRunning: true }),
  pauseGlobalTimer: () => set({ globalTimerIsRunning: false }),
  resetGlobalTimer: () => set((state) => ({ 
    globalTimerIsRunning: false, 
    globalTimerSeconds: state.globalTimerDuration 
  })),

  decrementGlobalTimer: () => set((state) => {
    if (!state.globalTimerIsRunning || state.globalTimerSeconds <= 0) return {};
    return { globalTimerSeconds: state.globalTimerSeconds - 1 };
  })
}));

// Automatically persist game state changes to localStorage
useGameStore.subscribe((state) => {
  try {
    localStorage.setItem('riddle_rush_game_state', JSON.stringify({
      theme: state.theme,
      appMode: state.appMode,
      status: state.status,
      currentTurnTeamId: state.currentTurnTeamId,
      teams: state.teams,
      logs: state.logs,
      activeRiddle: state.activeRiddle,
      activeRiddleTeamId: state.activeRiddleTeamId,
      activeRiddleSecondsLeft: state.activeRiddleSecondsLeft,
      isAnswerRevealed: state.isAnswerRevealed,
      isForcedRiddleActive: state.isForcedRiddleActive,
      submittedAnswer: state.submittedAnswer,
      submittedAnswerStatus: state.submittedAnswerStatus,
      judgeMessage: state.judgeMessage,
      lastRolledValue: state.lastRolledValue,
      activeView: state.activeView,
      globalTimerSeconds: state.globalTimerSeconds,
      globalTimerIsRunning: state.globalTimerIsRunning,
      globalTimerDuration: state.globalTimerDuration,
      riddles: state.riddles,
      exhaustedDifficulty: state.exhaustedDifficulty,
    }));
  } catch (e) {
    console.error("Failed to save game state to localStorage", e);
  }
});

