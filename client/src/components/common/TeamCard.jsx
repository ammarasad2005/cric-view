import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import TeamFlag from './TeamFlag';
import IccRankBadge from './IccRankBadge';

const TeamCard = ({ team }) => {
  const { user, updateFollowedTeams } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const isFollowing = user?.followedTeams?.some(
    t => t.teamId === team._id || (t.teamId && t.teamId._id === team._id)
  );

  const toggleFollow = async (e) => {
    e.preventDefault(); // Prevent link navigation
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const action = isFollowing ? 'unfollow' : 'follow';
      const response = await api.put('/user/teams', { 
        teamId: team._id, 
        gender: team.gender, 
        action 
      });
      updateFollowedTeams(response.data.followedTeams);
    } catch (error) {
      console.error(`Failed to ${isFollowing ? 'unfollow' : 'follow'} team`, error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link to={`/teams/${team.slug}`} className="block group">
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 shadow-card hover:shadow-card-hover hover:border-[var(--color-pitch-light)] transition-all duration-300 h-full flex flex-col relative overflow-hidden">
        
        {/* Top decoration line using team's primary color */}
        <div 
          className="absolute top-0 left-0 right-0 h-1" 
          style={{ backgroundColor: team.primaryColor || 'var(--color-pitch)' }}
        ></div>

        <div className="flex justify-between items-start mb-4 mt-2">
          <TeamFlag url={team.flagUrl} name={team.name} size="xl" />
          
          <button
            onClick={toggleFollow}
            disabled={loading}
            className={`p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] disabled:opacity-50 ${
              isFollowing 
                ? 'bg-[var(--color-gold-muted)] text-[var(--color-pitch-dark)] hover:bg-[var(--color-gold)]' 
                : 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)] hover:bg-gray-200'
            }`}
            aria-label={isFollowing ? `Unfollow ${team.name}` : `Follow ${team.name}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isFollowing ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        <div className="flex-grow">
          <h3 className="text-xl font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-pitch)] transition-colors">
            {team.name}
          </h3>
          <p className="text-sm text-[var(--color-text-muted)] font-medium mb-4">{team.shortCode}</p>
          
          <div className="space-y-2 mt-auto">
            <div className="flex items-center justify-between text-sm border-t border-[var(--color-border)] pt-3">
              <span className="text-[var(--color-text-secondary)] font-medium">Test Ranking</span>
              <IccRankBadge rank={team.iccRanking?.test} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-secondary)] font-medium">ODI Ranking</span>
              <IccRankBadge rank={team.iccRanking?.odi} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-secondary)] font-medium">T20I Ranking</span>
              <IccRankBadge rank={team.iccRanking?.t20i} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TeamCard;
