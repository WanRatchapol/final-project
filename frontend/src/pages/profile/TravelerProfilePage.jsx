import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 1.1: TravelerCard with Level Up Logic
 * - useState for power state management
 * - Math.random() for random power increase (+5–15)
 */
const TravelerCard = ({ name, title, avatar, description }) => {
  const [power, setPower] = useState(0);

  const handleLevelUp = () => {
    const gain = Math.floor(Math.random() * 11) + 5;
    setPower((prev) => prev + gain);
  };

  return (
    <div className="glass-card p-8 max-w-md w-full">
      <div className="flex justify-center mb-6">
        <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl">
          {avatar}
        </div>
      </div>
      <h2 className="text-2xl font-bold text-white text-center mb-1">{name}</h2>
      <p className="text-white/40 text-sm text-center mb-1">{title}</p>
      <p className="text-white/25 text-xs text-center mb-6">{description}</p>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-wider">Power</p>
          <p className="text-3xl font-bold text-white">{power}</p>
        </div>
      </div>

      <button
        onClick={handleLevelUp}
        className="w-full py-3 rounded-xl font-semibold text-white bg-primary-500 hover:scale-[1.02] active:scale-95 transition-all"
      >
        Level Up (+5~15 random)
      </button>
    </div>
  );
};

const TravelerProfilePage = () => {
  const user = useAuthStore((s) => s.user);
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
      </div>
      <div className="flex justify-center">
        <TravelerCard {...profileData} />
      </div>
    </div>
  );
};

export default TravelerProfilePage;
