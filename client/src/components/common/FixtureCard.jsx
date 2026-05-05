import React from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import FormatBadge from './FormatBadge';
import StatusPill from './StatusPill';
import TeamFlag from './TeamFlag';
import LivePulseDot from './LivePulseDot';
import NotifyButton from './NotifyButton';

const FixtureCard = ({ fixture, isNotified = false }) => {
  const isLive = fixture.status === 'live';
  const startDate = parseISO(fixture.startDateUTC);

  return (
    <div className={`bg-[var(--color-surface)] rounded-xl border ${isLive ? 'border-[var(--color-live)] shadow-md' : 'border-[var(--color-border)] shadow-card'} overflow-hidden hover:shadow-card-hover transition-all duration-300 relative group`}>
      <div className="p-4 sm:p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-2">
            <FormatBadge format={fixture.format} />
            {isLive ? <LivePulseDot /> : <StatusPill status={fixture.status} />}
          </div>
          <div className="flex items-center space-x-3">
            <NotifyButton fixtureId={fixture._id} initialState={isNotified} />
          </div>
        </div>

        <Link to={`/match/${fixture._id}`} className="block group-hover:opacity-90 transition-opacity">
          <div className="flex justify-between items-center mb-4">
            <div className="flex flex-col items-center flex-1">
              <TeamFlag url={fixture.homeTeam?.flagUrl} name={fixture.homeTeam?.name || 'TBD'} size="lg" />
              <span className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">{fixture.homeTeam?.shortCode || 'TBD'}</span>
            </div>
            
            <div className="flex flex-col items-center flex-[1.5] px-2">
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-1 font-medium">Vs</span>
              {isLive && fixture.liveScore ? (
                <div className="text-center">
                  <div className="text-[var(--text-score)] font-display text-[var(--color-pitch-dark)] mb-1">
                    {fixture.liveScore.innings?.[fixture.liveScore.currentInnings - 1]?.score || 0}
                    <span className="text-lg text-[var(--color-text-muted)]">/</span>
                    {fixture.liveScore.innings?.[fixture.liveScore.currentInnings - 1]?.wickets || 0}
                  </div>
                  <div className="text-xs font-mono text-[var(--color-text-secondary)] bg-[var(--color-surface-alt)] px-2 py-0.5 rounded-sm">
                    {fixture.liveScore.innings?.[fixture.liveScore.currentInnings - 1]?.overs || '0.0'} ov
                  </div>
                </div>
              ) : (
                <div className="text-center font-mono text-sm text-[var(--color-text-primary)]">
                  <div>{format(startDate, 'MMM d, yyyy')}</div>
                  <div className="text-[var(--color-text-muted)] text-xs mt-1">{format(startDate, 'HH:mm')} UTC</div>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center flex-1">
              <TeamFlag url={fixture.awayTeam?.flagUrl} name={fixture.awayTeam?.name || 'TBD'} size="lg" />
              <span className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">{fixture.awayTeam?.shortCode || 'TBD'}</span>
            </div>
          </div>
        </Link>
        
        <div className="border-t border-[var(--color-border)] pt-3 flex justify-between items-center">
          <p className="text-xs text-[var(--color-text-muted)] truncate max-w-[80%]">
            {fixture.series?.name || fixture.event?.name || `${fixture.format} Match ${fixture.matchNumber || ''}`}
            {fixture.venue && ` • ${fixture.venue}`}
          </p>
          <Link to={`/match/${fixture._id}`} className="text-xs font-medium text-[var(--color-pitch)] hover:text-[var(--color-pitch-dark)] flex items-center">
            {isLive ? 'Match Center' : 'Details'}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FixtureCard;
