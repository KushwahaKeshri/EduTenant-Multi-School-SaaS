import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Award,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { AttendanceService } from '../../services/attendanceService';
import { MockDataStore } from '../../services/mockDataStore';
import {
  StudentAttendance,
  StudentAttendanceStats,
  AttendanceSettings,
  Student,
} from '../../types';

export const StudentAttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StudentAttendanceStats | null>(null);
  const [records, setRecords] = useState<StudentAttendance[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadStudentAttendance = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        // Resolve student
        let targetStudentId = currentUser.uid;
        const allStudents = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
        const match = allStudents.find(
          (s) => s.userId === currentUser.uid || s.id === currentUser.uid || s.email === currentUser.email
        );
        if (match) {
          targetStudentId = match.id;
        } else if (allStudents.length > 0) {
          targetStudentId = allStudents[0].id;
        }

        const [attStats, attRecords, attSettings] = await Promise.all([
          AttendanceService.getStudentAttendanceStats(schoolId, targetStudentId, currentUser),
          AttendanceService.getStudentAttendanceRecords(schoolId, currentUser, {
            studentId: targetStudentId,
          }),
          AttendanceService.getSettings(schoolId, currentUser),
        ]);

        setStats(attStats);
        setRecords(attRecords.sort((a, b) => b.date.localeCompare(a.date)));
        setSettings(attSettings);
      } catch (err: unknown) {
        console.error('Error loading student attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStudentAttendance();
  }, [currentUser, schoolId]);

  const filteredRecords = records.filter((r) => {
    if (selectedMonth === 'ALL') return true;
    return r.date.startsWith(selectedMonth);
  });

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Attendance Records & Progress
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified daily attendance ledger and academic requirement tracker
            </p>
          </div>
        </div>
      </div>

      {/* Warning Banner if below threshold */}
      {stats && stats.warningStatus !== 'NORMAL' && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 ${
            stats.warningStatus === 'CRITICAL'
              ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-800 dark:text-red-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
          }`}
        >
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div className="text-xs">
            <strong className="font-bold block">
              {stats.warningStatus === 'CRITICAL'
                ? 'Critical Attendance Advisory'
                : 'Attendance Warning Advisory'}
            </strong>
            <span>
              Your attendance rate ({stats.attendancePercentage}%) is below the required threshold (
              {settings?.warningThreshold || 85}%). Please consult with your class instructor.
            </span>
          </div>
        </div>
      )}

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            Attendance Rate
          </span>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {stats ? `${stats.attendancePercentage}%` : '100%'}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Total academic sessions</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 block">
            Present Sessions
          </span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {stats?.presentDays || 0}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Full attendance</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-red-600 block">
            Absences Logged
          </span>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {stats?.absentDays || 0}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Unexcused missed sessions</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 block">
            Late Arrivals
          </span>
          <div className="text-2xl font-bold text-amber-600 mt-1">
            {stats?.lateDays || 0}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Recorded late marks</span>
        </div>
      </div>

      {/* Monthly Breakdown Table */}
      {stats && stats.monthlyBreakdown && stats.monthlyBreakdown.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Monthly Attendance Trend
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {stats.monthlyBreakdown.map((m) => (
              <div
                key={m.month}
                className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
              >
                <div>
                  <strong className="text-slate-800 dark:text-slate-200 block">{m.month}</strong>
                  <span className="text-[10px] text-slate-400">
                    {m.present}/{m.total} days present
                  </span>
                </div>
                <span
                  className={`font-bold text-xs px-2 py-0.5 rounded ${
                    m.percentage >= 85
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {m.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Attendance History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-700 dark:text-slate-300">
            Attendance Log Ledger ({records.length} Records)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Session / Period</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Verified By</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {r.date}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {r.periodName || 'Homeroom Daily'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          r.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : r.status === 'LATE'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : r.status === 'HALF_DAY'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            : r.status === 'EXCUSED'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{r.markedByName || 'Class Teacher'}</td>
                    <td className="py-3 px-4 text-slate-500 italic">{r.remarks || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
