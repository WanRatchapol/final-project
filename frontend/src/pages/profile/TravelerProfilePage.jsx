import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 1.1: TravelerCard — Functional Component receiving Props
 * Basic component structure with Props drilling.
 */
const TravelerCard = ({ name, title, avatar, description }) => {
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
    </div>
  );
};

const TravelerProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const profileData = {
    name: user?.name || 'FairShare Traveler',
    title: 'Member · Trip Contributor',
    avatar: user?.name ? user.name.charAt(0).toUpperCase() : '✈',
    description: user?.email || '',
  };

  return (
    <div className="page-container">
      <h1 className="section-title">My Profile</h1>
      <div className="flex justify-center">
        <TravelerCard {...profileData} />
      </div>
    </div>
  );
};

export default TravelerProfilePage;
