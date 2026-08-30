import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  FileCheck,
  FileSpreadsheet,
  HelpCircle,
  Lock,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import {
  ExamMark,
  ExamSchedule,
  TeacherExamStats,
  AttendanceStatus,
  StudentAttendanceExamStatus,
} from '../../types';
import { MarksService } from '../../services/marksService';

export const TeacherMarksEntryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [schedules, setSchedules] = useState<ExamSchedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<ExamSchedule | null>(null);
  const [marksList, setMarksList] = useState<ExamMark[]>([]);
  const [stats, setStats] = useState<TeacherExamStats | null>(null);

  // Correction Request Modal
  const [correctionModalMark, setCorrectionModalMark] = useState<ExamMark | null>(null);
  const [correctionForm, setCorrectionForm] = useState({
    newMarks: 0,
    newAttendanceStatus: 'PRESENT' as StudentAttendanceExamStatus,
    reason: '',
  });

  const loadTeacherData = async () => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const teacherSchedules = await MarksService.getTeacherSchedules(
        currentUser.uid,
        activeSchool.id,
        currentUser
      );
      const teacherStats = await MarksService.getTeacherExamStats(
        currentUser.uid,
        activeSchool.id,
        currentUser
      );

      setSchedules(teacherSchedules);
      setStats(teacherStats);

      if (teacherSchedules.length > 0 && !selectedSchedule) {
        setSelectedSchedule(teacherSchedules[0]);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load teacher examination schedules', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeacherData();
  }, [activeSchool?.id, currentUser?.uid]);

  // Load marks when selected schedule changes
  useEffect(() => {
    if (selectedSchedule && activeSchool && currentUser) {
      MarksService.getMarksForSchedule(selectedSchedule.id, activeSchool.id, currentUser)
        .then((res) => {
          setMarksList(res.marks);
        })
        .catch((err) => {
          showToast(err.message || 'Error loading subject marks roster', 'error');
        });
    }
  }, [selectedSchedule?.id]);

  // Handle Mark Field Change
  const handleMarkChange = (id: string, field: 'marksObtained' | 'attendanceStatus' | 'remarks', value: any) => {
    setMarksList((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;

        const updated = { ...m, [field]: value };

        // Recalculate percentage and grade
        if (field === 'marksObtained' || field === 'attendanceStatus') {
          const maxMarks = selectedSchedule?.maximumMarks || 100;
          let obtained = updated.marksObtained;

          if (updated.attendanceStatus !== 'PRESENT') {
            obtained = updated.attendanceStatus === 'EXEMPTED' ? undefined : 0;
            updated.marksObtained = obtained;
          }

          if (typeof obtained === 'number' && maxMarks > 0) {
            const pct = (obtained / maxMarks) * 100;
            updated.percentage = Number(pct.toFixed(1));
            updated.isPassed = obtained >= (selectedSchedule?.passingMarks || 40);
            // Live grade preview
            if (pct >= 90) updated.grade = 'A+';
            else if (pct >= 80) updated.grade = 'A';
            else if (pct >= 70) updated.grade = 'B+';
            else if (pct >= 60) updated.grade = 'B';
            else if (pct >= 50) updated.grade = 'C';
            else if (pct >= 40) updated.grade = 'D';
            else updated.grade = 'F';
          }
        }
        return updated;
      })
    );
  };

  // Mark all present
  const handleMarkAllPresent = () => {
    setMarksList((prev) =>
      prev.map((m) => ({
        ...m,
        attendanceStatus: 'PRESENT',
      }))
    );
    showToast('All students marked PRESENT.', 'info');
  };

  // Save Draft
  const handleSaveDraft = async () => {
    if (!selectedSchedule || !activeSchool || !currentUser) return;
    try {
      const payload = marksList.map((m) => ({
        id: m.id,
        marksObtained: m.marksObtained,
        attendanceStatus: m.attendanceStatus,
        remarks: m.remarks,
      }));

      await MarksService.saveDraftMarks(selectedSchedule.id, payload, activeSchool.id, currentUser);
      showToast('Draft marks saved successfully.', 'success');
      loadTeacherData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save draft marks.', 'error');
    }
  };

  // Submit for Verification
  const handleSubmitForVerification = async () => {
    if (!selectedSchedule || !activeSchool || !currentUser) return;

    // Validate that all students have marks or valid non-present status
    const unentered = marksList.filter(
      (m) => m.attendanceStatus === 'PRESENT' && typeof m.marksObtained !== 'number'
    );

    if (unentered.length > 0) {
      showToast(`Cannot submit: ${unentered.length} students are marked PRESENT without score entries.`, 'error');
      return;
    }

    try {
      const payload = marksList.map((m) => ({
        id: m.id,
        marksObtained: m.marksObtained,
        attendanceStatus: m.attendanceStatus,
        remarks: m.remarks,
      }));

      await MarksService.submitMarksForVerification(
        selectedSchedule.id,
        payload,
        activeSchool.id,
        currentUser
      );
      showToast('Marks successfully submitted to Academic Administration for verification!', 'success');
      loadTeacherData();
    } catch (err: any) {
      showToast(err.message || 'Submission failed.', 'error');
    }
  };

  // Submit Mark Correction Request
  const handleSendCorrectionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionModalMark || !activeSchool || !currentUser) return;

    try {
      await MarksService.requestMarkCorrection(
        {
          markId: correctionModalMark.id,
          newMarks: Number(correctionForm.newMarks),
          newAttendanceStatus: correctionForm.newAttendanceStatus,
          reason: correctionForm.reason,
        },
        activeSchool.id,
        currentUser
      );
      showToast('Formal Mark Correction Request submitted to Principal/Admin.', 'success');
      setCorrectionModalMark(null);
      setCorrectionForm({ newMarks: 0, newAttendanceStatus: 'PRESENT', reason: '' });
      loadTeacherData();
    } catch (err: any) {
      showToast(err.message || 'Failed to submit correction request.', 'error');
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    if (!selectedSchedule || marksList.length === 0) return;

    const headers = ['RollNumber', 'AdmissionNumber', 'StudentName', 'AttendanceStatus', 'MarksObtained', 'MaxMarks', 'Remarks'];
    const rows = marksList.map((m) => [
      m.rollNumberSnapshot || '',
      m.admissionNumberSnapshot || '',
      `"${m.studentNameSnapshot}"`,
      m.attendanceStatus,
      m.marksObtained !== undefined ? m.marksObtained : '',
      m.maximumMarks,
      `"${m.remarks || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Marks_${selectedSchedule.subjectName}_${selectedSchedule.className}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isScheduleLocked = marksList.some((m) => m.status === 'VERIFIED' || m.status === 'PUBLISHED');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Teacher Assessment Console
            </span>
            <span className="text-xs font-semibold text-slate-500">Instructor: {currentUser?.displayName}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Class Grading & Examination Marks Entry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Record student test results, submit evaluated score sheets to administration, and monitor institutional verification statuses.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            disabled={!selectedSchedule || marksList.length === 0}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Roster (CSV)</span>
          </button>

          <button
            onClick={handleSaveDraft}
            disabled={isScheduleLocked}
            className="px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={handleSubmitForVerification}
            disabled={isScheduleLocked}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all hover:shadow-md disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit to Admin</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">Assigned Schedules</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {stats.assignedSchedules} Subject Slots
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">Pending Score Entry</span>
              <span className="text-lg font-bold text-amber-600">{stats.pendingEntries} Students</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">In Admin Verification</span>
              <span className="text-lg font-bold text-purple-600">{stats.submittedEntries} Records</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">Published Results</span>
              <span className="text-lg font-bold text-emerald-600">{stats.publishedEntries} Recorded</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Assigned Subject Schedules */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Your Exam Assignments ({schedules.length})
          </h3>

          {schedules.length === 0 ? (
            <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No examination schedules assigned to your profile.
            </div>
          ) : (
            schedules.map((sch) => {
              const isSelected = selectedSchedule?.id === sch.id;
              return (
                <div
                  key={sch.id}
                  onClick={() => setSelectedSchedule(sch)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 dark:bg-blue-950/40 dark:border-blue-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {sch.subjectName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        sch.status === 'COMPLETED'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {sch.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 mb-2">
                    {sch.className} — {sch.sectionName}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>{sch.date}</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">Max: {sch.maximumMarks}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Marks Entry Table */}
        <div className="lg:col-span-3 space-y-4">
          {selectedSchedule ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {selectedSchedule.subjectName} ({selectedSchedule.subjectCode || 'SUB'})
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-xs text-slate-500 font-semibold">
                      Class {selectedSchedule.className} ({selectedSchedule.sectionName})
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Student Evaluation & Grading Roster
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleMarkAllPresent}
                    disabled={isScheduleLocked}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    Mark All Present
                  </button>

                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    Max: {selectedSchedule.maximumMarks} | Pass: {selectedSchedule.passingMarks}
                  </div>
                </div>
              </div>

              {isScheduleLocked && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center gap-3 text-xs text-amber-800 dark:text-amber-300">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    This evaluation roster is verified or published. Direct inline editing is disabled. Click "Request Correction" for any audited adjustments.
                  </span>
                </div>
              )}

              {/* Grid of Marks */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                      <th className="py-3 px-3 w-16">Roll</th>
                      <th className="py-3 px-3">Student Name</th>
                      <th className="py-3 px-3 w-36">Attendance</th>
                      <th className="py-3 px-3 w-36 text-center">Marks Obtained</th>
                      <th className="py-3 px-3 w-20 text-center">Score %</th>
                      <th className="py-3 px-3 w-20 text-center">Grade</th>
                      <th className="py-3 px-3">Subject Teacher Remarks</th>
                      <th className="py-3 px-3 w-24 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {marksList.map((mark) => {
                      const isOverLimit =
                        typeof mark.marksObtained === 'number' &&
                        mark.marksObtained > selectedSchedule.maximumMarks;

                      return (
                        <tr key={mark.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="py-3 px-3 font-bold text-slate-500">
                            {mark.rollNumberSnapshot || '—'}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {mark.studentNameSnapshot}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Adm: {mark.admissionNumberSnapshot}
                            </span>
                          </td>

                          {/* Attendance Status Selector */}
                          <td className="py-3 px-3">
                            <select
                              disabled={isScheduleLocked}
                              value={mark.attendanceStatus}
                              onChange={(e) =>
                                handleMarkChange(mark.id, 'attendanceStatus', e.target.value as AttendanceStatus)
                              }
                              className="text-xs py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden disabled:opacity-60"
                            >
                              <option value="PRESENT">Present</option>
                              <option value="ABSENT">Absent</option>
                              <option value="NOT_APPEARED">Not Appeared</option>
                              <option value="EXEMPTED">Exempted</option>
                            </select>
                          </td>

                          {/* Marks Input */}
                          <td className="py-3 px-3 text-center">
                            {mark.attendanceStatus === 'PRESENT' ? (
                              <div className="flex flex-col items-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={selectedSchedule.maximumMarks}
                                  disabled={isScheduleLocked}
                                  value={mark.marksObtained !== undefined ? mark.marksObtained : ''}
                                  onChange={(e) =>
                                    handleMarkChange(
                                      mark.id,
                                      'marksObtained',
                                      e.target.value === '' ? undefined : Number(e.target.value)
                                    )
                                  }
                                  placeholder="0"
                                  className={`w-20 text-center font-bold text-xs py-1.5 rounded-lg border focus:outline-hidden disabled:opacity-60 ${
                                    isOverLimit
                                      ? 'border-rose-500 bg-rose-50 text-rose-700'
                                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                                  }`}
                                />
                                {isOverLimit && (
                                  <span className="text-[9px] text-rose-600 font-semibold mt-0.5">
                                    Exceeds Max!
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                                {mark.attendanceStatus}
                              </span>
                            )}
                          </td>

                          {/* Score % */}
                          <td className="py-3 px-3 text-center font-semibold text-slate-700 dark:text-slate-300">
                            {mark.attendanceStatus === 'PRESENT' && typeof mark.percentage === 'number'
                              ? `${mark.percentage}%`
                              : '—'}
                          </td>

                          {/* Grade */}
                          <td className="py-3 px-3 text-center font-black text-blue-700 dark:text-blue-400">
                            {mark.grade || '—'}
                          </td>

                          {/* Remarks */}
                          <td className="py-3 px-3">
                            <input
                              type="text"
                              disabled={isScheduleLocked}
                              value={mark.remarks || ''}
                              onChange={(e) => handleMarkChange(mark.id, 'remarks', e.target.value)}
                              placeholder="e.g. Excellent grasp of concepts"
                              className="w-full text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60"
                            />
                          </td>

                          {/* Status / Actions */}
                          <td className="py-3 px-3 text-right">
                            {mark.status === 'PUBLISHED' ? (
                              <button
                                onClick={() => {
                                  setCorrectionModalMark(mark);
                                  setCorrectionForm({
                                    newMarks: mark.marksObtained || 0,
                                    newAttendanceStatus: mark.attendanceStatus,
                                    reason: '',
                                  });
                                }}
                                className="px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold inline-flex items-center gap-1"
                              >
                                <span>Correct</span>
                              </button>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  mark.status === 'SUBMITTED'
                                    ? 'bg-purple-100 text-purple-800'
                                    : mark.status === 'VERIFIED'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {mark.status}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Select an examination schedule on the left to begin entering marks.</p>
            </div>
          )}
        </div>
      </div>

      {/* MARK CORRECTION REQUEST MODAL */}
      {correctionModalMark && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Mark Correction
              </h3>
              <button
                onClick={() => setCorrectionModalMark(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Published marks are immutable historical records. Submit an audited adjustment request for administrative approval.
            </p>

            <form onSubmit={handleSendCorrectionRequest} className="space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">
                  Student: {correctionModalMark.studentNameSnapshot}
                </div>
                <div className="text-slate-500">
                  Current Score: {correctionModalMark.marksObtained} / {correctionModalMark.maximumMarks}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Adjusted Marks Obtained *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max={correctionModalMark.maximumMarks}
                  value={correctionForm.newMarks}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, newMarks: Number(e.target.value) })}
                  className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Correction Reason & Academic Justification *
                </label>
                <textarea
                  required
                  rows={3}
                  value={correctionForm.reason}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, reason: e.target.value })}
                  placeholder="e.g. Scrutiny revealed 5 additional marks in Section B algebra question."
                  className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCorrectionModalMark(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Submit Correction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
