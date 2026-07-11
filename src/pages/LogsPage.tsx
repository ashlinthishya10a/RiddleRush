import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { ActivityLog } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Trash2, 
  Download, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Dices, 
  Navigation,
  RefreshCw,
  Clock,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Hash
} from 'lucide-react';

export const LogsPage: React.FC = () => {
  const { logs, searchQuery, setSearchQuery } = useGameStore();
  const [selectedType, setSelectedType] = useState<string>('all');

  // Local state to reset store logs or mock wipe
  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear system telemetry logs?")) {
      useGameStore.setState({
        logs: [
          {
            id: `log_wipe_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            type: 'system',
            message: 'System telemetry timeline manually cleared by the Head Judge.'
          }
        ]
      });
    }
  };

  // Export as Mock JSON download
  const handleExportLogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `riddle_rush_telemetry_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      alert("Failed to export telemetry logs.");
    }
  };

  // Live calculation of event types for quick stats counter
  const rollCount = logs.filter(l => l.type === 'roll').length;
  const moveCount = logs.filter(l => l.type === 'move').length;
  const correctCount = logs.filter(l => l.type === 'correct').length;
  const wrongCount = logs.filter(l => l.type === 'wrong').length;
  const forcedCount = logs.filter(l => l.type === 'forced_riddle').length;

  // Filtering logic
  const filteredLogs = logs.filter((log) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = log.message.toLowerCase().includes(query) || (log.teamName && log.teamName.toLowerCase().includes(query));
    
    if (selectedType === 'all') return matchesSearch;
    return matchesSearch && log.type === selectedType;
  });

  const getLogIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'correct':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'wrong':
        return <XCircle className="h-4 w-4 text-rose-500" />;
      case 'forced_riddle':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'roll':
        return <Dices className="h-4 w-4 text-blue-500" />;
      case 'move':
        return <Navigation className="h-4 w-4 text-indigo-500" />;
      case 'skip':
        return <HelpCircle className="h-4 w-4 text-slate-400" />;
      default:
        return <Terminal className="h-4 w-4 text-slate-500" />;
    }
  };

  const getLogBg = (type: ActivityLog['type']) => {
    switch (type) {
      case 'correct': return 'bg-emerald-500/10 border-emerald-500/20';
      case 'wrong': return 'bg-rose-500/10 border-rose-500/20';
      case 'forced_riddle': return 'bg-amber-500/10 border-amber-500/20';
      case 'roll': return 'bg-blue-500/10 border-blue-500/20';
      case 'move': return 'bg-indigo-500/10 border-indigo-500/20';
      case 'skip': return 'bg-slate-500/10 border-slate-500/20';
      default: return 'bg-slate-500/10 border-slate-500/20';
    }
  };

  const getLogTextColor = (type: ActivityLog['type']) => {
    switch (type) {
      case 'correct': return 'text-emerald-700 dark:text-emerald-400';
      case 'wrong': return 'text-rose-700 dark:text-rose-400';
      case 'forced_riddle': return 'text-amber-700 dark:text-amber-400';
      case 'roll': return 'text-blue-700 dark:text-blue-400';
      case 'move': return 'text-indigo-700 dark:text-indigo-400';
      default: return 'text-slate-700 dark:text-slate-300';
    }
  };

  // Motion variants for container and timeline entries
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 150, damping: 15 } }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      
      {/* Upper Status Welcome Banner */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Session Audit Trail</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            System Telemetry Logs
          </h1>
        </div>

        {/* Global Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportLogs}
            id="btn-export-logs"
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Telemetry</span>
          </button>
          <button
            onClick={handleClearLogs}
            id="btn-clear-logs"
            className="px-4 py-2 bg-rose-600 rounded-lg text-xs font-semibold text-white hover:bg-rose-700 shadow-lg shadow-rose-100 dark:shadow-none transition active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Wipe Timeline</span>
          </button>
        </div>
      </motion.div>

      {/* Quick Statistics Counters */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
            <Dices className="h-4 w-4 text-blue-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider leading-none">Dice Rolls</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-200 leading-none block mt-1">{rollCount}</span>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center shrink-0">
            <Navigation className="h-4 w-4 text-indigo-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider leading-none">Moves Made</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-200 leading-none block mt-1">{moveCount}</span>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider leading-none">Correct Solves</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-200 leading-none block mt-1">{correctCount}</span>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center shrink-0">
            <XCircle className="h-4 w-4 text-rose-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider leading-none">Wrong Solves</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-200 leading-none block mt-1">{wrongCount}</span>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="h-8 w-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider leading-none">Forced Vortices</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-200 leading-none block mt-1">{forcedCount}</span>
          </div>
        </div>
      </motion.div>

      {/* Filter and View layout */}
      <motion.div variants={itemVariants} className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden dark:border-slate-800/80 dark:bg-slate-900/50">
        
        {/* Upper Search bar */}
        <div className="p-4 border-b border-slate-150 dark:border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              id="input-log-search"
              placeholder="Search team name, event parameters or status messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1 shrink-0">
            <Hash className="h-3.5 w-3.5 text-slate-400" /> Total {logs.length} telemetry units
          </span>
        </div>

        {/* Filters bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/20 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mr-2 shrink-0">
            <Filter className="h-3 w-3" /> filter:
          </span>
          {[
            { id: 'all', label: 'All Events' },
            { id: 'roll', label: 'Dice Rolls' },
            { id: 'move', label: 'Movement' },
            { id: 'correct', label: 'Correct' },
            { id: 'wrong', label: 'Wrong / Penalties' },
            { id: 'forced_riddle', label: 'Vortex Forced' },
            { id: 'system', label: 'System notices' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                selectedType === tab.id
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Timeline body with standard robust container height for scrolling */}
        <div className="p-6 max-h-[580px] overflow-y-auto custom-scrollbar bg-slate-50/10 dark:bg-slate-950/10">
          {filteredLogs.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                <Terminal className="h-5 w-5 text-slate-400 stroke-1" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No Match Found</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
                  No active game events match the active search constraints or type filters in this session.
                </p>
              </div>
            </div>
          ) : (
            <div className="flow-root">
              <ul className="-mb-8">
                <AnimatePresence initial={false}>
                  {filteredLogs.map((log, logIdx) => {
                    const isLast = logIdx === filteredLogs.length - 1;
                    return (
                      <motion.li 
                        key={log.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="relative pb-8">
                          {/* Beautiful line segment connecting items */}
                          {!isLast && (
                            <span 
                              className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-800/80" 
                              aria-hidden="true" 
                            />
                          )}
                          
                          <div className="relative flex space-x-4">
                            <div>
                              <span className={`flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm ${getLogBg(log.type)}`}>
                                {getLogIcon(log.type)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5">
                              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                {log.teamName && (
                                  <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-150 dark:border-indigo-500/25 px-1.5 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-400 mr-2 leading-none uppercase">
                                    {log.teamName}
                                  </span>
                                )}
                                <span className={getLogTextColor(log.type)}>
                                  {log.message}
                                </span>
                              </div>
                              
                              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-2 leading-none font-mono">
                                <Clock className="h-3 w-3" />
                                <span>Logged at {log.timestamp}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
          )}
        </div>

      </motion.div>
    </motion.div>
  );
};
export default LogsPage;
