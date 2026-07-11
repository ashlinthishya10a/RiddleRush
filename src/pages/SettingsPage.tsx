import React from 'react';
import { useGameStore } from '../store/gameStore';
import { motion } from 'motion/react';
import { 
  Settings, 
  RefreshCw, 
  FileText, 
  Volume2, 
  HelpCircle, 
  UserCheck2,
  AlertTriangle,
  Play
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, teams, addTeam, resetGame, addLog } = useGameStore();
  const [seedSuccess, setSeedSuccess] = React.useState(false);

  const handleSeedMockData = () => {
    // Add default teams to state if they don't already exist
    const defaultMockTeams = [
      {
        name: 'Quantum Hackers',
        participant1: { name: 'Luke Skywalker', email: 'luke@tatooine.com' },
        participant2: { name: 'Leia Organa', email: 'leia@alderaan.com' },
        color: '#f59e0b',
      },
      {
        name: 'Turing Machines',
        participant1: { name: 'Alan Turing', email: 'alan@bletchley.org' },
        participant2: { name: 'Joan Clarke', email: 'joan@bletchley.org' },
        color: '#10b981',
      }
    ];

    let addedAny = false;
    defaultMockTeams.forEach((team) => {
      // Avoid duplicate team names
      if (!teams.some(t => t.name === team.name)) {
        addTeam(team);
        addedAny = true;
      }
    });

    if (addedAny) {
      addLog('system', 'Seeded supplementary competitor teams.');
    }
    setSeedSuccess(true);
    setTimeout(() => setSeedSuccess(false), 4000);
  };

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">System Setup</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            System Settings
          </h1>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: General Configuration */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 space-y-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Settings className="h-5 w-5 text-indigo-500" /> Platform Configuration
          </h2>

          {/* Seed demo competitors */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Competitor Seeding</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Instantly register supplementary high-performance mock competitor teams into your active local tournament deck.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleSeedMockData}
                id="btn-seed-competitors"
                className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer"
              >
                Seed Competitor Teams
              </button>
              {seedSuccess && (
                <span id="seeding-success-indicator" className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 animate-pulse">
                  ✓ Seeded successfully!
                </span>
              )}
            </div>
          </div>

          {/* Theme custom selector */}
          <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Visual Theme Mode</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Select your prefered visual presentation layout mode. Class-based dark theme support is fully configured.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                  theme === 'light'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-600 dark:bg-indigo-500/10'
                    : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                }`}
              >
                Light Theme
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-600 dark:bg-indigo-500/10'
                    : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                }`}
              >
                Dark Theme
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Platform Rules Specifications & Info */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50 space-y-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <FileText className="h-5 w-5 text-indigo-500" /> Game Rules Specification
          </h2>

          <div className="space-y-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl dark:bg-indigo-500/[0.02] dark:border-indigo-500/10">
              <h4 className="font-extrabold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <Play className="h-4 w-4 text-indigo-600 fill-indigo-600 stroke-none" /> Digital Serpente Board Path
              </h4>
              <p>
                The game board comprises 24 numbered cells arrayed in an alternating serpentine snake path. When dice rolls occur, tokens glide across columns and reverse direction on alternate rows dynamically.
              </p>
            </div>

            <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl">
              <h4 className="font-extrabold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Forced Riddle Rule (3 turns)
              </h4>
              <p>
                To avoid infinite stall zones on Normal path cells, any contestant completing 3 consecutive non-riddle turns is immediately sucked into a forced random vortex Special Riddle challenge. Penalty structures are fully simulated.
              </p>
            </div>

            <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-xl">
              <h4 className="font-extrabold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-purple-500" /> Integrated Web Audio Synth
              </h4>
              <p>
                When rolling the physical 3D dice, a secure browser Web Audio API oscillator plays physical click sound wave bleeps and success dings. Safe and clean fallback behavior is activated natively.
              </p>
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
};
export default SettingsPage;
