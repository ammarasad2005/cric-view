import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageWrapper from '../../components/layout/PageWrapper';
import TeamCard from '../../components/common/TeamCard';
import SkeletonCard from '../../components/common/SkeletonCard';

const Teams = () => {
  const [activeTab, setActiveTab] = useState('men');
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeams = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/teams?gender=${activeTab}`);
        setTeams(res.data);
      } catch (error) {
        console.error("Failed to fetch teams", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, [activeTab]);

  return (
    <PageWrapper>
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-6">International Teams</h1>
          
          <div className="border-b border-[var(--color-border)]">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('men')}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'men'
                    ? 'border-[var(--color-pitch-dark)] text-[var(--color-pitch-dark)]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-gray-300'
                }`}
              >
                Men's Teams
              </button>
              <button
                onClick={() => setActiveTab('women')}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'women'
                    ? 'border-[var(--color-pitch-dark)] text-[var(--color-pitch-dark)]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:border-gray-300'
                }`}
              >
                Women's Teams
              </button>
            </nav>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {loading ? (
            Array(8).fill().map((_, i) => <SkeletonCard key={i} type="team" />)
          ) : teams.length > 0 ? (
            teams.map(team => (
              <TeamCard key={team._id} team={team} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-[var(--color-text-muted)]">
              No teams found for this category.
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default Teams;
