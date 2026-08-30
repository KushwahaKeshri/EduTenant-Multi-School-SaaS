import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  BookOpen,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  FileText,
  Bell,
  Users,
  Award,
  DollarSign,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';
import { AttendanceService } from '../../services/attendanceService';
import { StudentAttendanceStats } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { useNavigate } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { activeStudent, notices } = usePortal();
  const navigate = useNavigate();

  const [stats, setStats] = useState<StudentAttendanceStats | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';
  const studentId = activeStudent?.id || 'st_lucas_01';

  useEffect(() => {
    const loadStats = async () => {
      if (!currentUser) return;
      try {
        const data = await AttendanceService.getStudentAttendanceStats(
          schoolId,
          studentId === 'stu_greenwood_001' ? 'st_lucas_01' : studentId,
          currentUser
        );
        setStats(data);
      } catch (err: unknown) {
        console.error('Failed to load student stats:', err);
      }
    };
    loadStats();
  }, [schoolId, studentId, currentUser]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Student Space — Welcome, ${activeStudent?.firstName || 'Lucas'}`}
        description="Unified academic dashboard: track class schedules, submit assignments, view verified attendance and official documents."
        actions={
          <button
            onClick={() => navigate('/student/attendance')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Attendance Records</span>
          </button>
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Overall Attendance"
          value={stats ? `${stats.attendancePercentage}%` : '96%'}
          subtitle={stats?.warningStatus === 'NORMAL' ? 'In Good Standing (≥85%)' : 'Attention Required'}
          icon={<CalendarCheck className="w-5 h-5" />}
          variant={stats?.warningStatus === 'NORMAL' ? 'emerald' : 'red'}
        />
        <StatCard
          title="Days Present"
          value={stats?.presentDays || 22}
          subtitle={`Out of ${stats?.totalDays || 23} total working days`}
          icon={<ShieldCheck className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Enrolled Grade"
          value={activeStudent?.className || 'Grade 10'}
          subtitle={`Section: ${activeStudent?.sectionName || '10-A'}`}
          icon={<BookOpen className="w-5 h-5" />}
          variant="purple"
        />
        <StatCard
          title="Roll Number"
          value={activeStudent?.rollNumber || '101'}
          subtitle={`Adm: ${activeStudent?.admissionNumber || 'GIA-2025-0101'}`}
          icon={<Users className="w-5 h-5" />}
          variant="amber"
        />
      </div>

      {/* Quick Navigation Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigate('/student/timetable')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              Class Timetable
            </div>
            <div className="text-[11px] text-slate-500">
              Check today's period schedule
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/student/assignments')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              Homework & Tasks
            </div>
            <div className="text-[11px] text-slate-500">
              Submit pending assignments
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/student/documents')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              Document Vault
            </div>
            <div className="text-[11px] text-slate-500">
              Bonafide certificate & transcripts
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/student/profile')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              My Profile
            </div>
            <div className="text-[11px] text-slate-500">
              Request data correction
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
        </button>
      </div>

      {/* Main Split: Attendance summary & Academic alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader actions={
              <button
                onClick={() => navigate('/student/attendance')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Full Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }>
              <CardTitle>Attendance Insights & Academic Compliance</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Current Standing</span>
                  <Badge variant={stats?.warningStatus === 'NORMAL' ? 'emerald' : 'red'}>
                    {stats?.warningStatus === 'NORMAL' ? 'Compliant' : 'Warning'}
                  </Badge>
                </div>
                <p className="text-slate-500 text-xs">
                  Your attendance is securely recorded and synced with the school ledger in real-time. Minimum mandatory requirement for semester examinations is 85%.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/student/exams')}
                  className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-bold text-xs flex items-center justify-between hover:bg-blue-100 transition-colors text-left"
                >
                  <div>
                    <div>Term Examinations</div>
                    <div className="text-[11px] font-normal text-slate-500">View published report cards</div>
                  </div>
                  <Award className="w-4 h-4 text-blue-600" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/student/fees')}
                  className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-between hover:bg-emerald-100 transition-colors text-left"
                >
                  <div>
                    <div>Tuition & Fees</div>
                    <div className="text-[11px] font-normal text-slate-500">Download payment receipts</div>
                  </div>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notices Tray */}
        <div>
          <Card>
            <CardHeader actions={
              <button
                onClick={() => navigate('/student/notices')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>All Circulars</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }>
              <CardTitle>School Notices & Circulars</CardTitle>
            </CardHeader>
            <CardContent className="p-4 text-xs space-y-3">
              {notices.slice(0, 3).map((notice) => (
                <div
                  key={notice.id}
                  onClick={() => navigate('/student/notices')}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-800 transition-all cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">
                      {notice.category}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(notice.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                    {notice.title}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {notice.description}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
