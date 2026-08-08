import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Stats from './components/Stats';
import IssueForm from './components/IssueForm';
import IssueFilters from './components/IssueFilters';
import IssueList from './components/IssueList';
import { getIssues, createIssue, updateIssue, deleteIssue } from './services/api';

export default function App() {
  const [issues, setIssues] = useState([]);
  const [globalIssuesForStats, setGlobalIssuesForStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: 'all', category: 'all' });
  const [toast, setToast] = useState(null);

  // Show a floating temporary toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch all issues (unfiltered) for accurate top-level dashboard statistics
  const fetchGlobalStatsData = useCallback(async () => {
    try {
      const allData = await getIssues({});
      setGlobalIssuesForStats(allData);
    } catch (err) {
      console.warn('Could not fetch global stats data:', err);
    }
  }, []);

  // Fetch filtered issues for the issue list
  const fetchFilteredIssues = useCallback(async (currentFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getIssues(currentFilters);
      setIssues(data);
    } catch (err) {
      setError(err.message || 'Unable to connect to backend server. Make sure Django is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchGlobalStatsData();
    fetchFilteredIssues(filters);
  }, [filters, fetchGlobalStatsData, fetchFilteredIssues]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({ status: 'all', category: 'all' });
  };

  // Handle new issue creation
  const handleCreateIssue = async (newIssueData) => {
    const created = await createIssue(newIssueData);
    showToast(`Issue #${created.id} "${created.title}" reported successfully!`, 'success');
    await fetchGlobalStatsData();
    await fetchFilteredIssues(filters);
    return created;
  };

  // Handle status update
  const handleStatusChange = async (issueId, newStatus) => {
    try {
      const updated = await updateIssue(issueId, { status: newStatus });
      showToast(`Status updated to ${newStatus.toUpperCase()}`, 'success');
      
      // Update local state immediately for instant feedback
      setIssues((prev) =>
        prev.map((item) => (item.id === issueId ? { ...item, status: newStatus } : item))
      );
      
      await fetchGlobalStatsData();
      
      // If current filter excludes new status, refetch list
      if (filters.status !== 'all' && filters.status !== newStatus) {
        await fetchFilteredIssues(filters);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
      throw err;
    }
  };

  // Handle issue deletion
  const handleDeleteIssue = async (issueId) => {
    try {
      await deleteIssue(issueId);
      showToast('Issue deleted successfully.', 'success');
      
      // Update local state immediately
      setIssues((prev) => prev.filter((item) => item.id !== issueId));
      
      await fetchGlobalStatsData();
      await fetchFilteredIssues(filters);
    } catch (err) {
      showToast(err.message || 'Failed to delete issue', 'error');
      throw err;
    }
  };

  // Compute stats dynamically from unfiltered dataset
  const stats = {
    total: globalIssuesForStats.length,
    open: globalIssuesForStats.filter((i) => i.status === 'open').length,
    inProgress: globalIssuesForStats.filter((i) => i.status === 'in_progress').length,
    resolved: globalIssuesForStats.filter((i) => i.status === 'resolved').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      {/* Floating Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 transition-all duration-300 animate-bounce-short">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-sm font-semibold ${
              toast.type === 'success'
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-rose-600 text-white border-rose-700'
            }`}
          >
            {toast.type === 'success' ? (
              <svg className="w-5 h-5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-rose-200 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex-1 w-full space-y-7">
        {/* Top Section: Dynamic Dashboard Statistics */}
        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">Dashboard Statistics</h2>
          <Stats stats={stats} />
        </section>

        {/* Content Section: 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Issue Submission Form (Static on mobile/tablet, Sticky on desktop) */}
          <section className="w-full lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            <IssueForm onIssueCreated={handleCreateIssue} />
          </section>

          {/* Right Column: Filters and Issue Tracker List */}
          <section className="w-full lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Filter Controls */}
            <IssueFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />

            {/* Issue List */}
            <IssueList
              issues={issues}
              loading={loading}
              error={error}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteIssue}
              onRetry={() => {
                fetchGlobalStatsData();
                fetchFilteredIssues(filters);
              }}
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} CampusFix &bull; Civic Infrastructure & Maintenance Portal</span>
          <span className="text-slate-400">Zero DB Footprint (JSON Backed) &bull; Interview Ready</span>
        </div>
      </footer>
    </div>
  );
}
