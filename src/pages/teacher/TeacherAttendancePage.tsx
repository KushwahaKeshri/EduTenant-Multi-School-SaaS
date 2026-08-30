import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Lock,
  Check,
  RotateCcw,
  BookOpen,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AttendanceService } from '../../services/attendanceService';
import { AcademicService } from '../../services/academicService';
import { StudentService } from '../../services/studentService';
import {
  AcademicYear,
  TeacherAssignment,
  SchoolClass,
  SchoolSection,
  Student,
  AttendanceStatus,
  AttendanceSettings,
} from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { AttendanceCorrectionModal } from '../attendance/AttendanceModals';

export const TeacherAttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error, info } = useToast();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);

  const [selectedClassId, setSelectedClassId] = useState<string>('cls_grade_10');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec_g10_a');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('homeroom');

  const [students, setStudents] = useState<Student[]>([]);
  const [markingMap, setMarkingMap] = useState<
    Record<string, { status: AttendanceStatus; remarks: string; attendanceId?: string; isFinalized?: boolean }>
  >({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);

  // Correction modal state
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [targetCorrection, setTargetCorrection] = useState<{
    attendanceId: string;
    studentName: string;
    currentStatus: AttendanceStatus;
  } | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';
  const teacherId = 't_vance_01';

  useEffect(() => {
    const initTeacherPortal = async () => {
      if (!currentUser) return;
      try {
        const [years, aList, clsList, sett] = await Promise.all([
          AcademicService.getAcademicYears(schoolId, currentUser),
          AcademicService.getTeacherAssignments(schoolId, currentUser, { teacherId }),
          AcademicService.getClasses(schoolId, currentUser),
          AttendanceService.getSettings(schoolId, currentUser),
        ]);

        const currentYr = years.find((y) => y.isCurrent || y.status === 'ACTIVE') || years[0] || null;
        setActiveYear(currentYr);
        setAssignments(aList);
        setClasses(clsList);
        setSettings(sett);

        if (clsList.length > 0) {
          const defaultCid = clsList[0].id;
          setSelectedClassId(defaultCid);
          const secs = await AcademicService.getSections(schoolId, currentUser, defaultCid);
          setSections(secs);
          if (secs.length > 0) setSelectedSectionId(secs[0].id);
        }
      } catch (err: unknown) {
        console.error('Failed to load teacher context:', err);
      }
    };
    initTeacherPortal();
  }, [schoolId, currentUser]);

  useEffect(() => {
    if (selectedClassId && selectedSectionId && activeYear) {
      loadStudentsAndAttendance();
    }
  }, [selectedClassId, selectedSectionId, selectedDate, selectedPeriod, activeYear]);

  const handleClassChange = async (cid: string) => {
    setSelectedClassId(cid);
    if (!currentUser) return;
    const secs = await AcademicService.getSections(schoolId, currentUser, cid);
    setSections(secs);
    if (secs.length > 0) setSelectedSectionId(secs[0].id);
  };

  const loadStudentsAndAttendance = async () => {
    if (!currentUser || !activeYear) return;
    try {
      const studentList = await StudentService.getStudents(schoolId, currentUser, {
        classId: selectedClassId,
        sectionId: selectedSectionId,
        studentStatus: 'ACTIVE',
      });
      setStudents(studentList);

      const existing = await AttendanceService.getStudentAttendanceRecords(schoolId, currentUser, {
        academicYearId: activeYear.id,
        classId: selectedClassId,
        sectionId: selectedSectionId,
        date: selectedDate,
        periodId: selectedPeriod === 'homeroom' ? null : selectedPeriod,
      });

      const map: Record<
        string,
        { status: AttendanceStatus; remarks: string; attendanceId?: string; isFinalized?: boolean }
      > = {};

      studentList.forEach((st) => {
        const rec = existing.find((r) => r.studentId === st.id);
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
      console.error('Failed to load roster:', err);
    }
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setMarkingMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setMarkingMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks,
      },
    }));
  };

  const handleBulkSetStatus = (status: AttendanceStatus) => {
    const updated = { ...markingMap };
    students.forEach((st) => {
      if (!updated[st.id]?.isFinalized) {
        updated[st.id] = { ...updated[st.id], status };
      }
    });
    setMarkingMap(updated);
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

      success(`Roll call recorded for ${res.savedCount} students.`);
      await loadStudentsAndAttendance();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to save attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinalizeAttendance = async () => {
    if (!currentUser || !activeYear) return;
    if (!window.confirm('Finalize this roll call sheet? Records will be locked from direct inline edits.')) {
      return;
    }
    try {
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
      success(`Attendance locked & finalized (${res.finalizedCount} records).`);
      await loadStudentsAndAttendance();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to finalize attendance');
    }
  };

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
      info('Correction request submitted to Administrator Review Queue.');
    } else {
      success('Attendance record updated successfully.');
    }
    await loadStudentsAndAttendance();
  };

  const filteredStudents = students.filter((st) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (st.fullName || `${st.firstName} ${st.lastName}`).toLowerCase().includes(q) ||
      (st.rollNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classroom Roll Call & Daily Register"
        description="Record daily homeroom and subject-period attendance, mark absence reasons, and submit retroactive correction requests."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-hidden"
              />
            </div>
          </div>
        }
      />

      {/* Filter and Action Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Class Grade
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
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
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Session
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="homeroom">Homeroom (Daily Full Day)</option>
              <option value="1">Period 1 - Mathematics</option>
              <option value="2">Period 2 - Physics Lab</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleBulkSetStatus('PRESENT')}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleBulkSetStatus('ABSENT')}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100"
          >
            Mark All Absent
          </button>
          <button
            type="button"
            onClick={handleFinalizeAttendance}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-900 text-white shadow-xs"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Finalize Sheet</span>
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
      <Card>
        <CardHeader actions={
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student or roll no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        }>
          <CardTitle>Enrolled Students ({students.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Roll</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Attendance Status</th>
                  <th className="py-3 px-4">Remarks / Medical Note</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredStudents.map((st) => {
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
                                  onClick={() => handleStatusChange(st.id, stCode)}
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
                          onChange={(e) => handleRemarksChange(st.id, e.target.value)}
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
                            className="px-2 py-1 text-[11px] font-semibold rounded text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                          >
                            Correct
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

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
    </div>
  );
};
