import React, { useState } from 'react';

const CATEGORY_COLORS = {
  infrastructure: 'bg-orange-500/10 text-orange-700 border-orange-300/80 ring-1 ring-orange-500/10',
  cleanliness: 'bg-teal-500/10 text-teal-700 border-teal-300/80 ring-1 ring-teal-500/10',
  electricity: 'bg-amber-500/10 text-amber-800 border-amber-300/80 ring-1 ring-amber-500/10',
  water: 'bg-sky-500/10 text-sky-700 border-sky-300/80 ring-1 ring-sky-500/10',
  internet: 'bg-indigo-500/10 text-indigo-700 border-indigo-300/80 ring-1 ring-indigo-500/10',
  security: 'bg-rose-500/10 text-rose-700 border-rose-300/80 ring-1 ring-rose-500/10',
  academic: 'bg-purple-500/10 text-purple-700 border-purple-300/80 ring-1 ring-purple-500/10',
  other: 'bg-slate-500/10 text-slate-700 border-slate-300/80 ring-1 ring-slate-500/10',
};

const STATUS_CONFIG = {
  open: {
    label: 'OPEN',
    badgeClass: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 border-amber-300 shadow-2xs',
    dotClass: 'bg-amber-500 animate-pulse',
  },
  in_progress: {
    label: 'IN PROGRESS',
    badgeClass: 'bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-900 border-indigo-300 shadow-2xs',
    dotClass: 'bg-indigo-600',
  },
  resolved: {
    label: 'RESOLVED',
    badgeClass: 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-emerald-300 shadow-2xs',
    dotClass: 'bg-emerald-500',
  },
};

export default function IssueCard({ issue, onStatusChange, onDelete }) {
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const statusInfo = STATUS_CONFIG[issue.status] || {
    label: (issue.status || 'UNKNOWN').toUpperCase(),
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  const categoryColorClass =
    CATEGORY_COLORS[issue.category?.toLowerCase()] ||
    'bg-slate-100 text-slate-700 border-slate-200';

  const handleStatusSelect = async (newStatus) => {
    if (newStatus === issue.status || updating) return;
    setUpdating(true);
    try {
      await onStatusChange(issue.id, newStatus);
    } catch (err) {
      console.error('Failed to change status:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteClick = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this issue?');
    if (!confirmed) return;

    setDeleting(true);
    try {
      await onDelete(issue.id);
    } catch (err) {
      console.error('Failed to delete issue:', err);
      setDeleting(false);
    }
  };

  // Format created date nicely
  const formatDate = (isoString) => {
    if (!isoString) return 'Recent';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return isoString;
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className={`bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-5 sm:p-6 ${deleting ? 'opacity-40 pointer-events-none' : ''}`}>
      {/* Top Header: Category and Status Badges */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-xl border capitalize ${categoryColorClass}`}
        >
          {issue.category}
        </span>

        <div className="flex items-center gap-2">
          {updating && (
            <span className="text-xs text-slate-400 animate-pulse font-medium">Updating...</span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-xl border tracking-wide ${statusInfo.badgeClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`}></span>
            {statusInfo.label}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-2">
        {issue.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-slate-600 mb-5 whitespace-pre-wrap leading-relaxed">
        {issue.description}
      </p>

      {/* Metadata & Actions Footer */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span>Reported by: <strong className="text-slate-800 font-semibold">{issue.reported_by || 'anonymous'}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(issue.created_at)}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Status Update Dropdown */}
          <div className="relative">
            <label htmlFor={`status-select-${issue.id}`} className="sr-only">Change Status</label>
            <select
              id={`status-select-${issue.id}`}
              value={issue.status}
              disabled={updating || deleting}
              onChange={(e) => handleStatusSelect(e.target.value)}
              className="text-xs font-bold px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer disabled:opacity-50 transition-colors shadow-2xs"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {/* Delete Button */}
          <button
            onClick={handleDeleteClick}
            disabled={deleting || updating}
            aria-label="Delete issue"
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 text-rose-700 border border-rose-200/90 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            {deleting ? (
              <svg className="animate-spin w-3.5 h-3.5 text-rose-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}
