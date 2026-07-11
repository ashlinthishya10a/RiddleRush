export type GameStatus = 'idle' | 'playing' | 'paused' | 'ended';

export type ViewType = 'dashboard' | 'teams' | 'board' | 'leaderboard' | 'riddles' | 'logs' | 'settings' | 'riddle_library';

export type RiddleDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Special';

export interface Participant {
  name: string;
  email: string;
}

export interface Team {
  id: string;
  name: string;
  participant1: Participant;
  participant2: Participant;
  color: string;
  score: number;
  currentPosition: number; // 1-indexed cell on the board
  status: 'active' | 'eliminated';
  consecutiveNonRiddleTurns: number; // For Forced Riddle tracking
  riddlesAttempted: number;
  riddlesCorrect: number;
  riddlesWrong: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // "10:45:12 PM"
  type: 'roll' | 'move' | 'correct' | 'wrong' | 'forced_riddle' | 'system' | 'skip';
  teamName?: string;
  message: string;
}

export interface Riddle {
  id: string;
  question: string;
  answer: string;
  difficulty: RiddleDifficulty;
  points: number;
  category: string; // e.g. 'Logic', 'Programming', 'Science', 'Math', 'General'
  usedInCurrentGame: boolean;
  timesAsked: number;
  timesCorrect: number;
  timesWrong: number;
}

export interface GameState {
  status: GameStatus;
  currentTurnTeamId: string | null;
  activeView: ViewType;
  theme: 'light' | 'dark';
  appMode: 'judge' | 'audience' | 'team';
  teams: Team[];
  logs: ActivityLog[];
  searchQuery: string;
  isDiceRolling: boolean;
  lastRolledValue: number | null;
  
  // Riddle active state (for when drawer is open)
  activeRiddle: Riddle | null;
  activeRiddleTeamId: string | null;
  activeRiddleSecondsLeft: number;
  isAnswerRevealed: boolean;
  isForcedRiddleActive: boolean; // Flag to show Forced Riddle warning modal
  submittedAnswer: string | null;
  submittedAnswerStatus: 'pending' | 'correct' | 'wrong' | 'skipped' | null;
  judgeMessage: string; // Real-time message typed by the judge

  // Global Event Timer
  globalTimerSeconds: number;
  globalTimerIsRunning: boolean;
  globalTimerDuration: number;

  // Riddle Library State
  riddles: Riddle[];
  exhaustedDifficulty: RiddleDifficulty | null; // For exhaustion modal warning
}
