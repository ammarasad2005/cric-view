import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageWrapper from '../../components/layout/PageWrapper';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [scrapeLogs, setScrapeLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [usersRes, logsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/scrape-log')
        ]);
        setUsers(usersRes.data);
        setScrapeLogs(logsRes.data);
      } catch (error) {
        console.error("Failed to fetch admin data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const handleTriggerScrape = async () => {
    try {
      await api.post('/admin/scrape');
      alert("Scrape job triggered in background.");
    } catch (error) {
      alert("Failed to trigger scrape.");
    }
  };

  return (
    <PageWrapper>
      <div className="bg-[var(--color-admin-bg)] border-b border-[#2A4C3E] py-8 text-[var(--color-text-inverse)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="opacity-80">Manage users, view system logs, and trigger manual tasks.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">System Operations</h2>
          </div>
          <div className="bg-[var(--color-surface)] shadow-sm rounded-lg border border-[var(--color-border)] p-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-[var(--color-text-primary)]">Manual Scrape</h3>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">Trigger an immediate background scrape of all team schedules.</p>
            </div>
            <button
              onClick={handleTriggerScrape}
              className="bg-[var(--color-pitch-dark)] hover:bg-[var(--color-pitch)] text-[var(--color-text-inverse)] px-4 py-2 rounded-md font-medium transition-colors"
            >
              Run Scraper
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">Recent Scrape Logs</h2>
          <div className="bg-[var(--color-surface)] shadow-sm rounded-lg border border-[var(--color-border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--color-border)]">
                <thead className="bg-[var(--color-surface-alt)]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Source</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Found/Upserted</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[var(--color-border)]">
                  {loading ? (
                    <tr><td colSpan="4" className="px-6 py-4 text-center text-sm text-[var(--color-text-muted)]">Loading logs...</td></tr>
                  ) : scrapeLogs.length > 0 ? (
                    scrapeLogs.map((log) => (
                      <tr key={log._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-primary)]">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-primary)] capitalize">
                          {log.source}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            log.status === 'success' ? 'bg-green-100 text-green-800' :
                            log.status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-primary)]">
                          {log.recordsFound} / {log.recordsUpserted}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="4" className="px-6 py-4 text-center text-sm text-[var(--color-text-muted)]">No logs found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">Users Management</h2>
          <div className="bg-[var(--color-surface)] shadow-sm rounded-lg border border-[var(--color-border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--color-border)]">
                <thead className="bg-[var(--color-surface-alt)]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[var(--color-border)]">
                  {loading ? (
                    <tr><td colSpan="4" className="px-6 py-4 text-center text-sm text-[var(--color-text-muted)]">Loading users...</td></tr>
                  ) : users.length > 0 ? (
                    users.map((u) => (
                      <tr key={u._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[var(--color-text-primary)]">{u.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-muted)]">{u.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-primary)] capitalize">{u.role}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="4" className="px-6 py-4 text-center text-sm text-[var(--color-text-muted)]">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default AdminDashboard;
