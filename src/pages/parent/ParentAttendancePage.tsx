import React, { useState, useEffect } from 'react';
import { CalendarCheck, ShieldCheck, Filter, Download, Info } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';
import { AttendanceService } from '../../services/attendanceService';
import { StudentAttendance, StudentAttendanceStats } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';

export const ParentAttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { activeStudent } = usePortal();

  const [records, setRecords] = useState<StudentAttendance[]>([]);
  const [stats, setStats] = useState<StudentAttendanceStats | null>(null);
  const [filterMonth, setFilterMonth] = useState('ALL');

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';
  const wardStudentId = activeStudent?.id === 'stu_greenwood_001' ? 'st_lucas_01' : (activeStudent?.id || 'st_lucas_01');

  useEffect(() => {
    const loadWardAttendance = async () => {
      if (!currentUser || !activeStudent) return;
      try {
        const [recs, statData] = await Promise.all([
          AttendanceService.getStudentAttendanceRecords(schoolId, currentUser, {
            studentId: wardStudentId,
          }),
          AttendanceService.getStudentAttendanceStats(schoolId, wardStudentId, currentUser),
        ]);
        setRecords(recs);
        setStats(statData);
      } catch (err: unknown) {
        console.error('Failed to load ward attendance history:', err);
      }
    };
    loadWardAttendance();
  }, [schoolId, wardStudentId, currentUser, activeStudent]);

  const filtered = records.filter((r) => {
    if (filterMonth === 'ALL') return true;
    return r.date.startsWith(filterMonth);
  });

  return (
    <div className="space-y-6">
      {/* Child Switcher for Parents */}
      <ChildSwitcher />

      <PageHeader
        title={`Ward Attendance Records — ${activeStudent?.fullName || 'Lucas Vance'}`}
        description="Comprehensive attendance ledger, verified date stamps, session types, and teacher remarks."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <option value="ALL">All Months</option>
              <option value="2026-08">August 2026</option>
              <option value="2026-09">September 2026</option>
              <option value="2026-10">October 2026</option>
            </select>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Attendance Rate"
          value={stats ? `${stats.attendancePercentage}%` : '96%'}
          subtitle="Target: ≥85%"
          icon={<CalendarCheck className="w-5 h-5" />}
          variant="emerald"
        />
        <StatCard
          title="Days Present"
          value={stats?.presentDays || 22}
          subtitle={`Out of ${stats?.totalDays || 23} total`}
          icon={<ShieldCheck className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Days Absent"
          value={stats?.absentDays || 0}
          subtitle="Unexcused missed"
          icon={<Info className="w-5 h-5" />}
          variant="amber"
        />
        <StatCard
          title="Classroom"
          value={activeStudent ? `${activeStudent.className} - ${activeStudent.sectionName}` : 'Grade 10-A'}
          subtitle={`Roll: ${activeStudent?.rollNumber || '101'}`}
          icon={<CalendarCheck className="w-5 h-5" />}
          variant="purple"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Log & Verification Seals</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Session</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Verification Type</th>
                  <th className="py-3.5 px-4">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No attendance entries recorded for this period.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                        {r.date}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{r.periodName || 'Daily Homeroom'}</td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            r.status === 'PRESENT'
                              ? 'emerald'
                              : r.status === 'ABSENT'
                              ? 'red'
                              : r.status === 'LATE'
                              ? 'amber'
                              : 'blue'
                          }
                        >
                          {r.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {r.isFinalized ? 'VERIFIED' : 'RECORDED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                        {r.remarks || 'Regular attendance recorded'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
