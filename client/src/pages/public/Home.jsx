import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import FixtureCard from '../../components/common/FixtureCard';
import SkeletonCard from '../../components/common/SkeletonCard';
import PageWrapper from '../../components/layout/PageWrapper';

const Home = () => {
  const [liveMatches, setLiveMatches] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [liveRes, upcomingRes] = await Promise.all([
          api.get('/live/current'),
          api.get('/fixtures?status=upcoming&limit=8') // Assuming limit implementation on backend or we slice
        ]);
        
        setLiveMatches(liveRes.data);
        
        // Quick slice since backend doesn't explicitly support 'limit' yet in our placeholder
        const up = upcomingRes.data.filter(f => f.status === 'upcoming').slice(0, 8);
        setUpcomingMatches(up);
      } catch (error) {
        console.error("Failed to fetch home data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
    
    // Initial SSE Setup for Home page live updates
    const eventSource = new EventSource(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/live/stream`, {
      withCredentials: true
    });

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'score_update') {
        setLiveMatches(prev => prev.map(match => 
          match._id === data.fixtureId 
            ? { ...match, liveScore: data.data }
            : match
        ));
      }
    };

    return () => eventSource.close();
  }, []);

  return (
    <PageWrapper>
      {/* Hero Section */}
      <section className="bg-[var(--color-pitch-dark)] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="font-display text-5xl md:text-6xl text-[var(--color-text-inverse)] mb-4 tracking-wide">
            Never Miss A <span className="text-[var(--color-gold)]">Delivery</span>
          </h1>
          <p className="text-lg text-[var(--color-text-inverse)] opacity-80 max-w-2xl mx-auto mb-8 font-medium">
            Your personalised cricket schedule. Track your favourite teams, get real-time score updates, and tailored email notifications.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/fixtures" className="bg-[var(--color-gold)] text-[var(--color-pitch-dark)] px-6 py-3 rounded-md font-bold hover:bg-[var(--color-gold-bright)] transition-colors shadow-lg shadow-black/20">
              View Schedule
            </Link>
            <Link to="/teams" className="bg-transparent border-2 border-[var(--color-pitch)] text-[var(--color-text-inverse)] px-6 py-3 rounded-md font-bold hover:bg-[var(--color-pitch)] transition-colors">
              Browse Teams
            </Link>
          </div>
        </div>
      </section>

      {/* Live Matches Ribbon */}
      <section className="py-12 bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-6">
            <div className="flex items-center space-x-3">
              <div className="live-dot"></div>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] uppercase tracking-wide">Live Now</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array(3).fill().map((_, i) => <SkeletonCard key={i} />)
            ) : liveMatches.length > 0 ? (
              liveMatches.map(fixture => (
                <FixtureCard key={fixture._id} fixture={fixture} />
              ))
            ) : (
              <div className="col-span-full bg-white p-8 rounded-xl border border-dashed border-[var(--color-border)] text-center text-[var(--color-text-muted)]">
                No live matches at the moment.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Upcoming Matches */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Upcoming Matches</h2>
            <Link to="/fixtures" className="text-sm font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)]">
              View all &rarr;
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              Array(4).fill().map((_, i) => <SkeletonCard key={i} />)
            ) : upcomingMatches.length > 0 ? (
              upcomingMatches.map(fixture => (
                <FixtureCard key={fixture._id} fixture={fixture} />
              ))
            ) : (
              <div className="col-span-full p-8 text-center text-[var(--color-text-muted)]">
                No upcoming matches found.
              </div>
            )}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
};

export default Home;
