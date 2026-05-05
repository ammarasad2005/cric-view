import React from 'react';

const StatusPill = ({ status }) => {
  const getStatusStyles = (stat) => {
    switch (stat) {
      case 'live':
        return 'bg-[var(--color-live-bg)] text-[var(--color-live)]';
      case 'upcoming':
        return 'bg-blue-100 text-[var(--color-upcoming)]';
      case 'completed':
        return 'bg-gray-100 text-[var(--color-completed)]';
      case 'cancelled':
      case 'postponed':
        return 'bg-[var(--color-alert-bg)] text-[var(--color-alert)]';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${getStatusStyles(status)}`}>
      {status}
    </span>
  );
};

export default StatusPill;
