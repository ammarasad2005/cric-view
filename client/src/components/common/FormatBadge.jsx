import React from 'react';

const FormatBadge = ({ format }) => {
  const getFormatStyles = (fmt) => {
    switch (fmt) {
      case 'Test':
        return 'bg-[var(--color-test-bg)] text-[var(--color-test)]';
      case 'ODI':
        return 'bg-[var(--color-odi-bg)] text-[var(--color-odi)]';
      case 'T20I':
        return 'bg-[var(--color-t20i-bg)] text-[var(--color-t20i)]';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase ${getFormatStyles(format)}`}>
      {format}
    </span>
  );
};

export default FormatBadge;
