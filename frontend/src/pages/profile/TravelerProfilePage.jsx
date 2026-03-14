import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 1.1: The Identity Profile & Git Workflow
 *
 * Demonstrates:
 *  - Component-Based Architecture (Functional Component)
 *  - Props: user data passed to TravelerCard
 *  - useState for power state management
 *  - Dynamic Ranking with conditional rendering & styling
 *
 * Integration: Uses the REAL logged-in user's name/email from authStore.
 *
 * Git Requirement (3 Conventional Commits):
 *  1. feat: initial project setup and component structure
 *  2. feat: add level up logic and state management
 *  3. style: implement dynamic ranking colors
 */

/**
 * Function 1.1: getRank — Dynamic ranking based on power thresholds
 * < 50 → Bronze | 50–100 → Silver | > 100 → Gold
 */
const getRank = (power) => {
  if (power > 100) return { name: 'Gold',   color: '#f59e0b', glow: 'shadow-[0_0_30px_rgba(245,158,11,0.25)]' };
  if (power >= 50) return { name: 'Silver', color: '#94a3b8', glow: 'shadow-[0_0_30px_rgba(148,163,184,0.2)]' };
  return                    { name: 'Bronze', color: '#cd7c2f', glow: 'shadow-[0_0_30px_rgba(205,124,47,0.2)]' };
};

/**
 * Function 1.1: TravelerCard — Reusable Character Card Component
 * Receives data via Props, manages power/rank state internally.
 */
const TravelerCard = ({ name, title, avatar, description }) => {
  // Function 1.1: useState for power state management
  const [power, setPower] = useState(0);
  const rank = getRank(power);

  /**
   * Function 1.1: handleLevelUp — random power increase between 5–15
   * Uses Math.random() (not a fixed value) per checklist C2 requirement.
   */
  const handleLevelUp = () => {
    const gain = Math.floor(Math.random() * 11) + 5; // 5 to 15 inclusive
    setPower((prev) => prev + gain);
  };

  return (
    <div
      className={`glass-card p-8 max-w-md w-full transition-all duration-500 border-2 ${rank.glow}`}
      style={{ borderColor: rank.color }}
    >
      {/* Avatar */}
      <div className="flex justify-center mb-6">
        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl transition-all duration-500"
          style={{ backgroundColor: `${rank.color}20` }}
        >
          {avatar}
        </div>
      </div>

      {/* Name & Title — received via Props */}
      <h2 className="text-2xl font-bold text-white text-center mb-1">{name}</h2>
      <p className="text-white/40 text-sm text-center mb-1">{title}</p>
      <p className="text-white/25 text-xs text-center mb-6">{description}</p>

      {/* Power & Rank Display */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-wider">Power</p>
          <p className="text-3xl font-bold text-white">{power}</p>
        </div>
        <div className="text-right">
          <p className="text-white/40 text-xs uppercase tracking-wider">Rank</p>
          {/* Function 1.1: Dynamic Ranking badge — color changes with rank (C3) */}
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-500"
            style={{ backgroundColor: `${rank.color}20`, color: rank.color }}
          >
            {rank.name}
          </span>
        </div>
      </div>

      {/* Power Bar */}
      <div className="w-full h-2.5 rounded-full bg-white/10 mb-4 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min((power / 150) * 100, 100)}%`,
            backgroundColor: rank.color,
          }}
        />
      </div>

      {/* Rank Thresholds Guide */}
      <div className="flex justify-between text-[10px] text-white/25 mb-6">
        <span>0</span>
        <span style={{ color: '#cd7c2f' }}>Bronze &lt;50</span>
        <span style={{ color: '#94a3b8' }}>Silver 50–100</span>
        <span style={{ color: '#f59e0b' }}>Gold &gt;100</span>
      </div>

      {/* Level Up Button (Function 1.1: random +5–15) */}
      <button
        onClick={handleLevelUp}
        className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-[1.02] active:scale-95"
        style={{ backgroundColor: rank.color }}
      >
        Level Up (+5~15 random)
      </button>
    </div>
  );
};

/**
 * Function 1.1: TravelerProfilePage
 * Reads the REAL logged-in user from authStore and passes as Props to TravelerCard.
 */
const TravelerProfilePage = () => {
  const user = useAuthStore((s) => s.user);

  // Build Props from the actual logged-in user data
  const profileData = {
    name: user?.name || 'FairShare Traveler',
    title: user?.role === 'admin' ? 'Admin · Expense Manager' : 'Member · Trip Contributor',
    avatar: user?.name ? user.name.charAt(0).toUpperCase() : '✈',
    description: user?.email || 'Master of fair splits and group travel budgets.',
  };

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">My Profile</h1>
        <p className="text-white/40 text-sm mt-1">
          Function 1.1 — Your FairShare profile with contribution ranking
        </p>
      </div>
      <div className="flex justify-center">
        {/* Function 1.1: Props passed from real user data */}
        <TravelerCard {...profileData} />
      </div>
    </div>
  );
};

export default TravelerProfilePage;
