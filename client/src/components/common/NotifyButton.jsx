import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const NotifyButton = ({ fixtureId, initialState = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isNotifying, setIsNotifying] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const toggleNotify = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      if (isNotifying) {
        await api.delete(`/notifications/match/${fixtureId}`);
        setIsNotifying(false);
      } else {
        await api.post(`/notifications/match/${fixtureId}`);
        setIsNotifying(true);
      }
    } catch (error) {
      console.error('Failed to toggle notification', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleNotify}
      disabled={loading}
      className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] disabled:opacity-50 ${
        isNotifying 
          ? 'bg-[var(--color-gold-muted)] text-[var(--color-pitch-dark)] hover:bg-[var(--color-gold)]' 
          : 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)] hover:bg-gray-200'
      }`}
      aria-label={isNotifying ? "Disable notifications" : "Enable notifications"}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isNotifying ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    </button>
  );
};

export default NotifyButton;
