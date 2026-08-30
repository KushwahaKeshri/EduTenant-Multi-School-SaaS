import React from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { Users, CheckCircle, ChevronDown, Sparkles, UserCheck, ShieldCheck } from 'lucide-react';

interface ChildSwitcherProps {
  variant?: 'banner' | 'compact' | 'dropdown';
  className?: string;
}

export const ChildSwitcher: React.FC<ChildSwitcherProps> = ({ variant = 'banner', className = '' }) => {
  const { isParent, linkedChildren, activeStudent, switchChild } = usePortal();

  if (!isParent || linkedChildren.length === 0) {
    return null;
  }

  // Compact or Navbar variant
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">
          Active Child:
        </span>
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
          {linkedChildren.map(({ student, link }) => {
            const isSelected = activeStudent?.id === student.id;
            return (
              <button
                key={student.id}
                type="button"
                onClick={() => switchChild(student.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isSelected ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {student.firstName[0]}
                </div>
                <span>{student.fullName}</span>
                <span className={`text-[10px] ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  ({student.className})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Primary Banner variant for top of Dashboard or Pages
  return (
    <div
      className={`rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white dark:from-blue-950/40 dark:via-slate-900/60 dark:to-slate-900 p-4 sm:p-5 shadow-xs transition-all ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left: Active child info */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {activeStudent?.firstName?.[0] || 'W'}
            </div>
            <div
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center"
              title="Verified Student Link"
            >
              <CheckCircle className="w-2.5 h-2.5 text-white" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Guardian View Active
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold flex items-center gap-1 border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-2.5 h-2.5" />
                Verified Link
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {activeStudent?.fullName || 'Selected Ward'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{activeStudent?.className} - {activeStudent?.sectionName}</span>
              <span>•</span>
              <span>Adm: {activeStudent?.admissionNumber}</span>
              <span>•</span>
              <span>Roll: {activeStudent?.rollNumber}</span>
            </p>
          </div>
        </div>

        {/* Right: Child Selector controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-blue-100 dark:border-blue-900/40">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Switch Linked Ward:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {linkedChildren.map(({ student, link }) => {
              const isSelected = activeStudent?.id === student.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => switchChild(student.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {student.firstName[0]}
                  </div>
                  <div className="text-left">
                    <div className="leading-tight">{student.firstName} {student.lastName}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {student.className}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
