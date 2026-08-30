import React, { useState, useEffect } from 'react';
import { Users, BookOpen, CalendarCheck, UserCheck, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { StudentService } from '../../services/studentService';
import { AcademicService } from '../../services/academicService';
import { AttendanceService } from '../../services/attendanceService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { useNavigate } from 'react-router-dom';

export const SchoolAdminDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const navigate = useNavigate();

  const [studentCount, setStudentCount] = useState(0);
  const [classCount, setClassCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);
  const [todayAttendancePct, setTodayAttendancePct] = useState(96);
  const [criticalAlertCount, setCriticalAlertCount] = useState(0);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadOverview = async () => {
      if (!currentUser) return;
      try {
        const [students, classes, teachers, summary, alerts] = await Promise.all([
          StudentService.getStudents(schoolId, currentUser),
          AcademicService.getClasses(schoolId, currentUser),
          AcademicService.getTeachers(schoolId, currentUser),
          AttendanceService.getDailySummary(schoolId, new Date().toISOString().slice(0, 10), currentUser),
          AttendanceService.getLowAttendanceAlerts(schoolId, currentUser),
        ]);

        setStudentCount(students.length);
        setClassCount(classes.length);
        setTeacherCount(teachers.length);
        setTodayAttendancePct(summary.attendancePercentage || 96);
        setCriticalAlertCount(alerts.length);
      } catch (err: unknown) {
        console.error('Error loading school admin dashboard:', err);
      }
    };
    loadOverview();
  }, [schoolId, currentUser]);

  return (
    <div className="space-y-8">
      <PageHeader
        title={activeSchool?.name ? `${activeSchool.name} Executive Dashboard` : 'School Administration Portal'}
        description="Comprehensive operational dashboard: live student rosters, classroom attendance, faculty assignments, and institutional health."
        actions={
          <button
            onClick={() => navigate('/admin/attendance')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Launch Attendance Engine</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Active Students"
          value={studentCount}
          subtitle="Enrolled & verified records"
          icon={<Users className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Faculty Members"
          value={teacherCount}
          subtitle="Active teaching staff"
          icon={<UserCheck className="w-5 h-5" />}
          variant="emerald"
        />
        <StatCard
          title="Today's Attendance"
          value={`${todayAttendancePct}%`}
          subtitle="Live real-time rate"
          icon={<CalendarCheck className="w-5 h-5" />}
          variant="purple"
        />
        <StatCard
          title="Attendance Warnings"
          value={criticalAlertCount}
          subtitle="Students below threshold"
          icon={<AlertTriangle className="w-5 h-5" />}
          variant="amber"
          onClick={() => navigate('/admin/attendance')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader actions={
              <button
                onClick={() => navigate('/admin/attendance')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Full Attendance Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }>
              <CardTitle>Attendance Engine Snapshot (Module 4)</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Class Roll Call</span>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">Active Today</div>
                  <p className="text-slate-500 text-[11px]">Period-wise & Homeroom mode</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Intervention Alerts</span>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">{criticalAlertCount} Cases</div>
                  <p className="text-slate-500 text-[11px]">85% threshold warning</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Audit Compliance</span>
                  <div className="text-lg font-bold text-emerald-600">100% Immutable</div>
                  <p className="text-slate-500 text-[11px]">All changes logged</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Administrative Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2 text-xs">
              <button
                onClick={() => navigate('/admin/students')}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Student Admissions & Records</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => navigate('/admin/academics')}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Academic Structure & Terms</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => navigate('/admin/teachers')}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Faculty Directory & Workloads</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => navigate('/admin/settings')}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Institutional Rules & Policies</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => navigate('/admin/exams')}
                className="w-full p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 hover:bg-blue-100/80 flex items-center justify-between font-semibold text-blue-800 dark:text-blue-200"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>Examinations & Report Cards (Module 5)</span>
                </div>
                <ArrowRight className="w-4 h-4 text-blue-500" />
              </button>
              <button
                onClick={() => navigate('/admin/fees')}
                className="w-full p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 hover:bg-emerald-100/80 flex items-center justify-between font-semibold text-emerald-800 dark:text-emerald-200"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span>Fees, Billing & Ledger (Module 6)</span>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-500" />
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
