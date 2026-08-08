import React from 'react';

export default function Stats({ stats }) {
  const statCards = [
    {
      title: 'Total Issues',
      value: stats.total,
      textColor: 'text-slate-900',
      bgColor: 'bg-gradient-to-br from-white to-slate-50',
      borderColor: 'border-slate-200/90',
      glowColor: 'group-hover:border-slate-400/50',
      iconBg: 'bg-gradient-to-tr from-slate-800 to-slate-700 text-white shadow-md shadow-slate-900/15',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      )
    },
    {
      title: 'Open',
      value: stats.open,
      textColor: 'text-amber-900',
      bgColor: 'bg-gradient-to-br from-amber-50/70 to-orange-50/40',
      borderColor: 'border-amber-200/90',
      glowColor: 'group-hover:border-amber-400/60',
      iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )
    },
    {
      title: 'In Progress',
      value: stats.inProgress,
      textColor: 'text-indigo-900',
      bgColor: 'bg-gradient-to-br from-indigo-50/70 to-violet-50/40',
      borderColor: 'border-indigo-200/90',
      glowColor: 'group-hover:border-indigo-400/60',
      iconBg: 'bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
    {
      title: 'Resolved',
      value: stats.resolved,
      textColor: 'text-emerald-900',
      bgColor: 'bg-gradient-to-br from-emerald-50/70 to-teal-50/40',
      borderColor: 'border-emerald-200/90',
      glowColor: 'group-hover:border-emerald-400/60',
      iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/25',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
      {statCards.map((stat, idx) => (
        <div
          key={idx}
          className={`group relative p-4 sm:p-5 rounded-2xl border ${stat.borderColor} ${stat.bgColor} ${stat.glowColor} shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between overflow-hidden`}
        >
          <div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">{stat.title}</p>
            <p className={`text-2xl sm:text-4xl font-extrabold mt-1 tracking-tight ${stat.textColor}`}>
              {stat.value}
            </p>
          </div>
          <div className={`p-3 rounded-2xl ${stat.iconBg} transform group-hover:scale-105 transition-transform duration-200`}>
            {stat.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
