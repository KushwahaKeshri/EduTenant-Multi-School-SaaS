import React, { useState, useEffect } from 'react';
import {
  Users,
  CalendarCheck,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Award,
  DollarSign,
  Clock,
  BookOpen,
  FileText,
  Bell,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';
import { AttendanceService } from '../../services/attendanceService';
import { StudentAttendanceStats, Invoice } from '../../types';
import { MockDataStore } from '../../services/mockDataStore';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import { useNavigate } from 'react-router-dom';

export const ParentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { activeStudent } = usePortal();
  const navigate = useNavigate();

  const [stats, setStats] = useState<StudentAttendanceStats | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadWardData = async () => {
      if (!currentUser || !activeStudent) return;
      setLoading(true);
      try {
        // Attendance stats for selected ward
        const data = await AttendanceService.getStudentAttendanceStats(
          schoolId,
          activeStudent.id === 'stu_greenwood_001' ? 'st_lucas_01' : activeStudent.id,
          currentUser
        );
        setStats(data);

        // Invoices for selected ward
        const allInvoices = MockDataStore.getInvoices().filter(
          (inv) => inv.schoolId === schoolId && inv.studentId === activeStudent.id
        );
        setInvoices(allInvoices);
      } catch (err: unknown) {
        console.error('Failed to load ward dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadWardData();
  }, [schoolId, currentUser, activeStudent?.id]);

  const pendingAmount = invoices
    .filter((i) => i.status === 'ISSUED' || i.status === 'PARTIALLY_PAID' || i.status === 'OVERDUE')
    .reduce((sum, i) => sum + i.balanceAmount, 0);

  return (
    <div className="space-y-6">
      {/* Dynamic Ward Switcher */}
      <ChildSwitcher />

      <PageHeader
        title={`Guardian Portal — ${activeStudent?.fullName || 'Active Ward'}`}
        description="Unified family academic monitor: view verified attendance compliance, examination reports, fee status, and class schedules."
        actions={
          <button
            onClick={() => navigate('/parent/attendance')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Attendance Log</span>
          </button>
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Attendance Standing"
          value={stats ? `${stats.attendancePercentage}%` : '96%'}
          subtitle={stats?.warningStatus === 'NORMAL' ? 'In Good Standing (≥85%)' : 'Attention Required'}
          icon={<CalendarCheck className="w-5 h-5" />}
          variant={stats?.warningStatus === 'NORMAL' ? 'emerald' : 'red'}
        />
        <StatCard
          title="Days Present"
          value={stats?.presentDays || 22}
          subtitle={`Out of ${stats?.totalDays || 23} total school days`}
          icon={<ShieldCheck className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Outstanding Fees"
          value={activeSchool ? `${activeSchool.currencySymbol || '$'}${pendingAmount.toLocaleString()}` : `$${pendingAmount}`}
          subtitle={pendingAmount === 0 ? 'All Invoices Cleared' : 'Payment Due on Invoices'}
          icon={<DollarSign className="w-5 h-5" />}
          variant={pendingAmount === 0 ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Classroom / Enrolled"
          value={activeStudent ? `${activeStudent.className} - ${activeStudent.sectionName}` : 'Grade 10-A'}
          subtitle={`Roll: ${activeStudent?.rollNumber || '101'}`}
          icon={<Users className="w-5 h-5" />}
          variant="purple"
        />
      </div>

      {/* Quick Navigation Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigate('/parent/timetable')}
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
              Weekly periods & rooms
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/parent/assignments')}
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
              Track project deadlines
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/parent/documents')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              Official Documents
            </div>
            <div className="text-[11px] text-slate-500">
              Bonafide & transcripts
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/parent/profile')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all text-left shadow-xs flex items-center justify-between group cursor-pointer"
        >
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-900 dark:text-white text-xs pt-1">
              Ward Profile
            </div>
            <div className="text-[11px] text-slate-500">
              Request data correction
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
        </button>
      </div>

      {/* Main Content Split: Academic standing & Finance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance & Compliance */}
        <Card>
          <CardHeader actions={
            <button
              onClick={() => navigate('/parent/attendance')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Full Attendance Logs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }>
            <CardTitle>Attendance Compliance & Status</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-xs space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <div className="flex items-center justify-between">
                <div className="font-bold text-emerald-900 dark:text-emerald-200">
                  {activeStudent?.firstName} is meeting institutional attendance requirements
                </div>
                <Badge variant="emerald">Compliant</Badge>
              </div>
              <p className="text-slate-500 text-xs">
                Verified daily roll call logs are synced directly from the homeroom faculty ledger.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Academic Standing Remarks
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                Regular attendance is maintained. Minimum mandatory attendance for appearing in Term-End Examinations is 85%.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Academic Transcripts & Fee Invoices Quick Actions */}
        <Card>
          <CardHeader actions={
            <button
              onClick={() => navigate('/parent/exams')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View Report Cards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }>
            <CardTitle>Academic Results & Fee Ledger</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-xs space-y-3">
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-bold text-blue-900 dark:text-blue-200">
                  Midterm Examination Report Card
                </div>
                <div className="text-slate-500 text-[11px]">Published & digitally signed by Registrar</div>
              </div>
              <button
                onClick={() => navigate('/parent/exams')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                View Transcript
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  Term Fee Invoices & Payment Portal
                </div>
                <div className="text-slate-500 text-[11px]">
                  {pendingAmount === 0 ? 'All fees settled' : `Outstanding balance: $${pendingAmount}`}
                </div>
              </div>
              <button
                onClick={() => navigate('/parent/fees')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Fee Ledger
              </button>
            </div>

            <div className="p-3 text-[11px] text-slate-500 text-center">
              School Front Desk: +1 (555) 019-2831 • registrar@greenwood.edu
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
