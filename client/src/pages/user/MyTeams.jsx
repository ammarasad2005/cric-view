import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import PageWrapper from '../../components/layout/PageWrapper';
import TeamCard from '../../components/common/TeamCard';
import SkeletonCard from '../../components/common/SkeletonCard';
import FixtureCard from '../../components/common/FixtureCard';

const MyTeams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyTeamsData = async () => {
      try {
        if (!user || !user.followedTeams || user.followedTeams.length === 0) {
          setLoading(false);
          return;
        }

        // Fetch team details for followed teams
        const teamPromises = user.followedTeams.map(ft => 
          api.get(`/teams/${ft.teamId}`).catch(() => null)
        );
        // Note: Our placeholder API doesn't support fetching by ID directly via a single call unless we use a filter
        // For this placeholder, we assume `/teams/:slug` is implemented but we only have `teamId` in `followedTeams`
        // We'll use a generic /teams fetch and filter locally for the placeholder.
        const allTeamsRes = await api.get('/teams');
        const followedIds = user.followedTeams.map(ft => ft.teamId._id || ft.teamId);
        const myTeamsData = allTeamsRes.data.filter(t => followedIds.includes(t._id));
        setTeams(myTeamsData);

        // Fetch upcoming matches for these teams
        // Simplified query for the placeholder
        const upRes = await api.get('/fixtures?status=upcoming');
        const myFixtures = upRes.data.filter(f => 
          followedIds.includes(f.homeTeam?._id) || followedIds.includes(f.awayTeam?._id)
        );
        setFixtures(myFixtures);
        
      } catch (error) {
        console.error("Failed to fetch my teams data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyTeamsData();
  }, [user]);

  return (
    <PageWrapper>
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">My Teams</h1>
          <p className="text-[var(--color-text-muted)] mt-2">Manage the teams you follow to receive personalised updates.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Followed Teams</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {loading ? (
              Array(4).fill().map((_, i) => <SkeletonCard key={i} type="team" />)
            ) : teams.length > 0 ? (
              teams.map(team => (
                <TeamCard key={team._id} team={team} />
              ))
            ) : (
              <div className="col-span-full bg-white p-12 rounded-xl text-center shadow-sm border border-[var(--color-border)]">
                <h3 className="text-lg font-medium text-gray-900 mb-2">You aren't following any teams yet</h3>
                <p className="text-gray-500 mb-6">Follow teams to get personalized match schedules and live score updates.</p>
                <a href="/teams" className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-[var(--color-pitch-dark)] bg-[var(--color-gold)] hover:bg-[var(--color-gold-bright)] transition-colors">
                  Browse Teams
                </a>
              </div>
            )}
          </div>
        </section>

        {teams.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">Upcoming Matches for Your Teams</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array(3).fill().map((_, i) => <SkeletonCard key={i} />)
              ) : fixtures.length > 0 ? (
                fixtures.map(fixture => (
                  <FixtureCard key={fixture._id} fixture={fixture} />
                ))
              ) : (
                <div className="col-span-full p-8 text-center text-[var(--color-text-muted)] bg-[var(--color-surface-alt)] rounded-xl">
                  No upcoming matches scheduled for your followed teams.
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </PageWrapper>
  );
};

export default MyTeams;
