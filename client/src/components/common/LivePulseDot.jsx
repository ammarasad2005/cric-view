import React from 'react';

const LivePulseDot = () => {
  return (
    <div className="flex items-center space-x-1.5">
      <div className="live-dot"></div>
      <span className="text-[11px] font-bold text-[var(--color-live)] uppercase tracking-wider">Live</span>
    </div>
  );
};

export default LivePulseDot;
