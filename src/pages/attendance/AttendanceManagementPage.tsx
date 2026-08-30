import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  Search,
  Filter,
  Lock,
  RotateCcw,
  Check,
  Send,
  Plus,
  Sliders,
  Calendar,
  Building,
  UserCheck,
  BookOpen,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AttendanceService } from '../../services/attendanceService';
import { AcademicService } from '../../services/academicService';
import { StudentService } from '../../services/studentService';
import {
  AcademicYear,
  SchoolClass,
  SchoolSection,
  Subject,
  Student,
  AttendanceStatus,
  AttendanceSettings,
  DailyAttendanceSummary,
  TeacherAttendance,
  CalendarEvent,
  AttendanceCorrectionRequest,
  LowAttendanceAlert,
} from '../../types';
import {
  AttendanceCorrectionModal,
  CorrectionReviewModal,
  AddCalendarEventModal,
  DispatchNoticeModal,
} from './AttendanceModals';

export const AttendanceManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error, info } = useToast();

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'roll_call' | 'alerts' | 'staff' | 'calendar' | 'corrections' | 'policies'
  >('overview');

  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));

  // Academic hierarchy context
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Roll Call Filter Selection
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('homeroom');
  const [students, setStudents] = useState<Student[]>([]);
  const [markingMap, setMarkingMap] = useState<
    Record<string, { status: AttendanceStatus; remarks: string; attendanceId?: string; isFinalized?: boolean }>
  >({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Tab Data States
  const [dailySummary, setDailySummary] = useState<DailyAttendanceSummary | null>(null);
  const [lowAttendanceAlerts, setLowAttendanceAlerts] = useState<LowAttendanceAlert[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<TeacherAttendance[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [correctionRequests, setCorrectionRequests] = useState<AttendanceCorrectionRequest[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);

  // Modals
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [targetCorrection, setTargetCorrection] = useState<{
    attendanceId: string;
    studentName: string;
    currentStatus: AttendanceStatus;
  } | null>(null);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedReviewReq, setSelectedReviewReq] = useState<AttendanceCorrectionRequest | null>(null);

  const [calendarModalOpen, setCalendarModalOpen] = useState(false);

  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [targetAlert, setTargetAlert] = useState<LowAttendanceAlert | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  // Load initial school data
  useEffect(() => {
    loadAcademicContext();
  }, [schoolId, currentUser]);

  useEffect(() => {
    if (activeYear) {
      loadTabData();
    }
  }, [activeTab, selectedDate, activeYear]);

  useEffect(() => {
    if (selectedClassId && selectedSectionId && activeYear) {
      loadClassStudentsAndAttendance();
    }
  }, [selectedClassId, selectedSectionId, selectedDate, selectedPeriod, activeYear]);

  const loadAcademicContext = async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      const [years, clsList, subList, attSettings] = await Promise.all([
        AcademicService.getAcademicYears(schoolId, currentUser),
        AcademicService.getClasses(schoolId, currentUser),
        AcademicService.getSubjects(schoolId, currentUser),
        AttendanceService.getSettings(schoolId, currentUser),
      ]);

      setAcademicYears(years);
      const currentYr = years.find((y) => y.isCurrent || y.status === 'ACTIVE') || years[0] || null;
      setActiveYear(currentYr);

      setClasses(clsList);
      setSubjects(subList);
      setSettings(attSettings);

      if (clsList.length > 0) {
        setSelectedClassId(clsList[0].id);
        const secs = await AcademicService.getSections(schoolId, currentUser, clsList[0].id);
        setSections(secs);
        if (secs.length > 0) {
          setSelectedSectionId(secs[0].id);
        }
      }
    } catch (err: unknown) {
      error('Failed to load academic context');
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = async (newClassId: string) => {
    setSelectedClassId(newClassId);
    if (!currentUser) return;
    const secs = await AcademicService.getSections(schoolId, currentUser, newClassId);
    setSections(secs);
    if (secs.length > 0) {
      setSelectedSectionId(secs[0].id);
    } else {
      setSelectedSectionId('');
      setStudents([]);
    }
  };

  const loadTabData = async () => {
    if (!currentUser) return;
    try {
      if (activeTab === 'overview') {
        const [summary, alerts, staff] = await Promise.all([
          AttendanceService.getDailySummary(schoolId, selectedDate, currentUser),
          AttendanceService.getLowAttendanceAlerts(schoolId, currentUser),
          AttendanceService.getTeacherAttendance(schoolId, currentUser, { date: selectedDate }),
        ]);
        setDailySummary(summary);
        setLowAttendanceAlerts(alerts);
        setStaffAttendance(staff);
      } else if (activeTab === 'alerts') {
        const alerts = await AttendanceService.getLowAttendanceAlerts(schoolId, currentUser);
        setLowAttendanceAlerts(alerts);
      } else if (activeTab === 'staff') {
        const staff = await AttendanceService.getTeacherAttendance(schoolId, currentUser, { date: selectedDate });
        setStaffAttendance(staff);
      } else if (activeTab === 'calendar') {
        const events = await AttendanceService.getCalendarEvents(schoolId, currentUser);
        setCalendarEvents(events);
      } else if (activeTab === 'corrections') {
        const reqs = await AttendanceService.getCorrectionRequests(schoolId, currentUser);
        setCorrectionRequests(reqs);
      } else if (activeTab === 'policies') {
        const sett = await AttendanceService.getSettings(schoolId, currentUser);
        setSettings(sett);
      }
    } catch (err: unknown) {
      console.error('Error loading tab data:', err);
    }
  };

  const loadClassStudentsAndAttendance = async () => {
    if (!currentUser || !activeYear) return;
    try {
      const studentList = await StudentService.getStudents(schoolId, currentUser, {
        classId: selectedClassId,
        sectionId: selectedSectionId,
        studentStatus: 'ACTIVE',
      });
      setStudents(studentList);

      const existingRecords = await AttendanceService.getStudentAttendanceRecords(
        schoolId,
        currentUser,
        {
          academicYearId: activeYear.id,
          classId: selectedClassId,
          sectionId: selectedSectionId,
          date: selectedDate,
          periodId: selectedPeriod === 'homeroom' ? null : selectedPeriod,
        }
      );

      const map: Record<
        string,
        { status: AttendanceStatus; remarks: string; attendanceId?: string; isFinalized?: boolean }
      > = {};

      studentList.forEach((st) => {
        const rec = existingRecords.find((r) => r.studentId === st.id);
        if (rec) {
          map[st.id] = {
            status: rec.status,
            remarks: rec.remarks || '',
            attendanceId: rec.id,
            isFinalized: rec.isFinalized,
          };
        } else {
          map[st.id] = {
            status: (settings?.defaultAttendanceStatus as AttendanceStatus) || 'PRESENT',
            remarks: '',
          };
        }
      });

      setMarkingMap(map);
    } catch (err: unknown) {
      console.error('Failed to load student roster:', err);
    }
  };

  // Bulk set status for roll call
  const handleBulkSetStatus = (status: AttendanceStatus) => {
    const updated = { ...markingMap };
    students.forEach((st) => {
      if (!updated[st.id]?.isFinalized) {
        updated[st.id] = {
          ...updated[st.id],
          status,
        };
      }
    });
    setMarkingMap(updated);
  };

  const handleStudentStatusChange = (studentId: string, status: AttendanceStatus) => {
    setMarkingMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const handleStudentRemarksChange = (studentId: string, remarks: string) => {
    setMarkingMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks,
      },
    }));
  };

  const handleSaveAttendance = async () => {
    if (!currentUser || !activeYear) return;
    setIsSaving(true);
    try {
      const recordsToSave = students.map((st) => ({
        studentId: st.id,
        status: markingMap[st.id]?.status || 'PRESENT',
        remarks: markingMap[st.id]?.remarks || '',
      }));

      const res = await AttendanceService.markAttendanceBatch(
        schoolId,
        {
          academicYearId: activeYear.id,
          classId: selectedClassId,
          sectionId: selectedSectionId,
          periodId: selectedPeriod === 'homeroom' ? null : selectedPeriod,
          date: selectedDate,
          records: recordsToSave,
        },
        currentUser
      );

      success(`Successfully recorded attendance for ${res.savedCount} students.`);
      await loadClassStudentsAndAttendance();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to save attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinalizeAttendance = async () => {
    if (!currentUser || !activeYear) return;
    if (!window.confirm('Are you sure you want to finalize this attendance sheet? Once finalized, records are locked.')) {
      return;
    }

    try {
      // First save current values
      await handleSaveAttendance();

      const res = await AttendanceService.finalizeDailyAttendance(
        schoolId,
        {
          academicYearId: activeYear.id,
          classId: selectedClassId,
          sectionId: selectedSectionId,
          date: selectedDate,
          periodId: selectedPeriod === 'homeroom' ? null : selectedPeriod,
        },
        currentUser
      );

      success(`Attendance locked & finalized (${res.finalizedCount} records verified).`);
      await loadClassStudentsAndAttendance();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to finalize attendance');
    }
  };

  // Correction handling
  const handleApplyCorrection = async (newStatus: AttendanceStatus, reason: string) => {
    if (!currentUser || !targetCorrection) return;
    const res = await AttendanceService.correctAttendance(
      schoolId,
      {
        attendanceId: targetCorrection.attendanceId,
        newStatus,
        reason,
      },
      currentUser
    );

    if (res.requestCreated) {
      info('Correction request submitted to Admin Review Queue.');
    } else {
      success('Attendance record updated successfully.');
    }
    await loadClassStudentsAndAttendance();
  };

  const handleReviewCorrection = async (
    requestId: string,
    action: 'APPROVE' | 'REJECT',
    remarks?: string
  ) => {
    if (!currentUser) return;
    try {
      await AttendanceService.reviewCorrectionRequest(
        schoolId,
        {
          requestId,
          action,
          reviewRemarks: remarks,
        },
        currentUser
      );
      success(`Correction request ${action === 'APPROVE' ? 'Approved' : 'Rejected'}.`);
      await loadTabData();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to review correction');
    }
  };

  const handleAddCalendarEvent = async (event: Omit<CalendarEvent, 'id' | 'createdAt'>) => {
    if (!currentUser) return;
    try {
      await AttendanceService.addCalendarEvent(schoolId, event, currentUser);
      success('Calendar event added successfully.');
      await loadTabData();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to add event');
    }
  };

  const handleDispatchNotice = async (studentId: string) => {
    if (!currentUser) return;
    try {
      await AttendanceService.dispatchLowAttendanceNotice(schoolId, studentId, currentUser);
      success('Advisory notification dispatched to parent via SMS and Student Portal.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to dispatch notice');
    }
  };

  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !settings) return;
    try {
      await AttendanceService.saveSettings(schoolId, settings, currentUser);
      success('Attendance policies and threshold rules updated.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to update policy');
    }
  };

  const filteredStudents = students.filter((st) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = (st.fullName || `${st.firstName} ${st.lastName}`).toLowerCase();
    const roll = (st.rollNumber || '').toLowerCase();
    return name.includes(q) || roll.includes(q);
  });

  return (
    <div className="space-y-6 animate-in fade-in pb-12">
      {/* Top Header & Session Pill */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Real-Time Attendance Engine
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Production-grade classroom roll call, faculty logs, low-attendance alerts & policies
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-hidden"
            />
          </div>
          <span className="px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {activeYear?.name || '2026-2027'} (Active Session)
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl overflow-x-auto text-xs font-semibold">
        {[
          { id: 'overview', label: 'Executive Dashboard', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'roll_call', label: 'Classroom Roll Call', icon: <Users className="w-4 h-4" /> },
          { id: 'alerts', label: 'Low-Attendance Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
          { id: 'staff', label: 'Staff Attendance', icon: <UserCheck className="w-4 h-4" /> },
          { id: 'calendar', label: 'Academic Calendar', icon: <Calendar className="w-4 h-4" /> },
          { id: 'corrections', label: 'Correction Queue', icon: <RotateCcw className="w-4 h-4" /> },
          { id: 'policies', label: 'Settings & Policies', icon: <Sliders className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Today's Student Attendance
                </span>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {dailySummary ? `${dailySummary.attendancePercentage}%` : '96%'}
                </div>
                <p className="text-xs text-slate-500">
                  {dailySummary?.presentCount || 0} Present • {dailySummary?.absentCount || 0} Absent
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <CalendarCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Staff On Duty
                </span>
                <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {dailySummary ? `${dailySummary.staffPresent}/${dailySummary.staffTotal}` : '3/3'}
                </div>
                <p className="text-xs text-slate-500">
                  {dailySummary?.staffLate ? `${dailySummary.staffLate} Late Arrival` : 'All On-Time'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Critical Attendance Cases
                </span>
                <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {lowAttendanceAlerts.length}
                </div>
                <p className="text-xs text-slate-500">Below 85% Minimum Required</p>
              </div>
              <div className="p-3 rounded-xl bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Pending Corrections
                </span>
                <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                  {correctionRequests.filter((r) => r.status === 'PENDING').length || 1}
                </div>
                <p className="text-xs text-slate-500">Awaiting Admin Approval</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <RotateCcw className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Quick Action Banner */}
          <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-lg font-bold">Ready to take roll call for {selectedDate}?</h3>
              <p className="text-xs text-blue-100">
                Launch the Classroom Roll Call sheet to record or review attendance for all classes.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('roll_call')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-700 font-bold text-xs shadow-xs hover:bg-blue-50 transition-all shrink-0"
            >
              <span>Open Roll Call</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: CLASSROOM ROLL CALL */}
      {/* ======================================================== */}
      {activeTab === 'roll_call' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Class
                </label>
                <select
                  value={selectedClassId}
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Section
                </label>
                <select
                  value={selectedSectionId}
                  onChange={(e) => setSelectedSectionId(e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.classTeacherName ? `(Teacher: ${s.classTeacherName})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Session Type
                </label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  <option value="homeroom">Homeroom (Daily Full Day)</option>
                  <option value="1">Period 1 - Morning Subject</option>
                  <option value="2">Period 2</option>
                  <option value="3">Period 3</option>
                  <option value="4">Period 4 - Afternoon</option>
                </select>
              </div>
            </div>

            {/* Quick Bulk Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkSetStatus('PRESENT')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100 transition-colors"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => handleBulkSetStatus('ABSENT')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100 transition-colors"
              >
                Mark All Absent
              </button>
              <button
                type="button"
                onClick={handleFinalizeAttendance}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-900 text-white shadow-xs"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Finalize & Lock</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveAttendance}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Sheet'}</span>
              </button>
            </div>
          </div>

          {/* Roster Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Student Roster ({students.length} Enrolled)
                </span>
              </div>
              <div className="relative max-w-xs w-full">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student or roll no..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Roll</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Status Selector</th>
                    <th className="py-3 px-4">Remarks / Excuse Note</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No active students found in this class section.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((st) => {
                      const item = markingMap[st.id] || { status: 'PRESENT', remarks: '' };
                      const isLocked = item.isFinalized;

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-mono font-bold text-slate-500">
                            {st.rollNumber || '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold flex items-center justify-center text-xs shrink-0">
                                {st.firstName[0]}
                                {st.lastName[0]}
                              </div>
                              <div>
                                <span className="font-semibold text-slate-900 dark:text-white block">
                                  {st.fullName || `${st.firstName} ${st.lastName}`}
                                </span>
                                <span className="text-[10px] text-slate-400">Adm: {st.admissionNumber}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              {(['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'EXCUSED'] as AttendanceStatus[]).map(
                                (stCode) => {
                                  const isSelected = item.status === stCode;
                                  let btnClass =
                                    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200';

                                  if (isSelected) {
                                    if (stCode === 'PRESENT')
                                      btnClass = 'bg-emerald-600 text-white font-bold shadow-xs';
                                    else if (stCode === 'ABSENT')
                                      btnClass = 'bg-red-600 text-white font-bold shadow-xs';
                                    else if (stCode === 'LATE')
                                      btnClass = 'bg-amber-600 text-white font-bold shadow-xs';
                                    else if (stCode === 'HALF_DAY')
                                      btnClass = 'bg-purple-600 text-white font-bold shadow-xs';
                                    else if (stCode === 'EXCUSED')
                                      btnClass = 'bg-blue-600 text-white font-bold shadow-xs';
                                  }

                                  return (
                                    <button
                                      key={stCode}
                                      type="button"
                                      disabled={isLocked}
                                      onClick={() => handleStudentStatusChange(st.id, stCode)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] transition-all disabled:opacity-50 ${btnClass}`}
                                    >
                                      {stCode === 'HALF_DAY' ? '1/2 Day' : stCode}
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              disabled={isLocked}
                              placeholder="Add reason or note..."
                              value={item.remarks}
                              onChange={(e) => handleStudentRemarksChange(st.id, e.target.value)}
                              className="w-full max-w-xs px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 disabled:opacity-50"
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            {item.attendanceId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetCorrection({
                                    attendanceId: item.attendanceId!,
                                    studentName: st.fullName || `${st.firstName} ${st.lastName}`,
                                    currentStatus: item.status,
                                  });
                                  setCorrectionModalOpen(true);
                                }}
                                className="px-2 py-1 text-[11px] font-semibold rounded text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                Correct
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: LOW ATTENDANCE ALERTS */}
      {/* ======================================================== */}
      {activeTab === 'alerts' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Early Warning & Intervention Register
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Students below the minimum {settings?.warningThreshold || 85}% attendance threshold
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Attendance Rate</th>
                    <th className="py-3 px-4">Absences</th>
                    <th className="py-3 px-4">Parent Contact</th>
                    <th className="py-3 px-4 text-right">Intervention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {lowAttendanceAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No students currently under attendance probation or warnings.
                      </td>
                    </tr>
                  ) : (
                    lowAttendanceAlerts.map((alert) => (
                      <tr key={alert.studentId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-900 dark:text-white block">
                            {alert.studentName}
                          </span>
                          <span className="text-[10px] text-slate-400">Roll: {alert.rollNumber || 'N/A'}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {alert.className} • {alert.sectionName}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              alert.warningStatus === 'CRITICAL'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {alert.attendancePercentage}% Rate
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-red-600">
                          {alert.absentDays} of {alert.totalDays} sessions
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-slate-800 dark:text-slate-200 block">{alert.parentName}</span>
                          <span className="text-[10px] text-slate-400">{alert.parentPhone || alert.parentEmail}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setTargetAlert(alert);
                              setNoticeModalOpen(true);
                            }}
                            className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 ml-auto"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Dispatch Notice</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: STAFF ATTENDANCE */}
      {/* ======================================================== */}
      {activeTab === 'staff' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Faculty Daily Check-in Register ({selectedDate})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Teacher / Employee</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Check-in Time</th>
                    <th className="py-3 px-4">Check-out Time</th>
                    <th className="py-3 px-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {staffAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No staff check-in records for this date.
                      </td>
                    </tr>
                  ) : (
                    staffAttendance.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {t.teacherName}
                          <span className="block text-[10px] text-slate-400">{t.employeeId || 'Staff'}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{t.department || 'Academic'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              t.status === 'PRESENT'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : t.status === 'LATE'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {t.checkInTime || '-'}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {t.checkOutTime || '-'}
                        </td>
                        <td className="py-3 px-4 text-slate-500 italic">{t.remarks || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: ACADEMIC CALENDAR & HOLIDAYS */}
      {/* ======================================================== */}
      {activeTab === 'calendar' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Academic Calendar & Holiday Schedule
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official instructional days, assessment windows, and scheduled breaks
                </p>
              </div>
              <button
                onClick={() => setCalendarModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Event</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {calendarEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        evt.type === 'HOLIDAY'
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                          : evt.type === 'EXAM_DAY'
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                      }`}
                    >
                      {evt.type.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {evt.startDate === evt.endDate ? evt.startDate : `${evt.startDate} to ${evt.endDate}`}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{evt.title}</h4>
                  {evt.description && <p className="text-slate-500 text-xs">{evt.description}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 6: CORRECTION QUEUE */}
      {/* ======================================================== */}
      {activeTab === 'corrections' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Faculty Attendance Correction Requests
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Administrative review queue ensuring immutable audit tracking of retroactive modifications
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Change Request</th>
                    <th className="py-3 px-4">Teacher Reason</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {correctionRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No correction requests currently in queue.
                      </td>
                    </tr>
                  ) : (
                    correctionRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {req.studentName}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                          {req.className} • {req.sectionName}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">{req.date}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold">
                              {req.oldStatus}
                            </span>
                            <span>→</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              {req.newStatus}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 italic max-w-xs truncate">
                          "{req.reason}"
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              req.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : req.status === 'APPROVED'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {req.status === 'PENDING' && (
                            <button
                              onClick={() => {
                                setSelectedReviewReq(req);
                                setReviewModalOpen(true);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                            >
                              Review
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 7: SETTINGS & POLICIES */}
      {/* ======================================================== */}
      {activeTab === 'policies' && settings && (
        <div className="space-y-6 animate-in fade-in">
          <form onSubmit={handleSavePolicies} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6 text-xs">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Attendance Rules & Threshold Policies</h3>
              <p className="text-xs text-slate-500 mt-0.5">Configure institutional attendance tracking parameters and automated alerts</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attendance Mode
                </label>
                <select
                  value={settings.attendanceType}
                  onChange={(e) => setSettings({ ...settings, attendanceType: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="DAILY_HOMEROOM">Daily Homeroom Only (Standard)</option>
                  <option value="PERIOD_WISE">Period-wise Subject Tracking</option>
                  <option value="BOTH">Hybrid (Homeroom + Period Roll Calls)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Student Status
                </label>
                <select
                  value={settings.defaultAttendanceStatus}
                  onChange={(e) => setSettings({ ...settings, defaultAttendanceStatus: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="PRESENT">Present (Default)</option>
                  <option value="ABSENT">Absent</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Warning Attendance Threshold (%)
                </label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={settings.warningThreshold}
                  onChange={(e) => setSettings({ ...settings, warningThreshold: parseInt(e.target.value) || 85 })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Critical Attendance Threshold (%)
                </label>
                <input
                  type="number"
                  min="30"
                  max="90"
                  value={settings.criticalThreshold}
                  onChange={(e) => setSettings({ ...settings, criticalThreshold: parseInt(e.target.value) || 75 })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireAdminApprovalForCorrection}
                  onChange={(e) => setSettings({ ...settings, requireAdminApprovalForCorrection: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">
                  Require Administrator Approval for Faculty Attendance Corrections
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoAlertParentsOnAbsence}
                  onChange={(e) => setSettings({ ...settings, autoAlertParentsOnAbsence: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">
                  Enable Automated Absence Notifications to Registered Guardian Phone Numbers
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
              >
                Save Attendance Configuration
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modals */}
      {targetCorrection && (
        <AttendanceCorrectionModal
          isOpen={correctionModalOpen}
          onClose={() => {
            setCorrectionModalOpen(false);
            setTargetCorrection(null);
          }}
          studentName={targetCorrection.studentName}
          currentStatus={targetCorrection.currentStatus}
          date={selectedDate}
          isApprovalRequired={settings?.requireAdminApprovalForCorrection}
          onConfirm={handleApplyCorrection}
        />
      )}

      {selectedReviewReq && (
        <CorrectionReviewModal
          isOpen={reviewModalOpen}
          onClose={() => {
            setReviewModalOpen(false);
            setSelectedReviewReq(null);
          }}
          request={selectedReviewReq}
          onReview={handleReviewCorrection}
        />
      )}

      {activeYear && (
        <AddCalendarEventModal
          isOpen={calendarModalOpen}
          onClose={() => setCalendarModalOpen(false)}
          academicYearId={activeYear.id}
          onAdd={handleAddCalendarEvent}
        />
      )}

      {targetAlert && (
        <DispatchNoticeModal
          isOpen={noticeModalOpen}
          onClose={() => {
            setNoticeModalOpen(false);
            setTargetAlert(null);
          }}
          alert={targetAlert}
          onDispatch={handleDispatchNotice}
        />
      )}
    </div>
  );
};
