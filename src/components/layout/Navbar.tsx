import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { useTheme } from '../../hooks/useTheme';
import { Search, Moon, Sun, Bell, ShieldCheck, Play, Pause, AlertCircle, Gamepad2, Tv, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const gameStatus = useGameStore((state) => state.status);
  const teams = useGameStore((state) => state.teams);
  const currentTurnTeamId = useGameStore((state) => state.currentTurnTeamId);
  const searchQuery = useGameStore((state) => state.searchQuery);
  const setSearchQuery = useGameStore((state) => state.setSearchQuery);
  const appMode = useGameStore((state) => state.appMode);
  const setAppMode = useGameStore((state) => state.setAppMode);

  const activeTurnTeam = teams.find(t => t.id === currentTurnTeamId);

  const getStatusBadge = () => {
    switch (gameStatus) {
      case 'playing':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Tournament
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400">
            <Pause className="h-3 w-3 fill-amber-500 stroke-none" /> Paused
          </span>
        );
      case 'ended':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-500/20 dark:bg-slate-800 dark:text-slate-200">
            Game Over
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-400">
            <AlertCircle className="h-3.5 w-3.5" /> Setup Phase
          </span>
        );
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 dark:bg-slate-900 dark:border-slate-800">
      
      {/* Left session indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
            {gameStatus === 'playing' ? 'Live Session' : gameStatus === 'paused' ? 'Paused Session' : 'Setup Phase'}
          </span>
        </div>
        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800"></div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Current Turn:</span>
          {activeTurnTeam ? (
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400" style={{ color: activeTurnTeam.color }}>
              {activeTurnTeam.name}
            </span>
          ) : (
            <span className="text-xs font-bold text-slate-400">None</span>
          )}
        </div>
      </div>

      {/* Right Search, theme toggle, and Lead Judge Profile details */}
      <div className="flex items-center gap-6">
        
        {/* Search Input pill box */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team..."
            className="w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:focus:ring-slate-800"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-2.5" />
        </div>

        {/* App Mode Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setAppMode('judge')}
            id="btn-mode-judge"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition cursor-pointer ${
              appMode === 'judge'
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Judge Mode
          </button>
          <button
            onClick={() => setAppMode('team')}
            id="btn-mode-team"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition cursor-pointer ${
              appMode === 'team'
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" /> Team Portal
          </button>
          <button
            onClick={() => setAppMode('audience')}
            id="btn-mode-audience"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition cursor-pointer ${
              appMode === 'audience'
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Tv className="h-3.5 w-3.5" /> Audience Mode
          </button>
        </div>

        {/* Global Controls & Avatar Details */}
        <div className="flex items-center gap-4">
          
          {/* Theme Switcher Button */}
          <button 
            onClick={toggleTheme} 
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100/80 hover:text-slate-600 dark:hover:bg-slate-800/80 dark:hover:text-slate-300"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-200">Lead Judge</p>
              <p className="text-[10px] text-slate-400">Tournament Admin</p>
            </div>
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-100 to-blue-50 rounded-full border border-slate-200 flex items-center justify-center font-bold text-indigo-600 shadow-sm dark:from-slate-800 dark:to-slate-700 dark:border-slate-700 dark:text-indigo-400">
              JD
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

          {/* Logout Button */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('riddle-rush-logout'))}
            className="rounded-xl p-2 text-slate-400 hover:bg-rose-50/50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 transition-colors cursor-pointer"
            title="Log Out & Return to Landing Page"
            aria-label="Log Out"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>

        </div>

      </div>
    </header>
  );
};
export default Navbar;
