import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Team } from '../types';
import { TeamCard } from '../components/TeamCard';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Mail, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Palette, 
  Search, 
  UserCheck2,
  X,
  AlertCircle
} from 'lucide-react';

const COLORS = [
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ef4444', // Red
  '#14b8a6', // Teal
];

export const TeamManagement: React.FC = () => {
  const { 
    teams, 
    addTeam, 
    updateTeam, 
    deleteTeam, 
    searchQuery,
    currentTurnTeamId
  } = useGameStore();

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // Form Fields
  const [teamName, setTeamName] = useState('');
  const [p1Name, setP1Name] = useState('');
  const [p1Email, setP1Email] = useState('');
  const [p2Name, setP2Name] = useState('');
  const [p2Email, setP2Email] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [formError, setFormError] = useState('');

  // Search filtering
  const filteredTeams = teams.filter((team) => {
    const query = searchQuery.toLowerCase();
    return (
      team.name.toLowerCase().includes(query) ||
      team.participant1.name.toLowerCase().includes(query) ||
      team.participant1.email.toLowerCase().includes(query) ||
      team.participant2.name.toLowerCase().includes(query) ||
      team.participant2.email.toLowerCase().includes(query)
    );
  });

  const resetForm = () => {
    setTeamName('');
    setP1Name('');
    setP1Email('');
    setP2Name('');
    setP2Email('');
    setSelectedColor(COLORS[0]);
    setFormError('');
  };

  const validateEmails = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!teamName.trim() || !p1Name.trim() || !p1Email.trim() || !p2Name.trim() || !p2Email.trim()) {
      setFormError('All fields are mandatory. Please provide all details.');
      return;
    }

    if (!validateEmails(p1Email) || !validateEmails(p2Email)) {
      setFormError('Please enter valid email addresses.');
      return;
    }

    addTeam({
      name: teamName,
      participant1: { name: p1Name, email: p1Email },
      participant2: { name: p2Name, email: p2Email },
      color: selectedColor,
    });

    resetForm();
    setIsRegisterOpen(false);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!editingTeam) return;

    if (!teamName.trim() || !p1Name.trim() || !p1Email.trim() || !p2Name.trim() || !p2Email.trim()) {
      setFormError('All fields are mandatory. Please provide all details.');
      return;
    }

    if (!validateEmails(p1Email) || !validateEmails(p2Email)) {
      setFormError('Please enter valid email addresses.');
      return;
    }

    updateTeam(editingTeam.id, {
      name: teamName,
      participant1: { name: p1Name, email: p1Email },
      participant2: { name: p2Name, email: p2Email },
      color: selectedColor,
    });

    setEditingTeam(null);
    resetForm();
  };

  const openEditModal = (team: Team) => {
    setEditingTeam(team);
    setTeamName(team.name);
    setP1Name(team.participant1.name);
    setP1Email(team.participant1.email);
    setP2Name(team.participant2.name);
    setP2Email(team.participant2.email);
    setSelectedColor(team.color);
    setFormError('');
  };

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 15 } }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5 animate-in fade-in slide-in-from-top-3 duration-500">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Configuration</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Teams Panel
          </h1>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsRegisterOpen(true);
          }}
          id="btn-register-team"
          className="px-5 py-2.5 bg-indigo-600 rounded-lg text-sm font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-150 dark:shadow-none transition-all active:scale-95 cursor-pointer"
        >
          Register Team
        </button>
      </motion.div>

      {/* Grid of Teams Cards */}
      {filteredTeams.length === 0 ? (
        <motion.div variants={itemVariants} className="rounded-2xl border border-dashed border-slate-300 p-16 text-center dark:border-slate-800">
          <AlertCircle className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">No Teams Found</h3>
          <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
            Try resetting your search filter or register a brand-new contestant team to get started.
          </p>
        </motion.div>
      ) : (
        <>
          <motion.div variants={itemVariants} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredTeams.map((team) => {
                const isActiveTurn = team.id === currentTurnTeamId;
                return (
                  <motion.div
                    layout
                    key={team.id}
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                  >
                    <TeamCard
                      team={team}
                      isActiveTurn={isActiveTurn}
                      onEdit={openEditModal}
                      onDelete={(id) => {
                        if (confirm(`Delete team "${team.name}"? This will erase all score logs.`)) {
                          deleteTeam(id);
                        }
                      }}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </>
      )}

      {/* REGISTER / EDIT TEAM DIALOG MODAL */}
      <AnimatePresence>
        {(isRegisterOpen || editingTeam !== null) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl border border-slate-150 dark:bg-slate-900 dark:border-slate-800"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck2 className="h-5 w-5 text-indigo-500" />
                  {editingTeam ? 'Edit Contestant Team' : 'Register Contestant Team'}
                </h3>
                <button
                  onClick={() => {
                    setIsRegisterOpen(false);
                    setEditingTeam(null);
                    resetForm();
                  }}
                  className="text-slate-400 hover:text-slate-500 rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={editingTeam ? handleEdit : handleRegister} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {formError}
                  </div>
                )}

                {/* Team Info */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    id="input-team-name"
                    placeholder="e.g. Cyber Ninjas"
                    className="block w-full rounded-xl border-slate-200 ring-1 ring-slate-200/80 px-4 py-2.5 sm:text-sm dark:bg-slate-800/50 dark:border-slate-700 dark:ring-slate-700 text-slate-900 dark:text-white focus:ring-indigo-500 focus:ring-2 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Grid: Participant 1 & Participant 2 */}
                <div className="grid gap-4 md:grid-cols-2">
                  
                  {/* Participant 1 Info */}
                  <div className="space-y-3 p-4 rounded-xl border border-slate-100 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-800/20">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-500" /> Participant 1
                    </h4>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase">Name</label>
                      <input
                        type="text"
                        value={p1Name}
                        onChange={(e) => setP1Name(e.target.value)}
                        id="input-p1-name"
                        placeholder="Alice Smith"
                        className="block w-full rounded-lg border-slate-200 ring-1 ring-slate-200 px-3 py-2 sm:text-xs dark:bg-slate-800/80 dark:border-slate-700 dark:ring-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase">Email</label>
                      <input
                        type="email"
                        value={p1Email}
                        onChange={(e) => setP1Email(e.target.value)}
                        id="input-p1-email"
                        placeholder="alice@gmail.com"
                        className="block w-full rounded-lg border-slate-200 ring-1 ring-slate-200 px-3 py-2 sm:text-xs dark:bg-slate-800/80 dark:border-slate-700 dark:ring-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Participant 2 Info */}
                  <div className="space-y-3 p-4 rounded-xl border border-slate-100 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-800/20">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-500" /> Participant 2
                    </h4>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase">Name</label>
                      <input
                        type="text"
                        value={p2Name}
                        onChange={(e) => setP2Name(e.target.value)}
                        id="input-p2-name"
                        placeholder="Bob Jones"
                        className="block w-full rounded-lg border-slate-200 ring-1 ring-slate-200 px-3 py-2 sm:text-xs dark:bg-slate-800/80 dark:border-slate-700 dark:ring-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase">Email</label>
                      <input
                        type="email"
                        value={p2Email}
                        onChange={(e) => setP2Email(e.target.value)}
                        id="input-p2-email"
                        placeholder="bob@gmail.com"
                        className="block w-full rounded-lg border-slate-200 ring-1 ring-slate-200 px-3 py-2 sm:text-xs dark:bg-slate-800/80 dark:border-slate-700 dark:ring-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                </div>

                {/* Color Selector */}
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <Palette className="h-4 w-4" /> Pick Team Brand Color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`h-7 w-7 rounded-full shrink-0 border-2 transition-all duration-150 ${
                          selectedColor === color 
                            ? 'border-indigo-600 scale-110 ring-4 ring-indigo-500/20' 
                            : 'border-transparent hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      ></button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegisterOpen(false);
                      setEditingTeam(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-submit-team"
                    className="px-5 py-2.5 bg-indigo-600 rounded-lg text-xs font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-150 dark:shadow-none transition active:scale-95 cursor-pointer"
                  >
                    {editingTeam ? 'Save Changes' : 'Register Now'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
export default TeamManagement;
