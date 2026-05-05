import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Fixtures', path: '/fixtures' },
    { name: 'Teams', path: '/teams' },
    { name: 'Live', path: '/live' },
  ];

  if (user) {
    navLinks.push({ name: 'My Teams', path: '/my-teams' });
    if (user.role === 'admin') {
      navLinks.push({ name: 'Admin', path: '/admin' });
    }
  }

  return (
    <nav className="bg-[var(--color-pitch-dark)] border-b border-[#2A4C3E] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-2">
              <div className="w-8 h-8 bg-[var(--color-gold)] rounded-full flex items-center justify-center">
                <span className="font-display text-[var(--color-pitch-dark)] text-xl leading-none pt-1">C</span>
              </div>
              <span className="font-display text-2xl text-[var(--color-text-inverse)] tracking-wide pt-1">
                CricSchedule
              </span>
            </Link>
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-[var(--color-gold)] text-[var(--color-gold)]'
                        : 'border-transparent text-[var(--color-text-inverse)] opacity-80 hover:opacity-100 hover:border-gray-300'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>
          </div>
          <div className="hidden md:ml-6 md:flex md:items-center md:space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-[var(--color-text-inverse)] opacity-80">
                  Welcome, {user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-[var(--color-pitch)] hover:bg-[#347b5b] text-[var(--color-text-inverse)] px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link
                  to="/login"
                  className="text-[var(--color-text-inverse)] hover:text-[var(--color-gold)] px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="bg-[var(--color-gold)] hover:bg-[var(--color-gold-bright)] text-[var(--color-pitch-dark)] px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[var(--color-text-inverse)] hover:text-[var(--color-gold)] focus:outline-none"
            >
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[var(--color-pitch-dark)] border-t border-[#2A4C3E]">
          <div className="pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    isActive
                      ? 'border-[var(--color-gold)] text-[var(--color-gold)] bg-[#2A4C3E]'
                      : 'border-transparent text-[var(--color-text-inverse)] hover:bg-[#2A4C3E] hover:border-gray-300'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>
          <div className="pt-4 pb-3 border-t border-[#2A4C3E]">
            {user ? (
              <div className="px-4 space-y-3">
                <div className="text-base font-medium text-[var(--color-text-inverse)]">{user.name}</div>
                <button
                  onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                  className="block w-full text-left px-4 py-2 bg-[var(--color-pitch)] text-[var(--color-text-inverse)] rounded-md text-base font-medium"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2 px-4">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-center w-full px-4 py-2 border border-transparent text-base font-medium rounded-md text-[var(--color-text-inverse)] bg-[var(--color-pitch)] hover:bg-[#347b5b]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-center w-full px-4 py-2 border border-transparent text-base font-medium rounded-md text-[var(--color-pitch-dark)] bg-[var(--color-gold)] hover:bg-[var(--color-gold-bright)]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
