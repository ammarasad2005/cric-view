import React from 'react';

const TeamFlag = ({ url, name, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-6 h-4',
    md: 'w-8 h-5',
    lg: 'w-12 h-8',
    xl: 'w-16 h-10'
  };

  return (
    <img 
      src={url} 
      alt={`${name} flag`} 
      className={`${sizeClasses[size]} object-cover border border-[var(--color-border)] rounded-sm`}
      onError={(e) => {
        // Fallback if flag SVG is missing
        e.target.style.display = 'none';
        e.target.parentElement.innerHTML = `<div class="${sizeClasses[size]} bg-gray-200 border border-gray-300 rounded-sm flex items-center justify-center text-[10px] font-bold text-gray-500">${name.substring(0,3).toUpperCase()}</div>`;
      }}
    />
  );
};

export default TeamFlag;
