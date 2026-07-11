import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { ViewType } from '../../types';
import { 
  LayoutDashboard, 
  Users, 
  Gamepad2, 
  Trophy, 
  FileQuestion, 
  BookOpen,
  Terminal, 
  Settings, 
  Sparkles,
  HelpCircle
} from 'lucide-react';

interface SidebarItem {
  name: string;
  view: ViewType;
  icon: React.ElementType;
}

export const Sidebar: React.FC = () => {
  const activeView = useGameStore((state) => state.activeView);
  const setActiveView = useGameStore((state) => state.setActiveView);

  const menuItems: SidebarItem[] = [
    { name: 'Dashboard', view: 'dashboard', icon: LayoutDashboard },
    { name: 'Teams', view: 'teams', icon: Users },
    { name: 'Game Board', view: 'board', icon: Gamepad2 },
    { name: 'Leaderboard', view: 'leaderboard', icon: Trophy },
    { name: 'Riddle Control', view: 'riddles', icon: FileQuestion },
    { name: 'Riddle Library', view: 'riddle_library', icon: BookOpen },
    { name: 'System Logs', view: 'logs', icon: Terminal },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full shrink-0 dark:bg-slate-900 dark:border-slate-800">
      
      {/* Brand Identity */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
          <Sparkles className="h-4.5 w-4.5 text-white" />
        </div>
        <span className="font-bold tracking-tight text-slate-900 dark:text-slate-50 text-sm">RIDDLE RUSH</span>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const isActive = activeView === item.view;
          const IconComponent = item.icon;

          return (
            <button
              key={item.view}
              id={`sidebar-item-${item.view}`}
              onClick={() => setActiveView(item.view)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-500/10 dark:text-indigo-400'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <IconComponent className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer / System Settings */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/80">
        <button
          onClick={() => setActiveView('settings')}
          id="sidebar-item-settings"
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer ${
            activeView === 'settings'
              ? 'bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-500/10 dark:text-indigo-400'
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200 font-medium'
          }`}
        >
          <Settings className="h-4 w-4 text-slate-400 shrink-0" />
          <span>Settings</span>
        </button>
      </div>

    </aside>
  );
};
export default Sidebar;
