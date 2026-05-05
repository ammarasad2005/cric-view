import React from 'react';

const IccRankBadge = ({ rank }) => {
  if (!rank) return null;

  const getRankStyles = (r) => {
    if (r === 1) return 'bg-[#FFF3C4] text-[var(--color-rank-gold)] border-[var(--color-rank-gold)]';
    if (r === 2) return 'bg-[#F3F4F6] text-[var(--color-rank-silver)] border-[var(--color-rank-silver)]';
    if (r === 3) return 'bg-[#FEF3C7] text-[var(--color-rank-bronze)] border-[var(--color-rank-bronze)]';
    return 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)] border-[var(--color-border)]';
  };

  return (
    <div className={`flex items-center justify-center w-7 h-7 rounded-full border font-mono text-[12px] font-medium ${getRankStyles(rank)}`}>
      {rank}
    </div>
  );
};

export default IccRankBadge;
