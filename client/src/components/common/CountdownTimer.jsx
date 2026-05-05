import React, { useState, useEffect } from 'react';
import { differenceInSeconds, parseISO } from 'date-fns';

const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPassed: false
  });

  useEffect(() => {
    if (!targetDate) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const target = parseISO(targetDate);
      const totalSeconds = differenceInSeconds(target, now);

      if (totalSeconds <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true };
      }

      const days = Math.floor(totalSeconds / (3600 * 24));
      const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = Math.floor(totalSeconds % 60);

      return { days, hours, minutes, seconds, isPassed: false };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isPassed) return null;

  return (
    <div className="flex space-x-4">
      {[
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Minutes', value: timeLeft.minutes },
        { label: 'Seconds', value: timeLeft.seconds }
      ].map((unit, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] shadow-sm rounded-lg w-16 h-16 flex items-center justify-center mb-2">
            <span className="font-display text-[var(--text-countdown)] text-[var(--color-pitch-dark)] leading-none">{unit.value.toString().padStart(2, '0')}</span>
          </div>
          <span className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] font-medium">{unit.label}</span>
        </div>
      ))}
    </div>
  );
};

export default CountdownTimer;
