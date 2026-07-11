import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ShieldCheck, 
  Gamepad2, 
  Tv, 
  ArrowRight, 
  Lock, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  CheckCircle2, 
  Trophy, 
  Activity, 
  Library, 
  HelpCircle,
  Clock,
  Layers,
  Database,
  Dices,
  Volume2,
  VolumeX
} from 'lucide-react';

interface WelcomeFlowProps {
  onComplete: (mode: 'judge' | 'team' | 'audience', selectedTeamId?: string) => void;
}

type FlowState = 
  | 'opening'
  | 'splash' 
  | 'landing' 
  | 'role-selection' 
  | 'login-judge' 
  | 'login-team' 
  | 'loading-judge' 
  | 'loading-team' 
  | 'loading-audience';

export const WelcomeFlow: React.FC<WelcomeFlowProps> = ({ onComplete }) => {
  const [flowState, setFlowState] = useState<FlowState>('opening');
  const teams = useGameStore((state) => state.teams);
  
  // Opening Animation States
  const [isZooming, setIsZooming] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthNodesRef = useRef<any[]>([]);

  
  // Login Form States
  const [judgePassword, setJudgePassword] = useState('');
  const [showJudgePassword, setShowJudgePassword] = useState(false);
  const [judgeRemember, setJudgeRemember] = useState(true);
  const [judgeError, setJudgeError] = useState('');
  
  const [teamIdInput, setTeamIdInput] = useState('');
  const [teamRemember, setTeamRemember] = useState(true);
  const [teamError, setTeamError] = useState('');
  
  // Loading Text Simulation States
  const [loaderProgress, setLoaderProgress] = useState(0);
  const [loaderStep, setLoaderStep] = useState(0);

  // Stats Counters
  const [activeEvents, setActiveEvents] = useState(0);
  const [totalPlayers, setTotalPlayers] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);

  // Sound placeholder triggers
  const playSound = (type: 'click' | 'success' | 'transition') => {
    try {
      console.log(`[Sound Placeholder] Play sound: ${type}`);
    } catch (e) {}
  };

  // Web Audio Synthesizer for high-end atmospheric sound pad hum (Soft music placeholder)
  const startAmbientMusic = () => {
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      setIsMusicPlaying(true);
      return;
    }
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;
      
      // Warm pad oscillator 1 (130.81 Hz - C3)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(130.81, ctx.currentTime);
      
      // Warm pad oscillator 2 (196.00 Hz - G3, perfect fifth for harmony)
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(196.00, ctx.currentTime);

      // Main gain node
      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0.04, ctx.currentTime);

      // Lowpass filter to ensure deep warmth
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, ctx.currentTime);

      osc1.connect(mainGain);
      osc2.connect(mainGain);
      mainGain.connect(filter);
      filter.connect(ctx.destination);

      osc1.start();
      osc2.start();

      synthNodesRef.current = [osc1, osc2, mainGain, filter];
      setIsMusicPlaying(true);
    } catch (e) {
      console.warn('Synth failed to start', e);
    }
  };

  const stopAmbientMusic = () => {
    try {
      synthNodesRef.current.forEach(node => {
        try { node.stop(); } catch (err) {}
      });
      synthNodesRef.current = [];
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setIsMusicPlaying(false);
    } catch (e) {}
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      stopAmbientMusic();
    } else {
      startAmbientMusic();
    }
  };

  // Attempt automatic start on user interaction (to bypass browser autoplay blocks)
  useEffect(() => {
    const handleUserInteraction = () => {
      if (flowState === 'opening' && !audioCtxRef.current) {
        startAmbientMusic();
      }
    };
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    return () => {
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
    };
  }, [flowState]);

  // Clean up audio when leaving opening screen
  useEffect(() => {
    if (flowState !== 'opening') {
      stopAmbientMusic();
    }
    return () => stopAmbientMusic();
  }, [flowState]);

  // Stats counts upward animation on Landing page
  useEffect(() => {
    if (flowState === 'landing') {
      const interval = setInterval(() => {
        setActiveEvents(prev => (prev < 1420 ? prev + 35 : 1420));
        setTotalPlayers(prev => (prev < 24800 ? prev + 580 : 24800));
        setQuestionsAnswered(prev => (prev < 184500 ? prev + 3900 : 184500));
      }, 30);
      return () => clearInterval(interval);
    }
  }, [flowState]);

  // 3. Loading experience sequence for consoles
  useEffect(() => {
    if (flowState === 'loading-judge' || flowState === 'loading-team' || flowState === 'loading-audience') {
      setLoaderProgress(0);
      setLoaderStep(0);
      
      const interval = setInterval(() => {
        setLoaderProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 1.5;
        });
      }, 25);

      const stepInterval = setInterval(() => {
        setLoaderStep(prev => {
          if (prev >= 4) {
            clearInterval(stepInterval);
            return 4;
          }
          return prev + 1;
        });
      }, 500);

      return () => {
        clearInterval(interval);
        clearInterval(stepInterval);
      };
    }
  }, [flowState]);

  // Loading completion callback
  useEffect(() => {
    if (loaderProgress >= 100) {
      const timer = setTimeout(() => {
        playSound('success');
        if (flowState === 'loading-judge') {
          onComplete('judge');
        } else if (flowState === 'loading-team') {
          const matchedTeam = teams.find(t => t.id.toLowerCase() === teamIdInput.trim().toLowerCase());
          onComplete('team', matchedTeam?.id);
        } else if (flowState === 'loading-audience') {
          onComplete('audience');
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [loaderProgress, flowState, onComplete, teams, teamIdInput]);

  // Handle Logins
  const handleJudgeLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    const cleanPass = judgePassword.trim().toLowerCase();
    if (cleanPass === 'admin' || cleanPass === 'riddle') {
      setJudgeError('');
      setFlowState('loading-judge');
    } else {
      setJudgeError('Access Denied. Please enter a valid authorization key ("admin" or "riddle").');
    }
  };

  const handleTeamLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    const cleanId = teamIdInput.trim().toLowerCase();
    const matched = teams.find(t => t.id.toLowerCase() === cleanId);
    
    if (matched) {
      setTeamError('');
      setFlowState('loading-team');
    } else {
      setTeamError('ID not found. Verify your Team Access Code with the Judge.');
    }
  };

  // Card Tilt Mouse effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const xPercent = (x / rect.width - 0.5) * 15;
    const yPercent = (y / rect.height - 0.5) * -15;

    card.style.setProperty('--x-rotation', `${yPercent}deg`);
    card.style.setProperty('--y-rotation', `${xPercent}deg`);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.setProperty('--x-rotation', '0deg');
    card.style.setProperty('--y-rotation', '0deg');
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500/30">
      
      {/* BACKGROUND AMBIENCE */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.08),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.05),transparent_40%)]" />
        
        {/* Cinematic grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_80%,transparent_100%)]" />

        {/* Dynamic moving light spots */}
        <motion.div 
          animate={{ x: [0, 80, -40, 0], y: [0, -60, 40, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px]" 
        />
        <motion.div 
          animate={{ x: [0, -90, 60, 0], y: [0, 50, -50, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-pink-500/4 blur-[130px]" 
        />
      </div>

      <AnimatePresence mode="wait">
        
        {/* =======================================
            1. OPENING ANIMATION (CINEMATIC)
            ======================================= */}
        {flowState === 'opening' && (
          <motion.div
            key="opening-animation"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              background: [
                'radial-gradient(circle at center, #020617 0%, #020617 100%)',
                'radial-gradient(circle at center, #090514 0%, #020617 100%)',
                'radial-gradient(circle at center, #050a15 0%, #020617 100%)',
                'radial-gradient(circle at center, #020617 0%, #020617 100%)'
              ]
            }}
            exit={{ opacity: 0, filter: 'blur(15px)' }}
            transition={{ 
              opacity: { duration: 0.8 },
              background: { duration: 15, repeat: Infinity, ease: 'linear' }
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 overflow-hidden select-none"
          >
            {/* Tiny Floating Particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {Array.from({ length: 45 }).map((_, i) => {
                const left = Math.random() * 100;
                const size = Math.random() * 3 + 1;
                const delay = Math.random() * 5;
                const duration = 10 + Math.random() * 15;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: '100vh', x: 0 }}
                    animate={{
                      opacity: [0, 0.6, 0.6, 0],
                      y: ['105vh', '-10vh'],
                      x: [0, (Math.random() - 0.5) * 60]
                    }}
                    transition={{
                      duration: duration,
                      repeat: Infinity,
                      delay: delay,
                      ease: 'linear'
                    }}
                    className="absolute rounded-full"
                    style={{
                      left: `${left}%`,
                      width: `${size}px`,
                      height: `${size}px`,
                      backgroundColor: i % 2 === 0 ? '#6366f1' : '#ec4899',
                      boxShadow: `0 0 10px ${i % 2 === 0 ? '#6366f1' : '#ec4899'}`
                    }}
                  />
                );
              })}
            </div>

            {/* Glowing 3D Rotating Dice */}
            <div className="relative mb-12 w-48 h-48 flex items-center justify-center z-10">
              <motion.div
                animate={isZooming ? {
                  scale: 14,
                  rotate: 480,
                  opacity: 0,
                  transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] }
                } : {
                  rotate: 360,
                  y: [0, -10, 0],
                }}
                transition={isZooming ? {} : {
                  rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                  y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                }}
                className="relative flex items-center justify-center"
                style={{ willChange: 'transform, opacity' }}
              >
                {/* Vibrant Backglows */}
                <div className="absolute inset-0 bg-indigo-500/25 rounded-3xl blur-2xl animate-pulse" style={{ transform: 'scale(1.2)' }} />
                <div className="absolute inset-0 bg-pink-500/15 rounded-3xl blur-3xl animate-pulse delay-500" style={{ transform: 'scale(1.5)' }} />
                
                {/* Futuristic Glassmorphic Dice Face Container */}
                <div className="w-24 h-24 bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 border border-indigo-500/40 rounded-[28px] shadow-[0_0_40px_rgba(99,102,241,0.35)] flex items-center justify-center backdrop-blur-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                  
                  {/* Glowing 5-dot configuration */}
                  <div className="grid grid-cols-3 gap-3.5 p-4.5 w-full h-full justify-items-center items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                    <div className="w-2.5 h-2.5 rounded-full opacity-0" />
                    <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                    
                    <div className="w-2.5 h-2.5 rounded-full opacity-0" />
                    <div className="w-3.5 h-3.5 rounded-full bg-indigo-400 shadow-[0_0_12px_#6366f1]" />
                    <div className="w-2.5 h-2.5 rounded-full opacity-0" />
                    
                    <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                    <div className="w-2.5 h-2.5 rounded-full opacity-0" />
                    <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Title & Subtitle Wrapper with Smooth Zoom-Out Fade */}
            <motion.div
              animate={isZooming ? { opacity: 0, y: -45, filter: 'blur(12px)' } : { opacity: 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 mb-16 text-center z-10"
              style={{ willChange: 'transform, opacity, filter' }}
            >
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.1,
                      delayChildren: 0.6
                    }
                  }
                }}
                className="flex items-center justify-center gap-1 sm:gap-2 select-none"
              >
                {Array.from("RIDDLE RUSH").map((char, index) => {
                  if (char === ' ') {
                    return <span key={index} className="w-4 sm:w-8" />;
                  }
                  return (
                    <motion.span
                      key={index}
                      variants={{
                        hidden: { opacity: 0, y: 30, filter: 'blur(4px)', scale: 0.8 },
                        visible: { 
                          opacity: 1, 
                          y: 0, 
                          filter: 'blur(0px)',
                          scale: 1,
                          transition: { type: 'spring', stiffness: 120, damping: 12 } 
                        }
                      }}
                      className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-300 drop-shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </motion.div>

              {/* Subtitle: Professional Live Event Platform */}
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.0, duration: 0.8 }}
                className="text-xs sm:text-sm tracking-[0.25em] font-black uppercase text-indigo-400 font-mono text-center max-w-md mx-auto drop-shadow-[0_0_8px_rgba(99,102,241,0.2)]"
              >
                Professional Live Event Platform
              </motion.p>
            </motion.div>

            {/* Huge Enter Arena Button & Controls */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isZooming ? { opacity: 0, y: 45, filter: 'blur(12px)' } : { opacity: 1, y: 0 }}
              transition={isZooming ? { duration: 1.0, ease: [0.16, 1, 0.3, 1] } : { delay: 2.8, duration: 0.8, type: 'spring' }}
              className="z-10 flex flex-col items-center gap-4"
              style={{ willChange: 'transform, opacity, filter' }}
            >
              <button
                onClick={() => {
                  playSound('transition');
                  setIsZooming(true);
                  setTimeout(() => {
                    setFlowState('landing');
                  }, 1200);
                }}
                className="px-10 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-full font-black text-sm tracking-widest uppercase shadow-[0_0_35px_rgba(124,58,237,0.4)] hover:shadow-[0_0_50px_rgba(124,58,237,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2 group animate-bounce"
              >
                Enter The Arena <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </button>

              {/* Live Web Audio Synthesizer Toggle */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMusic();
                }}
                className="text-[10px] font-mono font-bold text-slate-500 hover:text-indigo-400 transition flex items-center gap-1.5 px-3 py-1 bg-slate-900/40 border border-slate-900 rounded-full cursor-pointer mt-1"
              >
                {isMusicPlaying ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-indigo-400 animate-bounce" />
                    <span className="text-indigo-400">Ambient Music Synth: ON</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-600" />
                    <span>Ambient Music Synth: OFF (Click to unmute)</span>
                  </>
                )}
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Splash screen fallback (if ever navigated to) */}
        {flowState === 'splash' && (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6 relative z-10"
          >
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </motion.div>
        )}

        {/* =======================================
            2. PREMIUM LANDING PAGE
            ======================================= */}
        {flowState === 'landing' && (
          <motion.div
            key="landing-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col z-10"
          >
            {/* Header / Navbar mockup */}
            <header className="w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300 font-sans">
                  RiddleRush <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full text-indigo-400 font-mono font-bold">PRO</span>
                </span>
              </div>

              <div className="hidden md:flex items-center gap-8 text-sm text-slate-400 font-medium">
                <a href="#features" className="hover:text-white transition">Features</a>
                <a href="#metrics" className="hover:text-white transition">Analytics</a>
                <a href="#community" className="hover:text-white transition">Enterprise</a>
              </div>

              <button
                onClick={() => { playSound('click'); setFlowState('role-selection'); }}
                className="px-4.5 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-semibold hover:bg-white hover:text-slate-950 transition-all cursor-pointer"
              >
                Launch Console
              </button>
            </header>

            {/* Main Hero & Bento sections container */}
            <main className="flex-1 max-w-7xl mx-auto px-6 py-12 md:py-20 space-y-24">
              
              {/* HERO SECTION */}
              <div className="text-center max-w-3xl mx-auto space-y-6">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs text-indigo-400 font-semibold mb-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  Live Event Gamification Re-imagined
                </motion.div>

                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.6 }}
                  className="text-4xl md:text-6xl font-black tracking-tight leading-tight md:leading-none text-white"
                >
                  The Ultimate Riddle & Trivia Arena for <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-pink-400 to-amber-300">Live Events</span>
                </motion.h2>

                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="text-slate-400 text-sm md:text-base leading-relaxed max-w-2xl mx-auto"
                >
                  A premium, zero-latency system built for gamifying offline gatherings. Power live scoreboards, host real-time competitive riddle rooms, and track team movements with professional precision.
                </motion.p>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
                >
                  <button
                    onClick={() => { playSound('click'); setFlowState('role-selection'); }}
                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
                  >
                    Enter Live Arena
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      const featuresEl = document.getElementById('features');
                      featuresEl?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center"
                  >
                    Explore Features
                  </button>
                </motion.div>
              </div>

              {/* STATS DECK */}
              <div id="metrics" className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-900/40 border border-slate-900 rounded-3xl p-8 backdrop-blur-md">
                <div className="space-y-2 text-center md:text-left">
                  <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">Active Events Managed</p>
                  <p className="text-3xl font-black text-white font-mono">
                    {activeEvents.toLocaleString()}+
                  </p>
                  <p className="text-xs text-slate-400">Trusted by tech conferences globally</p>
                </div>
                <div className="space-y-2 text-center md:text-left border-y md:border-y-0 md:border-x border-slate-900 py-6 md:py-0 md:px-8">
                  <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">Teams Synchronized</p>
                  <p className="text-3xl font-black text-indigo-400 font-mono">
                    {totalPlayers.toLocaleString()}+
                  </p>
                  <p className="text-xs text-slate-400">Seamless real-time multi-tab gameplay</p>
                </div>
                <div className="space-y-2 text-center md:text-left md:pl-8">
                  <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">Riddles Challenged</p>
                  <p className="text-3xl font-black text-pink-400 font-mono">
                    {questionsAnswered.toLocaleString()}+
                  </p>
                  <p className="text-xs text-slate-400">Instant validation & score increments</p>
                </div>
              </div>

              {/* FEATURES BENTO GRID */}
              <div id="features" className="space-y-10">
                <div className="text-center space-y-2">
                  <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest font-mono">Engine Specifications</h3>
                  <p className="text-2xl font-bold text-white tracking-tight">Crafted for ultimate reliability and hype</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1 */}
                  <div className="bg-slate-900/30 border border-slate-900 hover:border-indigo-500/20 rounded-2xl p-6 hover:bg-slate-900/50 transition duration-300 space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-black text-slate-100 uppercase tracking-wider font-mono">Real-Time Sync</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Cross-tab broadcast keeps the screen, judge, and team portal updated with sub-millisecond precision.
                    </p>
                  </div>
                  {/* Card 2 */}
                  <div className="bg-slate-900/30 border border-slate-900 hover:border-pink-500/20 rounded-2xl p-6 hover:bg-slate-900/50 transition duration-300 space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-black text-slate-100 uppercase tracking-wider font-mono">3D Interactive Board</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Fluid particle trails, glowing riddle cells, and spring physics movement make token progress mesmerizing.
                    </p>
                  </div>
                  {/* Card 3 */}
                  <div className="bg-slate-900/30 border border-slate-900 hover:border-amber-500/20 rounded-2xl p-6 hover:bg-slate-900/50 transition duration-300 space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Tv className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-black text-slate-100 uppercase tracking-wider font-mono">Spectator Screen</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Plug-and-play broadcast screen ready to project on large venue displays or share on streaming feeds.
                    </p>
                  </div>
                </div>
              </div>

            </main>

            {/* Footer */}
            <footer className="w-full border-t border-slate-900 py-8 text-center text-xs text-slate-500 max-w-7xl mx-auto px-6">
              <p>© 2026 Riddle Rush Live Event Systems. Designed for enterprise production conferences.</p>
            </footer>
          </motion.div>
        )}

        {/* =======================================
            3. ROLE SELECTION PAGE
            ======================================= */}
        {flowState === 'role-selection' && (
          <motion.div
            key="role-selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 flex flex-col items-center justify-center p-6 max-w-5xl mx-auto w-full z-10"
          >
            <div className="text-center space-y-3 mb-12">
              <span className="text-[10px] font-mono font-black uppercase text-indigo-400 tracking-widest">AISTUDIO SECURE PROVISIONING</span>
              <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">Select Your Access Portal</h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto">Authorize your current device role to connect to the active tournament session.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
              
              {/* CARD ONE: JUDGE COMMAND */}
              <div 
                onClick={() => { playSound('click'); setFlowState('login-judge'); }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="group relative cursor-pointer rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/60 p-8 flex flex-col justify-between transition-all duration-300 backdrop-blur-md overflow-hidden transform-gpu"
                style={{
                  transform: 'perspective(1000px) rotateX(var(--x-rotation, 0deg)) rotateY(var(--y-rotation, 0deg))',
                  transition: 'transform 0.1s ease-out, border-color 0.3s, background-color 0.3s'
                }}
              >
                {/* Radial Glow hover background */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none" />
                
                <div className="space-y-6 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition duration-300 shadow-inner">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-100 tracking-tight flex items-center gap-2">
                      Event Judge
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition duration-300 text-indigo-400" />
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Full administrative command. Seed teams, manually roll/move tokens, audit logs, and trigger challenge riddles.
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800/60 pt-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold relative z-10">
                  <span>Console Access</span>
                  <span className="px-2 py-0.5 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-[9px]">Admin Required</span>
                </div>
              </div>

              {/* CARD TWO: TEAM PLAYER PORTAL */}
              <div 
                onClick={() => { playSound('click'); setFlowState('login-team'); }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="group relative cursor-pointer rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/60 p-8 flex flex-col justify-between transition-all duration-300 backdrop-blur-md overflow-hidden transform-gpu"
                style={{
                  transform: 'perspective(1000px) rotateX(var(--x-rotation, 0deg)) rotateY(var(--y-rotation, 0deg))',
                  transition: 'transform 0.1s ease-out, border-color 0.3s, background-color 0.3s'
                }}
              >
                {/* Radial Glow hover background */}
                <div className="absolute inset-0 bg-gradient-to-tr from-pink-600/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none" />
                
                <div className="space-y-6 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 text-pink-400 flex items-center justify-center group-hover:scale-110 transition duration-300 shadow-inner">
                    <Gamepad2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-100 tracking-tight flex items-center gap-2">
                      Active Team
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition duration-300 text-pink-400" />
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Enter the arena as a competitor. Answer pending riddles, monitor live position, and track score history.
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800/60 pt-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-pink-400 font-bold relative z-10">
                  <span>Player Device</span>
                  <span className="px-2 py-0.5 bg-pink-500/10 rounded-full border border-pink-500/20 text-[9px]">ID Access Code</span>
                </div>
              </div>

              {/* CARD THREE: AUDIENCE BROADCAST */}
              <div 
                onClick={() => { playSound('click'); setFlowState('loading-audience'); }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="group relative cursor-pointer rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/60 p-8 flex flex-col justify-between transition-all duration-300 backdrop-blur-md overflow-hidden transform-gpu"
                style={{
                  transform: 'perspective(1000px) rotateX(var(--x-rotation, 0deg)) rotateY(var(--y-rotation, 0deg))',
                  transition: 'transform 0.1s ease-out, border-color 0.3s, background-color 0.3s'
                }}
              >
                {/* Radial Glow hover background */}
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-600/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none" />
                
                <div className="space-y-6 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-110 transition duration-300 shadow-inner">
                    <Tv className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-100 tracking-tight flex items-center gap-2">
                      Live Broadcast
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition duration-300 text-amber-400" />
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Spectator and viewer screen. Real-time cinematic map feed, full-screen leaderboards, and sound cues.
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-800/60 pt-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold relative z-10">
                  <span>Venue Stream</span>
                  <span className="px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-emerald-400 text-[9px]">No Auth Required</span>
                </div>
              </div>

            </div>

            <button
              onClick={() => { playSound('click'); setFlowState('landing'); }}
              className="mt-12 text-xs text-slate-500 hover:text-slate-300 transition underline cursor-pointer"
            >
              ← Back to SaaS Presentation
            </button>
          </motion.div>
        )}

        {/* =======================================
            4. LOGIN EXPERIENCE (JUDGE)
            ======================================= */}
        {flowState === 'login-judge' && (
          <motion.div
            key="login-judge"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 flex flex-col items-center justify-center p-6 w-full z-10"
          >
            <div className="w-full max-w-md bg-slate-900/60 border border-slate-900 rounded-3xl p-8 backdrop-blur-xl space-y-6 relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white">
                <Lock className="w-5 h-5" />
              </div>

              <div className="text-center pt-4 space-y-1">
                <h3 className="text-lg font-black text-white">Judge Console Login</h3>
                <p className="text-xs text-slate-400">Provide authorization code to mount the master controls.</p>
              </div>

              <form onSubmit={handleJudgeLoginSubmit} className="space-y-4">
                <div className="space-y-1.5 relative">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 block">
                    Security Key / Token
                  </label>
                  <div className="relative">
                    <input
                      type={showJudgePassword ? 'text' : 'password'}
                      value={judgePassword}
                      onChange={(e) => setJudgePassword(e.target.value)}
                      placeholder="Enter security key (e.g. 'admin')"
                      className="w-full pl-3.5 pr-11 py-3 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 placeholder:text-slate-600"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowJudgePassword(!showJudgePassword)}
                      className="absolute right-3 top-2.5 p-1 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                    >
                      {showJudgePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 py-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={judgeRemember}
                      onChange={(e) => setJudgeRemember(e.target.checked)}
                      className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500/30 bg-slate-950 h-3.5 w-3.5"
                    />
                    Keep device authorized
                  </label>
                  <span className="text-indigo-400 cursor-help hover:underline">Forgot Key?</span>
                </div>

                {judgeError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="text-[11px] font-semibold text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3"
                  >
                    ⚠️ {judgeError}
                  </motion.div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  Confirm Authorization
                </button>
              </form>
            </div>

            <button
              onClick={() => { playSound('click'); setFlowState('role-selection'); }}
              className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition cursor-pointer"
            >
              ← Back to Selection
            </button>
          </motion.div>
        )}

        {/* =======================================
            4. LOGIN EXPERIENCE (TEAM)
            ======================================= */}
        {flowState === 'login-team' && (
          <motion.div
            key="login-team"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 flex flex-col items-center justify-center p-6 w-full z-10"
          >
            <div className="w-full max-w-md bg-slate-900/60 border border-slate-900 rounded-3xl p-8 backdrop-blur-xl space-y-6 relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl bg-pink-600 flex items-center justify-center shadow-lg shadow-pink-600/30 text-white">
                <Gamepad2 className="w-5 h-5" />
              </div>

              <div className="text-center pt-4 space-y-1">
                <h3 className="text-lg font-black text-white">Active Team Login</h3>
                <p className="text-xs text-slate-400">Type your assigned Team ID to log into the tournament session.</p>
              </div>

              <form onSubmit={handleTeamLoginSubmit} className="space-y-4">
                
                {/* Visual reference of available team IDs if any are configured */}
                {teams.length > 0 && (
                  <div className="bg-slate-950/40 rounded-xl border border-slate-800/60 p-3 space-y-2">
                    <span className="text-[8px] font-mono tracking-widest text-indigo-400 font-bold uppercase block">
                      Active Registered Team Codes:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {teams.map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTeamIdInput(t.id)}
                          className="px-2 py-1 text-[10px] font-bold rounded-lg border border-slate-800 hover:border-pink-500/30 bg-slate-900 text-slate-300 transition duration-150 flex items-center gap-1.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.color }} />
                          {t.id}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 block">
                    Team Access ID Code
                  </label>
                  <input
                    type="text"
                    value={teamIdInput}
                    onChange={(e) => setTeamIdInput(e.target.value)}
                    placeholder="e.g. team1, team2"
                    className="w-full px-3.5 py-3 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-200 placeholder:text-slate-600"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 py-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={teamRemember}
                      onChange={(e) => setTeamRemember(e.target.checked)}
                      className="rounded border-slate-800 text-pink-600 focus:ring-pink-500/30 bg-slate-950 h-3.5 w-3.5"
                    />
                    Remember my team login
                  </label>
                </div>

                {teamError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="text-[11px] font-semibold text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3"
                  >
                    ⚠️ {teamError}
                  </motion.div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition duration-200 cursor-pointer shadow-lg shadow-pink-600/10"
                >
                  Connect Active Portal
                </button>
              </form>
            </div>

            <button
              onClick={() => { playSound('click'); setFlowState('role-selection'); }}
              className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition cursor-pointer"
            >
              ← Back to Selection
            </button>
          </motion.div>
        )}

        {/* =======================================
            5. LOADING / SYNCHRONIZING EXPERIENCE
            ======================================= */}
        {(flowState === 'loading-judge' || flowState === 'loading-team' || flowState === 'loading-audience') && (
          <motion.div
            key="loading-experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            className="flex-1 flex flex-col items-center justify-center p-6 relative z-10"
          >
            <div className="relative mb-10">
              {/* Spinning futuristic gradient loop */}
              <div className="w-24 h-24 rounded-full border-4 border-slate-900 border-t-indigo-500 border-r-pink-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-500/10 to-pink-500/10 blur-md"
                />
              </div>
            </div>

            {/* Custom progressive messages */}
            <div className="h-16 text-center max-w-sm">
              <AnimatePresence mode="wait">
                {loaderStep === 0 && (
                  <motion.div
                    key="step-0"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-black tracking-tight text-white flex items-center justify-center gap-2">
                      <Database className="w-4 h-4 text-indigo-400 animate-pulse" /> Connecting Workspace API...
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">Bypassing credentials on dev frame</p>
                  </motion.div>
                )}
                {loaderStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-black tracking-tight text-white flex items-center justify-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400 animate-pulse" /> Synchronizing State Store...
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">Loading active tournament databases</p>
                  </motion.div>
                )}
                {loaderStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-black tracking-tight text-white flex items-center justify-center gap-2">
                      <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" /> Loading Riddle Library...
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">Generating offline-first cache indexes</p>
                  </motion.div>
                )}
                {loaderStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-black tracking-tight text-white flex items-center justify-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400 animate-pulse" /> Finalizing layout structures...
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">Preparing graphics cards rendering</p>
                  </motion.div>
                )}
                {loaderStep >= 4 && (
                  <motion.div
                    key="step-ready"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-black tracking-tight text-emerald-400 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Synchronization Finished!
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">Launching requested viewport mode</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Glowing progress slider bar */}
            <div className="w-64 max-w-xs h-1.5 bg-slate-900 rounded-full mt-6 overflow-hidden relative border border-slate-900">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-indigo-500"
                style={{ width: `${loaderProgress}%` }}
              />
              {/* Glow backdrop shadow */}
              <div className="absolute top-0 bottom-0 left-0 bg-indigo-500/20 blur-sm" style={{ width: `${loaderProgress}%` }} />
            </div>

            <span className="text-[10px] text-slate-500 font-mono mt-3 font-bold">
              {Math.min(100, Math.round(loaderProgress))}% Completed
            </span>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};
