import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[var(--color-pitch-dark)] border-t border-[#2A4C3E] py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex justify-center md:justify-start items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 bg-[var(--color-gold)] rounded-full flex items-center justify-center opacity-80">
              <span className="font-display text-[var(--color-pitch-dark)] text-sm leading-none pt-0.5">C</span>
            </div>
            <span className="text-[var(--color-text-inverse)] font-display tracking-wider text-xl pt-1 opacity-80">
              CricSchedule
            </span>
          </div>
          
          <div className="flex justify-center space-x-6 md:order-2">
            <Link to="/about" className="text-[var(--color-text-inverse)] opacity-60 hover:opacity-100 hover:text-[var(--color-gold)] text-sm transition-colors">
              About
            </Link>
            <Link to="/privacy" className="text-[var(--color-text-inverse)] opacity-60 hover:opacity-100 hover:text-[var(--color-gold)] text-sm transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-[var(--color-text-inverse)] opacity-60 hover:opacity-100 hover:text-[var(--color-gold)] text-sm transition-colors">
              Terms
            </Link>
          </div>
          
          <div className="mt-8 md:mt-0 md:order-1">
            <p className="text-center text-[var(--color-text-inverse)] opacity-50 text-sm">
              &copy; {new Date().getFullYear()} CricSchedule. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
