import React from 'react';

const SkeletonCard = ({ type = 'fixture' }) => {
  if (type === 'fixture') {
    return (
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 shadow-card h-[200px] flex flex-col justify-between">
        <div className="flex justify-between items-center mb-4">
          <div className="skeleton w-16 h-5 rounded-full"></div>
          <div className="skeleton w-8 h-8 rounded-full"></div>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="skeleton w-12 h-8 rounded-sm"></div>
            <div className="skeleton w-10 h-4"></div>
          </div>
          <div className="flex flex-col items-center space-y-2">
            <div className="skeleton w-24 h-4"></div>
            <div className="skeleton w-16 h-3"></div>
          </div>
          <div className="flex flex-col items-center space-y-2">
            <div className="skeleton w-12 h-8 rounded-sm"></div>
            <div className="skeleton w-10 h-4"></div>
          </div>
        </div>
        
        <div className="border-t border-[var(--color-border)] pt-3 mt-4 flex justify-between">
          <div className="skeleton w-1/2 h-3"></div>
          <div className="skeleton w-16 h-3"></div>
        </div>
      </div>
    );
  }

  if (type === 'team') {
    return (
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 shadow-card h-[180px] flex flex-col">
        <div className="flex justify-between items-start mb-4 mt-2">
          <div className="skeleton w-16 h-10 rounded-sm"></div>
          <div className="skeleton w-8 h-8 rounded-full"></div>
        </div>
        <div className="skeleton w-3/4 h-6 mb-2"></div>
        <div className="skeleton w-1/4 h-4 mb-4"></div>
        
        <div className="mt-auto space-y-2">
          <div className="skeleton w-full h-8"></div>
        </div>
      </div>
    );
  }

  return <div className="skeleton w-full h-full rounded-xl"></div>;
};

export default SkeletonCard;
