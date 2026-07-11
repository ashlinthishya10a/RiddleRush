import React from 'react';
import { Team } from '../types';
import { 
  User, 
  Mail, 
  Edit3, 
  Trash2, 
  Trophy, 
  Target, 
  ChevronRight,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface TeamCardProps {
  team: Team;
  isActiveTurn: boolean;
  onEdit: (team: Team) => void;
  onDelete: (id: string) => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({ 
  team, 
  isActiveTurn, 
  onEdit, 
  onDelete 
}) => {
  const successRate = team.riddlesAttempted > 0 
    ? Math.round((team.riddlesCorrect / team.riddlesAttempted) * 100) 
    : 0;

  return (
    <div 
      className={`relative group rounded-2xl border bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.01] overflow-hidden ${
        isActiveTurn 
          ? 'border-indigo-500 ring-2 ring-indigo-500/10 dark:ring-indigo-500/20' 
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Brand Color Top Indicator bar */}
      <div className="h-2 w-full transition-all duration-300" style={{ backgroundColor: team.color }} />

      <div className="p-6 space-y-5">
        {/* Header: Team Name & Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {team.name}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              ID: {team.id}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {isActiveTurn && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 ring-1 ring-indigo-500/20 animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                Active Turn
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 uppercase dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
              Cell {team.currentPosition}
            </span>
          </div>
        </div>

        {/* Stats Grid: Bento-style stats preview */}
        <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60">
          <div className="text-center">
            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Score</p>
            <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{team.score} <span className="text-[10px] font-medium text-slate-400">pts</span></p>
          </div>
          <div className="text-center border-x border-slate-100 dark:border-slate-800">
            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Riddles</p>
            <p className="text-base font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {team.riddlesCorrect}<span className="text-xs font-normal text-slate-400">/{team.riddlesAttempted}</span>
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Accuracy</p>
            <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{successRate}%</p>
          </div>
        </div>

        {/* Members Section */}
        <div className="space-y-3.5 pt-1.5">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contestants</p>
          
          <div className="space-y-3">
            {/* Member 1 */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-800 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400">
                <User className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
                  {team.participant1.name}
                </p>
                <p className="text-[10px] font-medium text-slate-400 truncate flex items-center gap-1 mt-0.5 leading-none">
                  <Mail className="h-2.5 w-2.5 shrink-0" /> {team.participant1.email}
                </p>
              </div>
            </div>

            {/* Member 2 */}
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-800 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400">
                <User className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
                  {team.participant2.name}
                </p>
                <p className="text-[10px] font-medium text-slate-400 truncate flex items-center gap-1 mt-0.5 leading-none">
                  <Mail className="h-2.5 w-2.5 shrink-0" /> {team.participant2.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions & precision badges */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
              <CheckCircle2 className="h-2.5 w-2.5" /> {team.riddlesCorrect} OK
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.5 rounded">
              <XCircle className="h-2.5 w-2.5" /> {team.riddlesWrong} ERR
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onEdit(team)}
              id={`btn-edit-team-${team.id}`}
              className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Edit Team Details"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(team.id)}
              id={`btn-delete-team-${team.id}`}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Delete Team"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
