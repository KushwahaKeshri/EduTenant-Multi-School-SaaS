import React from 'react';
import { Building2, ShieldCheck, UserCheck, Bell, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';
import { useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
  const { currentUser } = useAuth();
  const { schools, activeSchool, setActiveSchool } = useSchool();
  const { unreadNotificationCount, activeStudent } = usePortal();
  const navigate = useNavigate();

  const isPortalUser = currentUser?.role === 'STUDENT' || currentUser?.role === 'PARENT';
  const notificationsPath = currentUser?.role === 'STUDENT' ? '/student/notifications' : '/parent/notifications';

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* School Tenant Selector (if user has multi-school access) */}
      <div className="flex items-center gap-3">
        <Building2 className="w-4 h-4 text-slate-400" />
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">School Partition:</span>
          {currentUser?.role === 'SUPER_ADMIN' ? (
            <select
              value={activeSchool?.id}
              onChange={(e) => {
                const match = schools.find((s) => s.id === e.target.value);
                if (match) setActiveSchool(match);
              }}
              className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 focus:outline-hidden"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {activeSchool?.name || 'School Tenant'}
            </span>
          )}
        </div>
      </div>

      {/* Right Stats & Badge & Notification Bell */}
      <div className="flex items-center gap-3">
        {currentUser?.role === 'PARENT' && activeStudent && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold">
            <User className="w-3.5 h-3.5 text-blue-500" />
            <span>Active Ward: {activeStudent.fullName}</span>
          </div>
        )}

        <div className="hidden md:flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Tenant Isolated</span>
        </div>

        {isPortalUser && (
          <button
            type="button"
            onClick={() => navigate(notificationsPath)}
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>
        )}
      </div>
    </header>
  );
};
