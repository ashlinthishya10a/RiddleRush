# 🌀 Riddle Rush — Live Event Management Platform

[![React](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.2-purple?style=for-the-badge&logo=vite)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/State-Zustand_v5-orange?style=for-the-badge)](https://github.com/pmndrs/zustand)
[![Motion](https://img.shields.io/badge/Animations-Motion-ff0055?style=for-the-badge)](https://motion.dev)

Welcome to **Riddle Rush**, a premium, highly responsive frontend application engineered to organize and manage a competitive, live, riddle-based board game event. Designed for both live event hosts (Judges), active competing teams, and spectators, this platform transforms traditional trivia contests into an interactive, high-stakes battle of wits.

---

## 🌟 Features Showcase

### 🎭 Triple-Perspective Architecture
Riddle Rush provides three custom workspaces designed for distinct live event roles:
*   **Judge Dashboard**: The event master control center. Judges can register or eliminate teams, roll dice, manage game boards, present riddles, start timers, reveal solutions, accept or reject answers, and view historical audit logs.
*   **Team Portal**: A clean, dedicated visual workspace for competitors. Teams can view their active status, current board coordinate, live leaderboard rank, current score, and instantly submit riddle solutions.
*   **Spectator Broadcast (Audience View)**: Designed for projection onto large-scale screens at live venues, this view showcases the dynamic game board, active riddle countdown progress bars, live standings, and visual achievement alerts.

---

### 🕹️ Core Game Mechanics & Mandatory Features

*   **Cinematic Welcome Flow & Sound System**:
    *   **Cascading Typography**: An elegant entrance animation displaying the "RIDDLE RUSH" title card letter-by-letter.
    *   **Interactive Web Audio Synthesizer**: Built-in audio engine generating ambient, low-frequency harmonics and warm pad synthesizer chords directly via the browser's Web Audio API.
    *   **3D Rotating Dice Visual**: A rotating glassmorphic dice face with pulsing radial background glows.
    *   **Seamless Zoom-Out Transition**: A high-performance hardware-accelerated transition expanding the workspace smoothly upon clicking "Enter The Arena".
*   **Interactive 2D Game Board**:
    *   Visual grid track with starting cells, ending cells, standard steps, and riddle cells categorized by difficulty (Easy, Medium, Hard).
    *   Smooth token-movement transitions tracing team progress across coordinates dynamically.
*   **Automatic 4-Turn Vortex Riddle Tracker**:
    *   The game engine tracks consecutive turns a team moves *without* landing on a riddle cell.
    *   Upon reaching **4 consecutive safe turns**, the engine automatically triggers a mandatory **Forced Riddle (Vortex Challenge)** to keep gameplay active and prevent camping.
    *   Sends instant, high-contrast visual alert banners to the Judge Dashboard and commits the event to the system logs.
*   **Premium Live Leaderboard with 3D Standings Podium**:
    *   Displays current scores, progress, and team states in real-time.
    *   Features a **3D Podium Pedestal** mapping 1st, 2nd, and 3rd rank teams with gold, silver, and bronze trophy badges, color-themed glowing backlights, and physical columns.
*   **Dynamic Riddle Panel & Timer**:
    *   Judge-controlled countdown bar measuring time limits.
    *   Correct/incorrect grading buttons that instantly update the team's score, advance them, or log their completion history.
*   **Riddle Library**:
    *   A comprehensive directory of riddles divided by difficulty. Let's judges search, inspect solution details, or manually push a challenge to the board.
*   **System Audit Trail (Activity Logs)**:
    *   A continuous, real-time log tracking all key actions: dice rolls, cell landings, correct/incorrect responses, team registrations, and forced vortex activations.
*   **Winner Ceremony Canvas**:
    *   A celebration modal with high-performance confetti bursts and smooth pulsing animations to reward the winning team.
*   **Fluid Responsive Boundaries**:
    *   The team registration layout lists all active groups in a clean, scrollable layout on a single page, eliminating cumbersome "next page" pagination for a faster mobile experience.

---

## 🛠️ Tech Stack & Architecture

*   **UI Framework**: `React 19` (utilizing purely functional components and state hooks).
*   **Build Tool**: `Vite 6` (highly optimized dev server and asset-compilation pipeline).
*   **Global Styling**: `Tailwind CSS v4` (implemented via modern `@tailwindcss/vite` compiler hooks with standard CSS variables).
*   **Central State Management**: `Zustand v5` (reactive, fast, non-boilerplated store managing global game states, rolling cues, logs, and timer handlers).
*   **Animation Engine**: `Motion` (handling staggered entrances, particle animations, slide-overs, and custom cubic-bezier transitions).
*   **Iconography**: `Lucide React` (for crisp SVG symbols).
*   **Audio DSP**: `Web Audio API` (native oscillator-synthesized soundscapes, ensuring zero audio file dependencies).

---

## 📂 Folder Structure

```text
/
├── public/                 # Static public assets
├── src/
│   ├── App.tsx             # Root Layout, Sidebar routing and View switcher
│   ├── main.tsx            # Main application bootstrap mounting React 19
│   ├── index.css           # Global entry style importing Tailwind CSS v4
│   │
│   ├── components/         # Reusable presentation components
│   │   ├── LiveEventBanner.tsx  # Dynamic ticker alerting active game updates
│   │   ├── TeamCard.tsx         # Detailed individual team overview card
│   │   ├── WinnerCeremony.tsx   # Interactive full-screen confetti winner celebrate
│   │   └── layout/
│   │       ├── Layout.tsx       # Core shell managing main screen bounds
│   │       ├── Navbar.tsx       # Top titlebar carrying roles and action options
│   │       └── Sidebar.tsx      # Multi-view side navigation
│   │
│   ├── constants/
│   │   └── index.ts        # Built-in riddles, grid sizes, and cell constants
│   │
│   ├── hooks/
│   │   └── useTheme.ts     # Dark / Light Mode hook syncing local preference
│   │
│   ├── pages/              # High-level full-screen views
│   │   ├── WelcomeFlow.tsx      # Cinematic entrance flow, 3D dice, and ambient synth
│   │   ├── Dashboard.tsx        # Judge event controls workspace
│   │   ├── TeamManagement.tsx   # Register/manage players (unpaginated single-page list)
│   │   ├── GameBoard.tsx        # Real-time interactive 2D board track and token nodes
│   │   ├── TeamPortal.tsx       # Independent submission interface for competing teams
│   │   ├── RiddlePanel.tsx      # Live active riddle view, countdowns, and grading
│   │   ├── RiddleLibrary.tsx    # Searchable list of standard/vortex riddles
│   │   ├── Leaderboard.tsx      # Live Standings table with 3D Podium pedestal stands
│   │   ├── LogsPage.tsx         # Real-time event log and diagnostic timeline
│   │   └── SettingsPage.tsx     # Sounds, themes, and game board dimensions
│   │
│   ├── store/
│   │   └── gameStore.ts    # Central Zustand Store running the game loop engine
│   │
│   └── types/
│       └── index.ts        # Fully documented TypeScript interfaces & types
│
├── package.json            # App dependencies, engines, and project scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration embedding Tailwind CSS v4
```

---

## 🚀 Local Setup & Installation

Follow these easy steps to get **Riddle Rush** running on your local machine:

### 📋 Prerequisites
Ensure you have **Node.js** (v18.x or higher) installed on your system.

### 📥 1. Clone or Download the Project
Download the project directory or clone the repository to your computer:
```bash
git clone <your-repository-url>
cd riddle-rush
```

### 📦 2. Install Project Dependencies
Run the package manager in your terminal to download all premium libraries:
```bash
npm install
```

### ⚡ 3. Launch the Local Development Server
Boot up the high-performance development environment:
```bash
npm run dev
```

Your terminal will display the active URL:
```text
  VITE v6.2.3  ready in 184 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.1.15:3000/
```

Open **[http://localhost:3000](http://localhost:3000)** in your web browser to enter the arena!

---

## 📈 Implementation Highlights

### 🚀 High-Performance Micro-Animations
The **Welcome Flow** is custom-built using `Motion` with hardware acceleration enabled. Rather than relying on rigid video files, the floating particle background is generated on-the-fly, and the letter-by-letter cascade uses spring physics to make the text bounce into place dynamically. The rotating glassmorphic 3D dice leverages a smooth `willChange` CSS layout override to keep the frame rate at a consistent 60 FPS, even on low-spec mobile displays.

### 🎛️ Zustand Game Engine & 4-Turn Rule
All states are synchronized inside a single, high-speed Zustand store (`useGameStore`). When a team moves, the system checks if the landed cell is a riddle cell. If they avoid riddles for **4 consecutive turns**, an action is triggered:
```typescript
const updatedConsecutive = (team.consecutiveNonRiddleTurns || 0) + 1;
if (updatedConsecutive >= 4) {
  // Trigger forced riddle immediately to prevent camping!
  get().triggerForcedRiddle(teamId);
}
```
This guarantees balanced, competitive play. The logic is fully decoupled from the UI, allowing the Team Portal, Spectator Board, and Judge Dashboard to stay perfectly in sync instantly.

### 🎚️ Browser Web Audio Synthesizer
Instead of downloading heavy static sound files, Riddle Rush utilizes the native HTML5 `AudioContext` interface. The warm background ambient pads are generated programmatically by combining a perfect-fifth harmony of a **C3 Sine Wave (130.81 Hz)** and a **G3 Triangle Wave (196.00 Hz)**, routed through a heavy lowpass filter set to **280 Hz** to create a deep, futuristic atmosphere.

---

## 📸 Screenshots Showcase

### 🌌 Cinematic Welcome Screen
(![LandingPage](LandingPage.png))

### 📋 Unpaginated Single-Page Team Registration
(![TeamPortal](TeamPortal.png))

### 🏆 3D Leaderboard Podium Stands
(![LeaderBoard](LeaderBoard.png))

### GameBoard
![Gameboard](Gameboard.png)

### RiddlePanel
![RiddleLibrary](RiddleLibrary.png)

## Winning Ceremony
![Winning](Winning.png)

## 🔮 Future Enhancements
*   **WebSockets Integration**: Implement a real-time Express and Socket.io channel to fully synchronize states across multiple distinct physical devices for judges, teams, and venue monitors.
*   **Gemini AI Riddle Generator**: Feed dynamic event parameters to the Gemini API to generate customized, theme-specific riddles (e.g., science, history, pop-culture) in real-time.
*   **Global Audio Mixer**: Sound effects and audio cues triggered on-demand via the Web Audio DSP engine when tokens move, dice are rolled, or points are scored.

---