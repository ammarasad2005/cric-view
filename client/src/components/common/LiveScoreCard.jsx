import React from 'react';
import LivePulseDot from './LivePulseDot';

const LiveScoreCard = ({ liveScore, homeTeam, awayTeam, matchStatus }) => {
  if (!liveScore) {
    return (
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-6 shadow-sm text-center">
        <p className="text-[var(--color-text-muted)]">Live score data is currently unavailable.</p>
      </div>
    );
  }

  const { innings, currentInnings, tossResult } = liveScore;
  const currInningsData = innings && innings[currentInnings - 1];

  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-card relative">
      {/* Decorative top border */}
      <div className="h-1 w-full bg-gradient-to-r from-[var(--color-pitch-dark)] to-[var(--color-pitch)]"></div>
      
      <div className="p-5">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-[var(--color-border)]">
          <LivePulseDot />
          {tossResult && tossResult.winner && (
            <span className="text-xs font-medium text-[var(--color-text-secondary)] bg-[var(--color-surface-alt)] px-2 py-1 rounded">
              {tossResult.winner} won the toss and elected to {tossResult.decision}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Teams and Scores */}
          <div className="space-y-4">
            {[homeTeam, awayTeam].map((team) => {
              // Find all innings for this team
              const teamInnings = innings?.filter(inn => 
                (inn.team === team._id || (inn.team && inn.team._id === team._id))
              ) || [];
              
              const isBatting = currInningsData?.team === team._id || (currInningsData?.team && currInningsData.team._id === team._id);

              return (
                <div key={team._id} className={`flex justify-between items-center p-3 rounded-lg ${isBatting ? 'bg-[var(--color-surface-alt)] border border-[var(--color-pitch-light)]' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <img src={team.flagUrl} alt={team.name} className="w-8 h-5 object-cover rounded-sm border border-gray-200" />
                    <span className={`font-bold ${isBatting ? 'text-[var(--color-pitch-dark)]' : 'text-[var(--color-text-primary)]'}`}>
                      {team.name}
                    </span>
                  </div>
                  
                  <div className="text-right flex space-x-2">
                    {teamInnings.length > 0 ? teamInnings.map((inn, idx) => (
                      <div key={idx} className={idx === teamInnings.length - 1 && isBatting ? "font-display text-2xl text-[var(--color-pitch-dark)]" : "font-semibold text-[var(--color-text-secondary)]"}>
                        {inn.score}/{inn.wickets} <span className="text-xs font-mono font-normal">({inn.overs})</span>
                      </div>
                    )) : (
                      <span className="text-sm text-[var(--color-text-muted)]">-</span>
                    )}
                  </div>
                </div>
              );
            })}
            
            {matchStatus && (
              <div className="text-sm font-medium text-[var(--color-pitch)] pt-2 text-center md:text-left">
                {matchStatus}
              </div>
            )}
          </div>

          {/* Current Details (Batsmen/Bowlers) */}
          <div className="border-t md:border-t-0 md:border-l border-[var(--color-border)] pt-4 md:pt-0 md:pl-6">
            {currInningsData ? (
              <div className="space-y-4">
                {/* Current Run Rate */}
                <div className="flex justify-between text-sm text-[var(--color-text-secondary)] mb-2">
                  <span>CRR: <span className="font-mono font-semibold">{currInningsData.runRate || '0.00'}</span></span>
                  {currInningsData.requiredRate && (
                    <span>REQ: <span className="font-mono font-semibold">{currInningsData.requiredRate}</span></span>
                  )}
                </div>

                {/* Batsmen */}
                {currInningsData.batsmen && currInningsData.batsmen.length > 0 && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1 border-b pb-1">
                      <div className="col-span-6">Batter</div>
                      <div className="col-span-2 text-right">R</div>
                      <div className="col-span-2 text-right">B</div>
                      <div className="col-span-2 text-right">SR</div>
                    </div>
                    {currInningsData.batsmen.map((bat, idx) => (
                      <div key={idx} className="grid grid-cols-12 text-sm items-center">
                        <div className="col-span-6 font-medium text-[var(--color-text-primary)] truncate flex items-center">
                          {bat.name} {bat.isOnStrike && <span className="text-[var(--color-pitch)] ml-1">*</span>}
                        </div>
                        <div className="col-span-2 text-right font-bold">{bat.runs}</div>
                        <div className="col-span-2 text-right text-[var(--color-text-secondary)]">{bat.balls}</div>
                        <div className="col-span-2 text-right text-xs text-[var(--color-text-muted)]">
                          {bat.balls > 0 ? ((bat.runs / bat.balls) * 100).toFixed(1) : '0.0'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Bowlers */}
                {currInningsData.bowlers && currInningsData.bowlers.length > 0 && (
                  <div className="space-y-2 mt-4 pt-3 border-t border-[var(--color-border)]">
                    <div className="grid grid-cols-12 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1 border-b pb-1">
                      <div className="col-span-6">Bowler</div>
                      <div className="col-span-2 text-right">O</div>
                      <div className="col-span-2 text-right">R</div>
                      <div className="col-span-2 text-right">W</div>
                    </div>
                    {currInningsData.bowlers.map((bowl, idx) => (
                      <div key={idx} className="grid grid-cols-12 text-sm items-center">
                        <div className="col-span-6 font-medium text-[var(--color-text-primary)] truncate">
                          {bowl.name}
                        </div>
                        <div className="col-span-2 text-right text-[var(--color-text-secondary)]">{bowl.overs}</div>
                        <div className="col-span-2 text-right text-[var(--color-text-secondary)]">{bowl.runs}</div>
                        <div className="col-span-2 text-right font-bold text-[var(--color-pitch-dark)]">{bowl.wickets}</div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Recent Overs */}
                {currInningsData.recentOvers && (
                  <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center">
                    <span className="text-xs text-[var(--color-text-muted)] uppercase mr-2 font-medium">Recent:</span>
                    <div className="flex space-x-1 overflow-x-auto pb-1">
                      {currInningsData.recentOvers.split(' ').map((ball, idx) => {
                        let bgColor = 'bg-gray-100';
                        let textColor = 'text-gray-700';
                        if (ball === 'W') { bgColor = 'bg-[var(--color-alert)]'; textColor = 'text-white'; }
                        else if (ball === '4' || ball === '6') { bgColor = 'bg-[var(--color-pitch-dark)]'; textColor = 'text-white'; }
                        
                        return (
                          <span key={idx} className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${bgColor} ${textColor}`}>
                            {ball}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[var(--color-text-muted)]">
                Detailed scorecard not available yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveScoreCard;
