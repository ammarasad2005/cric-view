import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const FollowSeriesButton = ({ seriesId, initialState = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const toggleFollow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      if (isFollowing) {
        await api.delete(`/notifications/series/${seriesId}`);
        setIsFollowing(false);
      } else {
        await api.post(`/notifications/series/${seriesId}`);
        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Failed to toggle series follow', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] disabled:opacity-50 ${
        isFollowing 
          ? 'bg-[var(--color-pitch-light)] text-[var(--color-pitch-dark)] hover:bg-[#b0d4c0]' 
          : 'bg-[var(--color-pitch-dark)] text-[var(--color-text-inverse)] hover:bg-[var(--color-pitch)]'
      }`}
    >
      {loading ? '...' : isFollowing ? 'Following Series' : 'Follow Series'}
    </button>
  );
};

export default FollowSeriesButton;
