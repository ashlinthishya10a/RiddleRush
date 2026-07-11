import React, { useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { Riddle, RiddleDifficulty } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileQuestion, 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  Download, 
  Upload, 
  Check, 
  X, 
  RotateCcw, 
  Cpu, 
  Eye, 
  EyeOff, 
  Tag, 
  Trophy, 
  Flame, 
  BarChart3,
  HelpCircle,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

export const RiddleLibrary: React.FC = () => {
  const { 
    riddles, 
    addRiddle, 
    updateRiddle, 
    deleteRiddle, 
    resetRiddlesUsage, 
    generateAIRiddle, 
    addLog 
  } = useGameStore();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Reveal answers list
  const [revealedRiddles, setRevealedRiddles] = useState<Record<string, boolean>>({});

  // Form State
  const [isEditing, setIsEditing] = useState<string | null>(null); // riddle id or 'new'
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formDifficulty, setFormDifficulty] = useState<RiddleDifficulty>('Medium');
  const [formPoints, setFormPoints] = useState(20);
  const [formCategory, setFormCategory] = useState('Logic');

  // AI Generation State
  const [aiGenDifficulty, setAiGenDifficulty] = useState<RiddleDifficulty>('Medium');
  const [aiGenCategory, setAiGenCategory] = useState('Programming');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiGenSuccess, setAiGenSuccess] = useState(false);
  const [aiDraft, setAiDraft] = useState<{
    question: string;
    answer: string;
    difficulty: RiddleDifficulty;
    points: number;
    category: string;
  } | null>(null);

  // Import/Export State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);

  // Available categories in existing riddles plus some standards
  const allCategories = Array.from(new Set([
    'Logic', 
    'Programming', 
    'Science', 
    'Math', 
    'General Knowledge', 
    ...riddles.map(r => r.category).filter(Boolean)
  ]));

  // Handlers
  const handleOpenNew = () => {
    setIsEditing('new');
    setFormQuestion('');
    setFormAnswer('');
    setFormDifficulty('Medium');
    setFormPoints(20);
    setFormCategory('Logic');
  };

  const handleOpenEdit = (riddle: Riddle) => {
    setIsEditing(riddle.id);
    setFormQuestion(riddle.question);
    setFormAnswer(riddle.answer);
    setFormDifficulty(riddle.difficulty);
    setFormPoints(riddle.points);
    setFormCategory(riddle.category || 'Logic');
  };

  const handleCancelForm = () => {
    setIsEditing(null);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim() || !formAnswer.trim() || !formCategory.trim()) return;

    if (isEditing === 'new') {
      addRiddle({
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        difficulty: formDifficulty,
        points: Number(formPoints) || 20,
        category: formCategory.trim()
      });
      addLog('system', `Added new ${formDifficulty} riddle under "${formCategory}"`);
    } else if (isEditing) {
      updateRiddle(isEditing, {
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        difficulty: formDifficulty,
        points: Number(formPoints) || 20,
        category: formCategory.trim()
      });
      addLog('system', `Edited riddle ID ${isEditing}`);
    }
    setIsEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this riddle from the library?")) {
      deleteRiddle(id);
      addLog('system', `Deleted riddle ID ${id} from the library.`);
    }
  };

  const handleToggleReveal = (id: string) => {
    setRevealedRiddles(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(riddles, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "riddle_library_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addLog('system', 'Exported riddle library as JSON.');
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['id', 'question', 'answer', 'difficulty', 'points', 'category', 'usedInCurrentGame', 'timesAsked', 'timesCorrect', 'timesWrong'];
    const csvRows = [
      headers.join(','),
      ...riddles.map(r => [
        `"${r.id}"`,
        `"${r.question.replace(/"/g, '""')}"`,
        `"${r.answer.replace(/"/g, '""')}"`,
        `"${r.difficulty}"`,
        r.points,
        `"${(r.category || 'Logic').replace(/"/g, '""')}"`,
        r.usedInCurrentGame ? 'TRUE' : 'FALSE',
        r.timesAsked || 0,
        r.timesCorrect || 0,
        r.timesWrong || 0
      ].join(','))
    ];

    const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows.join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "riddle_library_export.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addLog('system', 'Exported riddle library as CSV.');
  };

  // Import JSON/CSV File
  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error("File content is empty");

        if (file.name.endsWith('.json')) {
          const imported = JSON.parse(text);
          if (!Array.isArray(imported)) {
            throw new Error("Invalid format: Top-level JSON must be an array of riddles.");
          }
          
          let importCount = 0;
          imported.forEach((item: any) => {
            if (item.question && item.answer && item.difficulty) {
              addRiddle({
                question: String(item.question),
                answer: String(item.answer),
                difficulty: item.difficulty as RiddleDifficulty,
                points: Number(item.points) || 20,
                category: String(item.category || 'General')
              });
              importCount++;
            }
          });

          addLog('system', `Imported ${importCount} riddles from JSON.`);
          setImportSuccess(true);
          setImportError(null);
          setTimeout(() => setImportSuccess(false), 3000);
        } else if (file.name.endsWith('.csv')) {
          // Simple CSV parser
          const lines = text.split(/\r?\n/);
          if (lines.length < 2) throw new Error("CSV has no data rows.");
          
          let importCount = 0;
          // Skip header row
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Regex to parse comma-separated values with possible enclosing quotes
            const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
            if (matches.length >= 3) {
              const question = matches[1] ? matches[1].replace(/^"|"$/g, '').replace(/""/g, '"') : '';
              const answer = matches[2] ? matches[2].replace(/^"|"$/g, '').replace(/""/g, '"') : '';
              const difficulty = (matches[3] ? matches[3].replace(/^"|"$/g, '') : 'Medium') as RiddleDifficulty;
              const points = matches[4] ? Number(matches[4].replace(/^"|"$/g, '')) || 20 : 20;
              const category = matches[5] ? matches[5].replace(/^"|"$/g, '') : 'General';

              if (question && answer) {
                addRiddle({
                  question,
                  answer,
                  difficulty,
                  points,
                  category
                });
                importCount++;
              }
            }
          }
          addLog('system', `Imported ${importCount} riddles from CSV.`);
          setImportSuccess(true);
          setImportError(null);
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          throw new Error("Unsupported format. Please select a .json or .csv file.");
        }
      } catch (err: any) {
        setImportError(err.message || "Failed to parse file.");
        setTimeout(() => setImportError(null), 5000);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = ''; // clear input
  };

  // AI dynamic simulation generator with Judge Approval workflow
  const handleGenerateAI = () => {
    setIsGenerating(true);
    setAiDraft(null); // Clear previous draft
    addLog('system', `AI Compiler starting dynamic synthesis for ${aiGenDifficulty} under "${aiGenCategory}".`);
    
    setTimeout(() => {
      // Dynamic riddle generation from a robust local pool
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
        },
        {
          question: "I get smaller every time I take a bath. What am I?",
          answer: "A bar of soap",
          points: 10,
          category: "Logic"
        },
        {
          question: "The person who makes me has no need of me; the person who buys me does not use me for themselves; the person who uses me doesn't know they are doing so. What am I?",
          answer: "A Coffin",
          points: 30,
          category: "Logic"
        },
        {
          question: "I go up but never come down. What am I?",
          answer: "Your Age",
          points: 10,
          category: "General Knowledge"
        },
        {
          question: "I have keys but no locks. I have space but no room. You can enter but can't go outside. What am I?",
          answer: "A Keyboard",
          points: 20,
          category: "Programming"
        },
        {
          question: "I run, but have no legs. I have a bed, but never sleep. I have a mouth, but never speak. What am I?",
          answer: "A River",
          points: 20,
          category: "Science"
        }
      ];

      // Filter by difficulty or fallback
      let filtered = pool.filter((p) => {
        const pDiff = p.points <= 10 ? 'Easy' : p.points <= 20 ? 'Medium' : p.points <= 30 ? 'Hard' : 'Special';
        return pDiff === aiGenDifficulty;
      });

      if (aiGenCategory && aiGenCategory !== 'All') {
        const catFiltered = filtered.filter((p) => p.category.toLowerCase() === aiGenCategory.toLowerCase());
        if (catFiltered.length > 0) {
          filtered = catFiltered;
        }
      }

      const template = filtered[Math.floor(Math.random() * filtered.length)] || pool[Math.floor(Math.random() * pool.length)];
      
      const drafted = {
        question: template.question,
        answer: template.answer,
        difficulty: aiGenDifficulty,
        points: aiGenDifficulty === 'Easy' ? 10 : aiGenDifficulty === 'Medium' ? 20 : aiGenDifficulty === 'Hard' ? 30 : 40,
        category: template.category,
      };

      setAiDraft(drafted);
      setIsGenerating(false);
      addLog('system', `AI Riddle dynamic compilation complete. Awaiting Judge approval.`);
    }, 1200);
  };

  const handleApproveDraft = () => {
    if (!aiDraft) return;
    addRiddle(aiDraft);
    addLog('system', `Judge APPROVED and added AI Riddle to active library: "${aiDraft.question.substring(0, 30)}..."`);
    setAiDraft(null);
    setAiGenSuccess(true);
    setTimeout(() => setAiGenSuccess(false), 3000);
  };

  const handleDiscardDraft = () => {
    setAiDraft(null);
    addLog('system', `Judge REJECTED and discarded AI compiled draft.`);
  };

  // Filter & search riddles
  const filteredRiddles = riddles.filter(r => {
    const matchesSearch = 
      r.question.toLowerCase().includes(search.toLowerCase()) || 
      r.answer.toLowerCase().includes(search.toLowerCase()) ||
      (r.category || '').toLowerCase().includes(search.toLowerCase());
      
    const matchesDifficulty = selectedDifficulty === 'All' || r.difficulty === selectedDifficulty;
    const matchesCategory = selectedCategory === 'All' || r.category === selectedCategory;

    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  // Calculate statistics
  const totalRiddles = riddles.length;
  const usedRiddles = riddles.filter(r => r.usedInCurrentGame).length;
  const unusedRiddles = totalRiddles - usedRiddles;
  
  const totalAsked = riddles.reduce((acc, r) => acc + (r.timesAsked || 0), 0);
  const totalCorrect = riddles.reduce((acc, r) => acc + (r.timesCorrect || 0), 0);
  const overallAccuracy = totalAsked > 0 ? Math.round((totalCorrect / totalAsked) * 100) : 0;

  // Render difficulty colors
  const getDiffBadgeColor = (difficulty: RiddleDifficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
      case 'Hard':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      case 'Special':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20';
    }
  };

  return (
    <div id="riddle-library-container" className="space-y-6">
      
      {/* Header Block */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono">Central Repository</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Riddle Library Management
          </h1>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* Export Selector */}
          <button
            onClick={handleExportJSON}
            id="btn-export-json"
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          
          <button
            onClick={handleExportCSV}
            id="btn-export-csv"
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>

          {/* Import Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            id="btn-import-trigger"
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Upload className="h-3.5 w-3.5" /> Import (.json, .csv)
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFileChange}
            accept=".json,.csv"
            className="hidden"
          />

          {/* Add Riddle Button */}
          <button
            onClick={handleOpenNew}
            id="btn-add-riddle-library"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all duration-150 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add New Riddle
          </button>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {importSuccess && (
        <div id="import-success-alert" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 flex items-center gap-2">
          <Check className="h-4 w-4" /> Riddles imported successfully into the local active deck!
        </div>
      )}
      {importError && (
        <div id="import-error-alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 flex items-center gap-2">
          <X className="h-4 w-4" /> Import Failed: {importError}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-100 rounded-2xl dark:bg-slate-900/40 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Library Size</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalRiddles}</p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl dark:bg-slate-800">
            <FileQuestion className="h-5 w-5 text-indigo-500" />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-2xl dark:bg-slate-900/40 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Unused Riddles</p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{unusedRiddles}</p>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-xl dark:bg-emerald-500/10">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block animate-pulse" />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-2xl dark:bg-slate-900/40 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Used in Game</p>
            <p className="text-2xl font-black text-slate-500 dark:text-slate-400 mt-1">{usedRiddles}</p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-xl dark:bg-slate-800">
            <RotateCcw 
              onClick={() => {
                if(confirm("Reset used state on ALL riddles? Unused state prevents repeats.")) {
                  resetRiddlesUsage();
                  addLog('system', 'Reset used status on ALL riddles.');
                }
              }}
              className="h-5 w-5 text-slate-500 hover:text-indigo-500 cursor-pointer transition-colors" 
              title="Reset all to Unused"
            />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-100 rounded-2xl dark:bg-slate-900/40 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Contestant Accuracy</p>
            <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{overallAccuracy}%</p>
          </div>
          <div className="p-2.5 bg-indigo-50 rounded-xl dark:bg-indigo-500/10">
            <BarChart3 className="h-5 w-5 text-indigo-500" />
          </div>
        </div>
      </div>

      {/* Main Panel Content: Filter Bar & Riddle List */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left/Middle Column: Filter & Riddles Library Deck */}
        <div className="xl:col-span-2 space-y-4">
          
          {/* Controls Bar */}
          <div className="p-4 bg-white border border-slate-200/80 rounded-2xl dark:bg-slate-900/50 dark:border-slate-800/80 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search riddles, categories or answers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200/60 rounded-xl text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300"
              />
            </div>

            <div className="flex gap-2 shrink-0">
              {/* Difficulty Dropdown */}
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200/60 rounded-xl text-xs font-bold text-slate-600 focus:outline-none dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 cursor-pointer"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy Only</option>
                <option value="Medium">Medium Only</option>
                <option value="Hard">Hard Only</option>
                <option value="Special">Special Only</option>
              </select>

              {/* Category Dropdown */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200/60 rounded-xl text-xs font-bold text-slate-600 focus:outline-none dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 cursor-pointer"
              >
                <option value="All">All Categories</option>
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Riddle Card list */}
          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            <AnimatePresence mode="popLayout">
              {filteredRiddles.length === 0 ? (
                <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl dark:border-slate-800 bg-white dark:bg-slate-900/20">
                  <HelpCircle className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400">No riddles match your search filter criteria.</p>
                  <p className="text-[11px] text-slate-400 mt-1">Try resetting filters or click "Add New Riddle" above.</p>
                </div>
              ) : (
                filteredRiddles.map((riddle) => {
                  const isRevealed = !!revealedRiddles[riddle.id];
                  const asked = riddle.timesAsked || 0;
                  const correct = riddle.timesCorrect || 0;
                  const rate = asked > 0 ? Math.round((correct / asked) * 100) : 0;

                  return (
                    <motion.div
                      key={riddle.id}
                      layoutId={`riddle-card-${riddle.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow dark:bg-slate-900/40 dark:border-slate-800/80 space-y-3 relative group"
                    >
                      {/* Card Top Line Info */}
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${getDiffBadgeColor(riddle.difficulty)}`}>
                            {riddle.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black border border-slate-100 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 uppercase tracking-wider">
                            {riddle.category || 'General'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-600 font-bold">
                            {riddle.points} pts
                          </span>
                        </div>

                        {/* Status Pillars & Actions */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${riddle.usedInCurrentGame ? 'bg-slate-300 dark:bg-slate-700' : 'bg-emerald-500 animate-pulse'}`} />
                            <span className="text-[10px] font-bold text-slate-500">
                              {riddle.usedInCurrentGame ? 'Used' : 'Available'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleOpenEdit(riddle)}
                              className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded transition cursor-pointer"
                              title="Edit Riddle"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(riddle.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition cursor-pointer"
                              title="Delete Riddle"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Question Content */}
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-relaxed pr-8">
                        {riddle.question}
                      </p>

                      {/* Reveal Answer Zone */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                        <button
                          onClick={() => handleToggleReveal(riddle.id)}
                          className="text-[11px] font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {isRevealed ? 'Hide Answer' : 'Show Answer'}
                        </button>

                        {/* Accuracy Stats Display */}
                        <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5 font-mono">
                          Asked: {asked} | Acc: <span className={rate >= 70 ? 'text-emerald-500' : rate >= 40 ? 'text-amber-500' : asked > 0 ? 'text-rose-500' : 'text-slate-400'}>{rate}%</span>
                        </span>
                      </div>

                      {isRevealed && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-2 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-300"
                        >
                          <span className="text-[9px] uppercase tracking-wider text-indigo-500 block mb-0.5">Answer</span>
                          {riddle.answer}
                        </motion.div>
                      )}

                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: AI Generator Block */}
        <div className="space-y-6">

          {/* AI Generator Simulator Block */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl dark:bg-slate-900/40 dark:border-slate-800/80 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Cpu className="h-5 w-5 text-indigo-500" />
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">AI Riddle Compiler</h3>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Dynamically synthesize new cryptographic and logical puzzles matched to specific difficulty algorithms using automated local AI generator profiles.
            </p>

            <div className="space-y-3 pt-1 text-xs">
              <div className="space-y-1">
                <label className="font-extrabold text-slate-600 dark:text-slate-400 block">Target Difficulty</label>
                <div className="flex gap-1.5">
                  {(['Easy', 'Medium', 'Hard', 'Special'] as RiddleDifficulty[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setAiGenDifficulty(diff)}
                      className={`flex-1 py-1.5 font-bold rounded-lg border text-[10px] uppercase transition cursor-pointer ${
                        aiGenDifficulty === diff
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                          : 'bg-slate-50 border-slate-200/50 text-slate-500 dark:bg-slate-950 dark:border-slate-800'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-extrabold text-slate-600 dark:text-slate-400 block">AI Category Domain</label>
                <select
                  value={aiGenCategory}
                  onChange={(e) => setAiGenCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 font-semibold"
                >
                  <option value="Programming">Programming & Turing</option>
                  <option value="Logic">Logic & Paradoxes</option>
                  <option value="Math">Math & Fibonacci</option>
                  <option value="Science">Science & Quantum</option>
                  <option value="General Knowledge">General & Riddles</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleGenerateAI}
                disabled={isGenerating}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-extrabold rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shadow-md animate-pulse"
              >
                {isGenerating ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    AI Compiling Riddle...
                  </>
                ) : (
                  <>
                    <Cpu className="h-4 w-4" /> Synthesize Riddle Now
                  </>
                )}
              </button>

              {aiGenSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold rounded-xl dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 text-center flex items-center justify-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5 animate-bounce" /> Riddle added to local active pool!
                </motion.div>
              )}

              {/* Judge Approval Block for AI Compiled Riddle */}
              <AnimatePresence>
                {aiDraft && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 p-4 border border-dashed border-amber-300 dark:border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/10 rounded-2xl space-y-3.5 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-amber-200/50 dark:border-amber-800/40 pb-2">
                      <span className="text-[10px] uppercase font-black tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Cpu className="h-3.5 w-3.5 text-amber-500 animate-bounce" /> Proposed AI Draft
                      </span>
                      <span className="text-[9px] uppercase font-bold text-slate-400">
                        {aiDraft.difficulty} | {aiDraft.points} pts
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        <span className="text-[9px] uppercase text-slate-400 block font-black">Question</span>
                        {aiDraft.question}
                      </div>
                      <div className="text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/25 px-2 py-1.5 rounded-lg border border-indigo-100/50 dark:border-indigo-900/20">
                        <span className="text-[9px] uppercase text-indigo-400 block font-black">Expected Answer</span>
                        {aiDraft.answer}
                      </div>
                    </div>

                    <div className="bg-slate-950/5 p-2 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800 leading-normal">
                      <strong>Judge Action Required:</strong> Do you approve adding this compiled dynamic puzzle to the active Tournament Library?
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleDiscardDraft}
                        className="py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold text-[10px] uppercase rounded-xl transition flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                      >
                        <ThumbsDown className="h-3.5 w-3.5 text-slate-500" /> Discard
                      </button>
                      <button
                        type="button"
                        onClick={handleApproveDraft}
                        className="py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] uppercase rounded-xl shadow transition flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" /> Approve & Add
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>

      {/* Dynamic Add/Edit Riddle Modal */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            key="add-edit-riddle-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg p-6 bg-white border border-slate-200 rounded-2xl dark:bg-slate-900 dark:border-slate-800 space-y-4 shadow-2xl relative overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Tag className="h-4 w-4 text-indigo-500" />
                  {isEditing === 'new' ? 'Register New Riddle' : 'Update Existing Riddle'}
                </h3>
                <button 
                  onClick={handleCancelForm} 
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
                {/* Question */}
                <div className="space-y-1.5">
                  <label className="font-extrabold text-slate-600 dark:text-slate-400 block">Riddle Question</label>
                  <textarea
                    rows={4}
                    required
                    value={formQuestion}
                    onChange={(e) => setFormQuestion(e.target.value)}
                    placeholder="Enter the riddle puzzle question here..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300"
                  />
                </div>

                {/* Answer */}
                <div className="space-y-1.5">
                  <label className="font-extrabold text-slate-600 dark:text-slate-400 block">Expected Answer</label>
                  <input
                    type="text"
                    required
                    value={formAnswer}
                    onChange={(e) => setFormAnswer(e.target.value)}
                    placeholder="Provide the correct solution..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300"
                  />
                </div>

                {/* Grid Fields */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-extrabold text-slate-600 dark:text-slate-400 block">Difficulty</label>
                    <select
                      value={formDifficulty}
                      onChange={(e) => {
                        const val = e.target.value as RiddleDifficulty;
                        setFormDifficulty(val);
                        // Autoconfigure points based on standard rules
                        setFormPoints(val === 'Easy' ? 10 : val === 'Medium' ? 20 : val === 'Hard' ? 30 : 40);
                      }}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 font-semibold"
                    >
                      <option value="Easy">Easy (10 pts)</option>
                      <option value="Medium">Medium (20 pts)</option>
                      <option value="Hard">Hard (30 pts)</option>
                      <option value="Special">Special (40 pts)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-extrabold text-slate-600 dark:text-slate-400 block">Category</label>
                    <input
                      type="text"
                      required
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      placeholder="e.g. Science, Programming"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleCancelForm}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition text-xs cursor-pointer dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-xs cursor-pointer"
                  >
                    {isEditing === 'new' ? 'Register' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default RiddleLibrary;
