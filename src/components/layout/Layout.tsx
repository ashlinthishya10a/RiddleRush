import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { LiveEventBanner } from '../LiveEventBanner';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 relative">
      
      {/* Premium Cinematic Background Mesh */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.06),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.04),transparent_50%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.08),transparent_40%)]" />
        
        {/* Slow floating blurred glass blobs */}
        <motion.div
          animate={{
            x: [0, 60, -30, 0],
            y: [0, -50, 30, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-indigo-400/5 dark:bg-indigo-500/10 rounded-full blur-[80px]"
        />
        <motion.div
          animate={{
            x: [0, -70, 40, 0],
            y: [0, 60, -40, 0],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-pink-400/5 dark:bg-pink-500/8 rounded-full blur-[90px]"
        />
        
        {/* Moving grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Live Event Announcement Banner */}
      <LiveEventBanner />

      {/* Left Sidebar navigation */}
      <Sidebar />

      {/* Main interactive window viewport */}
      <div className="flex flex-1 flex-col overflow-hidden relative z-10">
        {/* Top unified search bar & status deck */}
        <Navbar />

        {/* Dynamic nested panel wrapper */}
        <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
export default Layout;
