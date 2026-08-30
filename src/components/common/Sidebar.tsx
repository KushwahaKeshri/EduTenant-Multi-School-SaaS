import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Award,
  DollarSign,
  Calendar,
  Settings,
  ShieldCheck,
  FileSpreadsheet,
  Clock,
  LogOut,
  UserCheck,
  Sparkles,
  Bell,
  FileText,
  CheckSquare,
  BarChart3,
  Activity,
  BrainCircuit,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';

export const Sidebar: React.FC = () => {
  const { currentUser, switchRole, logout } = useAuth();
  const { activeSchool } = useSchool();
  const { unreadNotificationCount, activeStudent } = usePortal();

  const role = currentUser?.role || 'SCHOOL_ADMIN';

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-blue-600 text-white shadow-xs'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-screen shrink-0 sticky top-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight block truncate">
            EduTenant SaaS
          </span>
          <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 block truncate">
            {activeSchool?.name || 'Multi-Tenant Core'}
          </span>
        </div>
      </div>

      {/* Role Switcher Sandbox Bar */}
      <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
          Demo Persona Switcher
        </label>
        <select
          value={role}
          onChange={(e) => switchRole(e.target.value as any)}
          className="w-full text-xs font-semibold py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden"
        >
          <option value="SUPER_ADMIN">Global SaaS Admin</option>
          <option value="SCHOOL_ADMIN">School Administrator</option>
          <option value="ACCOUNTANT">Bursar / Accountant</option>
          <option value="TEACHER">Faculty Instructor (Vance)</option>
          <option value="STUDENT">Enrolled Student (Lucas)</option>
          <option value="PARENT">Parent / Guardian</option>
        </select>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
        {/* SUPER ADMIN NAVIGATION */}
        {role === 'SUPER_ADMIN' && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Global Platform
            </div>
            <NavLink to="/super-admin/dashboard" className={navItemClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>SaaS Platform Control</span>
            </NavLink>
            <NavLink to="/super-admin/tenants" className={navItemClass}>
              <Building2 className="w-4 h-4" />
              <span>Tenant Schools</span>
            </NavLink>
            <NavLink to="/super-admin/audit" className={navItemClass}>
              <ShieldCheck className="w-4 h-4" />
              <span>Global Audit Logs</span>
            </NavLink>
          </>
        )}

        {/* SCHOOL ADMIN & ACCOUNTANT NAVIGATION */}
        {(role === 'SCHOOL_ADMIN' || (role as string) === 'ACCOUNTANT') && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Administration & Finance
            </div>
            <NavLink to="/admin/dashboard" className={navItemClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>School Dashboard</span>
            </NavLink>
            <NavLink to="/admin/students" className={navItemClass}>
              <Users className="w-4 h-4" />
              <span>Student Admissions</span>
            </NavLink>
            <NavLink to="/admin/academics" className={navItemClass}>
              <BookOpen className="w-4 h-4" />
              <span>Academic Structure</span>
            </NavLink>
            <NavLink to="/admin/teachers" className={navItemClass}>
              <UserCheck className="w-4 h-4" />
              <span>Faculty Workloads</span>
            </NavLink>
            <NavLink to="/admin/attendance" className={navItemClass}>
              <CalendarCheck className="w-4 h-4" />
              <span>Attendance Engine</span>
            </NavLink>
            <NavLink to="/admin/timetable" className={navItemClass}>
              <Clock className="w-4 h-4" />
              <span>Timetable Engine</span>
            </NavLink>
            <NavLink to="/admin/rooms" className={navItemClass}>
              <Building2 className="w-4 h-4" />
              <span>Room & Facility Matrix</span>
            </NavLink>
            <NavLink to="/admin/exams" className={navItemClass}>
              <Award className="w-4 h-4" />
              <span>Exams & Report Cards</span>
            </NavLink>
            <NavLink to="/admin/fees" className={navItemClass}>
              <DollarSign className="w-4 h-4" />
              <span>Fees & Financial Ledger</span>
            </NavLink>
            <NavLink to="/admin/settings" className={navItemClass}>
              <Settings className="w-4 h-4" />
              <span>School Settings</span>
            </NavLink>

            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 pt-3 border-t border-slate-100 dark:border-slate-800">
              Public Website & CMS
            </div>
            <NavLink to="/admin/cms" className={navItemClass}>
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Website & CMS Studio</span>
            </NavLink>
            <NavLink to="/admin/cms/facilities" className={navItemClass}>
              <Building2 className="w-4 h-4" />
              <span>Campus Facilities</span>
            </NavLink>
            <NavLink to="/admin/cms/news" className={navItemClass}>
              <FileText className="w-4 h-4" />
              <span>News & Dispatches</span>
            </NavLink>
            <NavLink to="/admin/cms/inquiries" className={navItemClass}>
              <Bell className="w-4 h-4" />
              <span>Admission Inquiries</span>
            </NavLink>
            <a
              href={`/school/${activeSchool?.slug || 'greenwood-public-school'}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all mt-2"
            >
              <span>View Public Website</span>
              <span className="text-[10px]">↗</span>
            </a>
          </>
        )}

        {/* TEACHER PORTAL */}
        {role === 'TEACHER' && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Faculty Portal
            </div>
            <NavLink to="/teacher/dashboard" className={navItemClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Teacher Dashboard</span>
            </NavLink>
            <NavLink to="/teacher/timetable" className={navItemClass}>
              <Clock className="w-4 h-4" />
              <span>My Class Schedule</span>
            </NavLink>
            <NavLink to="/teacher/assignments" className={navItemClass}>
              <CheckSquare className="w-4 h-4" />
              <span>Assignments & Grading</span>
            </NavLink>
            <NavLink to="/teacher/attendance" className={navItemClass}>
              <CalendarCheck className="w-4 h-4" />
              <span>Class Roll Call</span>
            </NavLink>
            <NavLink to="/teacher/exams" className={navItemClass}>
              <Award className="w-4 h-4" />
              <span>Grading & Marks Entry</span>
            </NavLink>
          </>
        )}

        {/* STUDENT PORTAL */}
        {role === 'STUDENT' && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Student Space
            </div>
            <NavLink to="/student/dashboard" className={navItemClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>My Academic Hub</span>
            </NavLink>
            <NavLink to="/student/timetable" className={navItemClass}>
              <Clock className="w-4 h-4" />
              <span>Class Timetable</span>
            </NavLink>
            <NavLink to="/student/assignments" className={navItemClass}>
              <CheckSquare className="w-4 h-4" />
              <span>Homework & Tasks</span>
            </NavLink>
            <NavLink to="/student/attendance" className={navItemClass}>
              <CalendarCheck className="w-4 h-4" />
              <span>Attendance Records</span>
            </NavLink>
            <NavLink to="/student/exams" className={navItemClass}>
              <Award className="w-4 h-4" />
              <span>Report Cards & Grades</span>
            </NavLink>
            <NavLink to="/student/fees" className={navItemClass}>
              <DollarSign className="w-4 h-4" />
              <span>Fee Invoices & Payments</span>
            </NavLink>
            <NavLink to="/student/documents" className={navItemClass}>
              <ShieldCheck className="w-4 h-4" />
              <span>Official Document Vault</span>
            </NavLink>
            <NavLink to="/student/notices" className={navItemClass}>
              <Bell className="w-4 h-4" />
              <span>Notice Board</span>
            </NavLink>
            <NavLink to="/student/profile" className={navItemClass}>
              <Users className="w-4 h-4" />
              <span>My Profile</span>
            </NavLink>
            <NavLink to="/student/notifications" className={navItemClass}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4" />
                  <span>Alerts & Notifications</span>
                </div>
                {unreadNotificationCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                    {unreadNotificationCount}
                  </span>
                )}
              </div>
            </NavLink>
          </>
        )}

        {/* PARENT PORTAL */}
        {role === 'PARENT' && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 flex items-center justify-between">
              <span>Parent Portal</span>
              {activeStudent && (
                <span className="text-[9px] font-bold text-blue-600 dark:text-blue-400 truncate max-w-[80px]">
                  {activeStudent.firstName}
                </span>
              )}
            </div>
            <NavLink to="/parent/dashboard" className={navItemClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Guardian Dashboard</span>
            </NavLink>
            <NavLink to="/parent/timetable" className={navItemClass}>
              <Clock className="w-4 h-4" />
              <span>Ward Timetable</span>
            </NavLink>
            <NavLink to="/parent/assignments" className={navItemClass}>
              <CheckSquare className="w-4 h-4" />
              <span>Ward Homework</span>
            </NavLink>
            <NavLink to="/parent/attendance" className={navItemClass}>
              <CalendarCheck className="w-4 h-4" />
              <span>Ward Attendance Logs</span>
            </NavLink>
            <NavLink to="/parent/exams" className={navItemClass}>
              <Award className="w-4 h-4" />
              <span>Ward Report Cards</span>
            </NavLink>
            <NavLink to="/parent/fees" className={navItemClass}>
              <DollarSign className="w-4 h-4" />
              <span>Ward Fee Invoices</span>
            </NavLink>
            <NavLink to="/parent/documents" className={navItemClass}>
              <ShieldCheck className="w-4 h-4" />
              <span>Official Documents</span>
            </NavLink>
            <NavLink to="/parent/notices" className={navItemClass}>
              <Bell className="w-4 h-4" />
              <span>School Circulars</span>
            </NavLink>
            <NavLink to="/parent/profile" className={navItemClass}>
              <Users className="w-4 h-4" />
              <span>Ward Profile</span>
            </NavLink>
            <NavLink to="/parent/notifications" className={navItemClass}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4" />
                  <span>Alerts & Notifications</span>
                </div>
                {unreadNotificationCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                    {unreadNotificationCount}
                  </span>
                )}
              </div>
            </NavLink>
          </>
        )}
      </nav>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold flex items-center justify-center text-xs shrink-0">
            {currentUser?.displayName?.[0] || 'U'}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-900 dark:text-white block truncate">
              {currentUser?.displayName || 'Active User'}
            </span>
            <span className="text-[10px] text-slate-400 block truncate">
              {role.replace('_', ' ')}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          title="Sign out / Reset"
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
