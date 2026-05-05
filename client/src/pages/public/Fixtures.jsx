import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import FixtureCard from '../../components/common/FixtureCard';
import SkeletonCard from '../../components/common/SkeletonCard';
import PageWrapper from '../../components/layout/PageWrapper';

const Fixtures = () => {
  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ format: '', status: '' });

  useEffect(() => {
    const fetchFixtures = async () => {
      setLoading(true);
      try {
        let url = '/fixtures?';
        if (filters.format) url += `format=${filters.format}&`;
        // if (filters.status) url += `status=${filters.status}`;

        const res = await api.get(url);
        
        let filteredData = res.data;
        if (filters.status) {
          filteredData = filteredData.filter(f => f.status === filters.status);
        }

        setFixtures(filteredData);
      } catch (error) {
        console.error("Failed to fetch fixtures", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFixtures();
  }, [filters]);

  return (
    <PageWrapper>
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-6">Match Schedule</h1>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <select
              className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-pitch-light)]"
              value={filters.format}
              onChange={(e) => setFilters(prev => ({ ...prev, format: e.target.value }))}
            >
              <option value="">All Formats</option>
              <option value="Test">Test</option>
              <option value="ODI">ODI</option>
              <option value="T20I">T20I</option>
            </select>
            
            <select
              className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-pitch-light)]"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="">All Statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array(6).fill().map((_, i) => <SkeletonCard key={i} />)
          ) : fixtures.length > 0 ? (
            fixtures.map(fixture => (
              <FixtureCard key={fixture._id} fixture={fixture} />
            ))
          ) : (
            <div className="col-span-full bg-white p-12 rounded-xl text-center shadow-sm border border-[var(--color-border)]">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900">No matches found</h3>
              <p className="mt-1 text-gray-500">Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default Fixtures;
