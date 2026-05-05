import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import PageWrapper from '../../components/layout/PageWrapper';

const Preferences = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState({
    dayBefore: true,
    matchDay: true,
    toss: true,
    inningsBreak: true,
    dayEnd: true,
    result: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // We didn't build a specific GET endpoint for preferences yet in the mock api routes,
    // but typically it would be fetched here.
    // For now we just use the default state.
    setLoading(false);
  }, []);

  const handleChange = (e) => {
    const { name, checked } = e.target;
    setPreferences(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/notifications/preferences', preferences);
      setMessage('Preferences saved successfully.');
    } catch (error) {
      setMessage('Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageWrapper><div className="p-12 text-center">Loading...</div></PageWrapper>;

  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-[var(--color-surface)] shadow-card rounded-xl border border-[var(--color-border)] overflow-hidden">
          <div className="px-6 py-8 border-b border-[var(--color-border)]">
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Notification Preferences</h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Choose when you want to receive email alerts for the matches and series you follow.
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6">
            {message && (
              <div className={`mb-6 p-4 rounded-md text-sm ${message.includes('success') ? 'bg-[var(--color-live-bg)] text-[var(--color-pitch-dark)]' : 'bg-[var(--color-alert-bg)] text-[var(--color-alert)]'}`}>
                {message}
              </div>
            )}

            <div className="space-y-6">
              {[
                { name: 'dayBefore', label: 'Day Before Match', desc: 'Get a reminder 24 hours before a match starts.' },
                { name: 'matchDay', label: 'Match Day Morning', desc: 'Get a summary of matches happening today.' },
                { name: 'toss', label: 'Toss Result', desc: 'Alert when the toss happens and playing XIs are announced.' },
                { name: 'inningsBreak', label: 'Innings Break', desc: 'Scorecard summary at the end of an innings.' },
                { name: 'dayEnd', label: 'End of Day (Test Matches)', desc: 'Stumps summary for Test matches.' },
                { name: 'result', label: 'Match Result', desc: 'Final match result and post-match summary.' }
              ].map((pref) => (
                <div key={pref.name} className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id={pref.name}
                      name={pref.name}
                      type="checkbox"
                      checked={preferences[pref.name]}
                      onChange={handleChange}
                      className="focus:ring-[var(--color-pitch)] h-4 w-4 text-[var(--color-pitch-dark)] border-gray-300 rounded"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor={pref.name} className="font-medium text-[var(--color-text-primary)]">{pref.label}</label>
                    <p className="text-[var(--color-text-muted)]">{pref.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-[var(--color-pitch-dark)] text-[var(--color-text-inverse)] px-6 py-2 rounded-md font-medium hover:bg-[var(--color-pitch)] transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Preferences;
