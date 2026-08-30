import React, { ReactNode } from 'react';

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  variant?: 'blue' | 'emerald' | 'amber' | 'purple' | 'red' | 'slate';
  onClick?: () => void;
}> = ({ title, value, subtitle, icon, variant = 'blue', onClick }) => {
  const iconVariants = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  };

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-start justify-between ${
        onClick ? 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors' : ''
      }`}
    >
      <div className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
          {title}
        </span>
        <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{value}</div>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className={`p-2.5 rounded-xl shrink-0 ${iconVariants[variant]}`}>{icon}</div>
    </div>
  );
};

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading records...' }) => {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
      <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      <span className="text-xs font-semibold text-slate-500">{message}</span>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  icon: ReactNode;
  action?: ReactNode;
}> = ({ title, description, icon, action }) => {
  return (
    <div className="py-14 px-4 flex flex-col items-center justify-center text-center max-w-md mx-auto">
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 text-slate-400 mb-3">{icon}</div>
      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h4>
      <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">{description}</p>
      {action}
    </div>
  );
};
