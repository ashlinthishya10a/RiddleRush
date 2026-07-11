import React, { useEffect, useState } from 'react';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { TeamManagement } from './pages/TeamManagement';
import { GameBoard } from './pages/GameBoard';
import { Leaderboard } from './pages/Leaderboard';
import { RiddlePanel } from './pages/RiddlePanel';
import { RiddleLibrary } from './pages/RiddleLibrary';
import { LogsPage } from './pages/LogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { useGameStore } from './store/gameStore';
import { AudienceView } from './pages/AudienceView';
import { TeamPortal } from './pages/TeamPortal';
import { WelcomeFlow } from './pages/WelcomeFlow';
import { WinnerCeremony } from './components/WinnerCeremony';

import { motion, AnimatePresence } from 'motion/react';

export const App: React.FC = () => {
  const activeView = useGameStore((state) => state.activeView);
  const appMode = useGameStore((state) => state.appMode);
  const setAppMode = useGameStore((state) => state.setAppMode);
  const status = useGameStore((state) => state.status);

  const [isWelcomeCompleted, setIsWelcomeCompleted] = useState(() => {
    return !!sessionStorage.getItem('riddle_rush_welcome_completed');
  });

  // Handle logout and return to landing page
  useEffect(() => {
    const handleLogout = () => {
      sessionStorage.removeItem('riddle_rush_welcome_completed');
      localStorage.removeItem('riddle_rush_logged_in_team_id');
      setIsWelcomeCompleted(false);
    };
    window.addEventListener('riddle-rush-logout', handleLogout);
    return () => window.removeEventListener('riddle-rush-logout', handleLogout);
  }, []);

  // 1. Cross-tab live synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'riddle_rush_game_state' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          // Set state in Zustand directly
          useGameStore.setState(parsed);
        } catch (err) {
          console.error("Failed to sync storage change", err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 2. Intelligent unified ticking system for both Riddle and Global Event Timer
  useEffect(() => {
    const timer = setInterval(() => {
      const state = useGameStore.getState();
      const isJudge = state.appMode === 'judge';
      const now = Date.now();
      
      // Prevent multi-tab speed double ticking:
      // If this is an audience mode tab, we only tick if the judge tab hasn't announced itself in the last 2.5s.
      const lastJudgeTickStr = localStorage.getItem('last_judge_tick');
      const lastJudgeTick = lastJudgeTickStr ? parseInt(lastJudgeTickStr, 10) : 0;
      const isJudgeActive = now - lastJudgeTick < 2500;

      if (isJudge) {
        localStorage.setItem('last_judge_tick', String(now));
      }

      const shouldTick = isJudge || !isJudgeActive;

      if (shouldTick) {
        if (state.globalTimerIsRunning && state.globalTimerSeconds > 0) {
          state.decrementGlobalTimer();
        }
        if (state.activeRiddle && state.activeRiddleSecondsLeft > 0) {
          state.decrementTimer();
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handle welcome flow completion
  const handleWelcomeComplete = (mode: 'judge' | 'team' | 'audience', selectedTeamId?: string) => {
    setAppMode(mode);
    if (mode === 'team' && selectedTeamId) {
      localStorage.setItem('riddle_rush_logged_in_team_id', selectedTeamId);
    }
    sessionStorage.setItem('riddle_rush_welcome_completed', 'true');
    setIsWelcomeCompleted(true);
  };

  if (!isWelcomeCompleted) {
    return <WelcomeFlow onComplete={handleWelcomeComplete} />;
  }

  // Render Audience View directly without Layout elements if in audience mode
  if (appMode === 'audience') {
    return <AudienceView />;
  }

  // Render Team Portal directly without Layout elements if in team mode
  if (appMode === 'team') {
    return <TeamPortal />;
  }

  // Render content dynamically based on current selected menu item
  const renderViewContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'teams':
        return <TeamManagement />;
      case 'board':
        return <GameBoard />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'riddles':
        return <RiddlePanel />;
      case 'riddle_library':
        return <RiddleLibrary />;
      case 'logs':
        return <LogsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {status === 'ended' && <WinnerCeremony />}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 12, scale: 0.985, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, scale: 0.985, filter: 'blur(3px)' }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          {renderViewContent()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
};

export default App;
