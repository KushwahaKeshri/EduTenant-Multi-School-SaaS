import React, { useState, useEffect } from 'react';
import { CalendarCheck, BookOpen, Clock, UserCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AcademicService } from '../../services/academicService';
import { AttendanceService } from '../../services/attendanceService';
import { TeacherAssignment, TeacherAttendance } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { useNavigate } from 'react-router-dom';

export const TeacherDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<TeacherAttendance | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';
  const teacherId = currentUser?.uid === 'user_teacher_vance' ? 't_vance_01' : 't_vance_01';

  useEffect(() => {
    const loadTeacherData = async () => {
      if (!currentUser) return;
      try {
        const [aList, attList] = await Promise.all([
          AcademicService.getTeacherAssignments(schoolId, currentUser, { teacherId }),
          AttendanceService.getTeacherAttendance(schoolId, currentUser, {
            date: new Date().toISOString().slice(0, 10),
            teacherId,
          }),
        ]);
        setAssignments(aList);
        setTodayAttendance(attList[0] || null);
      } catch (err: unknown) {
        console.error('Error loading teacher data:', err);
      }
    };
    loadTeacherData();
  }, [schoolId, currentUser]);

  const handleCheckIn = async () => {
    if (!currentUser) return;
    setCheckingIn(true);
    try {
      const rec = await AttendanceService.teacherSelfCheckIn(schoolId, teacherId, currentUser);
      setTodayAttendance(rec);
      success(`Checked in successfully at ${rec.checkInTime}.`);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    if (!currentUser) return;
    setCheckingIn(true);
    try {
      const rec = await AttendanceService.teacherSelfCheckOut(schoolId, teacherId, currentUser);
      setTodayAttendance(rec);
      success(`Checked out successfully at ${rec.checkOutTime}.`);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Check-out failed');
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome, ${currentUser?.displayName || 'Faculty Member'}`}
        description="Faculty portal: live classroom roll call, assigned course sections, student attendance monitoring, and self-service check-in."
        actions={
          <button
            onClick={() => navigate('/teacher/attendance')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Mark Today's Attendance</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Assigned Classes"
          value={assignments.length}
          subtitle="Active teaching periods"
          icon={<BookOpen className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Homeroom Section"
          value="Grade 10-A"
          subtitle="Class Teacher Responsibility"
          icon={<Users className="w-5 h-5" />}
          variant="emerald"
        />
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
              Staff Daily Duty Status
            </span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {todayAttendance?.checkInTime ? `Checked in: ${todayAttendance.checkInTime}` : 'Not Checked In'}
            </div>
            {todayAttendance?.checkOutTime && (
              <span className="text-xs text-slate-500">Checked out: {todayAttendance.checkOutTime}</span>
            )}
          </div>
          <div>
            {!todayAttendance?.checkInTime ? (
              <button
                disabled={checkingIn}
                onClick={handleCheckIn}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
              >
                Self Check-In
              </button>
            ) : !todayAttendance?.checkOutTime ? (
              <button
                disabled={checkingIn}
                onClick={handleCheckOut}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs"
              >
                Check Out
              </button>
            ) : (
              <Badge variant="emerald">Shift Completed</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader actions={
            <button
              onClick={() => navigate('/teacher/attendance')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Take Roll Call</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }>
            <CardTitle>My Class Allocations</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {assignments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{a.subjectName}</h4>
                  <p className="text-slate-500 mt-0.5">{a.className} • {a.sectionName}</p>
                </div>
                <button
                  onClick={() => navigate('/teacher/attendance')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold text-xs shadow-xs"
                >
                  Roll Call
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Attendance Tips</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-xs text-slate-600 dark:text-slate-400 space-y-3">
            <p>
              • <strong>Homeroom Roll Call:</strong> Mark daily morning attendance before 09:30 AM to automatically notify parents.
            </p>
            <p>
              • <strong>Subject Periods:</strong> Period-wise tracking gives specific insights for laboratory and specialized classes.
            </p>
            <p>
              • <strong>Corrections:</strong> If a student was marked absent mistakenly, submit a Correction Request directly from the attendance grid.
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => navigate('/teacher/exams')}
                className="w-full p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-between hover:bg-blue-100 transition-colors"
              >
                <span>Launch Examination Marks Entry (Module 5)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const Users = ({ className }: { className?: string }) => <UserCheck className={className} />;
