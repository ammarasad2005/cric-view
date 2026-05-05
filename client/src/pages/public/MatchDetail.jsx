import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import api from '../../services/api';
import PageWrapper from '../../components/layout/PageWrapper';
import FormatBadge from '../../components/common/FormatBadge';
import StatusPill from '../../components/common/StatusPill';
import LiveScoreCard from '../../components/common/LiveScoreCard';
import NotifyButton from '../../components/common/NotifyButton';
import CountdownTimer from '../../components/common/CountdownTimer';
import TeamFlag from '../../components/common/TeamFlag';

const MatchDetail = () => {
  const { id } = useParams();
  const [fixture, setFixture] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFixtureDetails = async () => {
      try {
        const res = await api.get(`/fixtures/${id}`);
        setFixture(res.data);
      } catch (error) {
        console.error("Failed to fetch fixture details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFixtureDetails();
    
    // Setup SSE if match is live
    let eventSource;
    if (fixture && fixture.status === 'live') {
      eventSource = new EventSource(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/live/stream`, {
        withCredentials: true
      });

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'score_update' && data.fixtureId === id) {
          setFixture(prev => ({ ...prev, liveScore: data.data }));
        }
      };
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, [id, fixture?.status]);

  if (loading) {
    return (
      <PageWrapper>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="skeleton w-full h-[400px] rounded-xl"></div>
        </div>
      </PageWrapper>
    );
  }

  if (!fixture) {
    return (
      <PageWrapper>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Match not found</h2>
        </div>
      </PageWrapper>
    );
  }

  const isLive = fixture.status === 'live';
  const isUpcoming = fixture.status === 'upcoming';
  const startDate = parseISO(fixture.startDateUTC);

  return (
    <PageWrapper>
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-8 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4 text-sm text-[var(--color-text-muted)] flex items-center space-x-2">
            <Link to="/fixtures" className="hover:text-[var(--color-pitch)] transition-colors">Fixtures</Link>
            <span>/</span>
            <span>{fixture.series?.name || fixture.event?.name || 'Match'}</span>
          </div>
          
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center space-x-3">
              <FormatBadge format={fixture.format} />
              <StatusPill status={fixture.status} />
              <span className="text-sm font-medium text-[var(--color-text-secondary)]">Match {fixture.matchNumber}</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <NotifyButton fixtureId={fixture._id} />
              <button className="text-[var(--color-text-muted)] hover:text-[var(--color-pitch)] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center bg-[var(--color-bg)] rounded-xl p-6 border border-[var(--color-border)] relative overflow-hidden">
            <div className="flex flex-col items-center z-10 w-1/3">
              <TeamFlag url={fixture.homeTeam?.flagUrl} name={fixture.homeTeam?.name} size="xl" />
              <h2 className="mt-4 text-xl font-bold text-[var(--color-text-primary)] text-center">{fixture.homeTeam?.name}</h2>
            </div>
            
            <div className="flex flex-col items-center z-10 w-1/3 text-center">
              {isUpcoming ? (
                <>
                  <div className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">Starts In</div>
                  <CountdownTimer targetDate={fixture.startDateUTC} />
                  <div className="mt-4 text-sm font-medium text-[var(--color-text-primary)]">
                    {format(startDate, 'h:mm a')} UTC
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-1">
                    {format(startDate, 'MMMM d, yyyy')}
                  </div>
                </>
              ) : (
                <div className="text-3xl font-display text-[var(--color-pitch-dark)] mb-2">VS</div>
              )}
            </div>

            <div className="flex flex-col items-center z-10 w-1/3">
              <TeamFlag url={fixture.awayTeam?.flagUrl} name={fixture.awayTeam?.name} size="xl" />
              <h2 className="mt-4 text-xl font-bold text-[var(--color-text-primary)] text-center">{fixture.awayTeam?.name}</h2>
            </div>
          </div>
          
          {fixture.venue && (
            <div className="mt-4 text-center text-sm text-[var(--color-text-muted)] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {fixture.venue}{fixture.city ? `, ${fixture.city}` : ''}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {(isLive || fixture.status === 'completed') && (
          <section>
            <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-4">Scorecard</h3>
            <LiveScoreCard 
              liveScore={fixture.liveScore} 
              homeTeam={fixture.homeTeam} 
              awayTeam={fixture.awayTeam} 
              matchStatus={fixture.liveScore?.matchStatus}
            />
          </section>
        )}
      </div>
    </PageWrapper>
  );
};

export default MatchDetail;
