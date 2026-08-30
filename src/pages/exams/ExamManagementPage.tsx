import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  FileCheck,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Layers,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import {
  Exam,
  ExamSchedule,
  ExamStatus,
  ExamType,
  GradingScheme,
  MarkCorrectionRequest,
  ReportCardSnapshot,
  ExamMark,
  SchoolClass,
  SchoolSection,
  Subject,
  Teacher,
  AcademicYear,
} from '../../types';
import { ExamService } from '../../services/examService';
import { MarksService } from '../../services/marksService';
import { ReportCardService } from '../../services/reportCardService';
import { AcademicService } from '../../services/academicService';
import { PrintableReportCard } from '../../components/exams/PrintableReportCard';

export const ExamManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'EXAMS' | 'VERIFICATION' | 'GRADING' | 'CORRECTIONS' | 'REPORTS'>('EXAMS');
  const [loading, setLoading] = useState<boolean>(true);

  // Academic Years state
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<AcademicYear | null>(null);

  // Data states
  const [exams, setExams] = useState<Exam[]>([]);
  const [schedules, setSchedules] = useState<ExamSchedule[]>([]);
  const [gradingSchemes, setGradingSchemes] = useState<GradingScheme[]>([]);
  const [correctionRequests, setCorrectionRequests] = useState<MarkCorrectionRequest[]>([]);
  const [reportCards, setReportCards] = useState<ReportCardSnapshot[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Selected Exam for viewing/editing schedules
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  // Modals
  const [isExamModalOpen, setIsExamModalOpen] = useState<boolean>(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);
  const [editingSchedule, setEditingSchedule] = useState<ExamSchedule | null>(null);

  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState<boolean>(false);
  const [editingScheme, setEditingScheme] = useState<GradingScheme | null>(null);

  const [previewScheduleMarks, setPreviewScheduleMarks] = useState<{ schedule: ExamSchedule; marks: ExamMark[] } | null>(null);
  const [returnRemarks, setReturnRemarks] = useState<string>('');
  const [isReturnModalOpen, setIsReturnModalOpen] = useState<boolean>(false);

  const [previewReportCard, setPreviewReportCard] = useState<ReportCardSnapshot | null>(null);

  // Correction Review Modal
  const [selectedCorrection, setSelectedCorrection] = useState<MarkCorrectionRequest | null>(null);
  const [adminCorrectionRemarks, setAdminCorrectionRemarks] = useState<string>('');

  // Form states for Exam
  const [examForm, setExamForm] = useState({
    name: '',
    code: '',
    examType: 'UNIT_TEST' as ExamType,
    description: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    classes: [] as string[],
    gradingSchemeId: '',
    weightage: 20,
    isRankingEnabled: true,
    rankingScope: 'BOTH' as 'CLASS' | 'SECTION' | 'BOTH',
    passCriteria: 'ALL_SUBJECTS' as 'ALL_SUBJECTS' | 'OVERALL_PERCENTAGE' | 'BOTH',
    minOverallPercentage: 40,
    teacherRemarksEnabled: true,
  });

  // Form states for Schedule
  const [scheduleForm, setScheduleForm] = useState({
    classId: '',
    sectionId: '',
    subjectId: '',
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:00',
    endTime: '11:00',
    room: 'Hall A',
    maximumMarks: 100,
    passingMarks: 40,
    weightage: 20,
    teacherId: '',
  });

  const loadData = async () => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const fetchedYears = await AcademicService.getAcademicYears(activeSchool.id, currentUser);
      setAcademicYears(fetchedYears);

      const activeYear = selectedAcademicYear || fetchedYears.find((y) => y.status === 'ACTIVE') || fetchedYears[0] || null;
      if (!selectedAcademicYear && activeYear) {
        setSelectedAcademicYear(activeYear);
      }

      const [
        fetchedExams,
        fetchedSchemes,
        fetchedCorrections,
        fetchedClasses,
        fetchedSections,
        fetchedSubjects,
        fetchedTeachers,
        fetchedSchedules,
      ] = await Promise.all([
        ExamService.getExams(activeSchool.id, currentUser, activeYear?.id),
        ExamService.getGradingSchemes(activeSchool.id, currentUser),
        MarksService.getCorrectionRequests(activeSchool.id, currentUser),
        AcademicService.getClasses(activeSchool.id, currentUser),
        AcademicService.getSections(activeSchool.id, currentUser),
        AcademicService.getSubjects(activeSchool.id, currentUser),
        AcademicService.getTeachers(activeSchool.id, currentUser),
        ExamService.getAllSchedulesForSchool(activeSchool.id, currentUser, activeYear?.id),
      ]);

      setExams(fetchedExams);
      setGradingSchemes(fetchedSchemes);
      setCorrectionRequests(fetchedCorrections);
      setClasses(fetchedClasses);
      setSections(fetchedSections);
      setSubjects(fetchedSubjects);
      setTeachers(fetchedTeachers);
      setSchedules(fetchedSchedules);

      if (fetchedExams.length > 0 && !selectedExam) {
        setSelectedExam(fetchedExams[0]);
      }
    } catch (err: any) {
      showToast(err.message || 'Error loading examination records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeSchool?.id, selectedAcademicYear?.id, currentUser?.uid]);

  // Load report cards when switching to reports tab or selecting exam
  useEffect(() => {
    if (activeSchool && currentUser && selectedExam) {
      ReportCardService.getReportCardsForExam(selectedExam.id, activeSchool.id, currentUser)
        .then(setReportCards)
        .catch(() => setReportCards([]));
    }
  }, [selectedExam?.id, activeSchool?.id]);

  // Handle Exam Save
  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const yearId = selectedAcademicYear?.id || academicYears[0]?.id;
    if (!activeSchool || !currentUser || !yearId) return;

    try {
      if (editingExam) {
        const updated = await ExamService.updateExam(
          {
            ...editingExam,
            ...examForm,
          },
          currentUser
        );
        setExams(exams.map((ex) => (ex.id === updated.id ? updated : ex)));
        if (selectedExam?.id === updated.id) setSelectedExam(updated);
        showToast('Examination successfully updated.', 'success');
      } else {
        const created = await ExamService.createExam(
          {
            schoolId: activeSchool.id,
            academicYearId: yearId,
            ...examForm,
          },
          currentUser
        );
        setExams([created, ...exams]);
        setSelectedExam(created);
        showToast('Examination created in DRAFT state.', 'success');
      }
      setIsExamModalOpen(false);
      setEditingExam(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save examination.', 'error');
    }
  };

  // Handle Status Transition
  const handleStatusChange = async (examId: string, newStatus: ExamStatus) => {
    if (!activeSchool || !currentUser) return;
    try {
      const updated = await ExamService.updateExamStatus(examId, activeSchool.id, newStatus, currentUser);
      setExams(exams.map((ex) => (ex.id === updated.id ? updated : ex)));
      if (selectedExam?.id === updated.id) setSelectedExam(updated);
      showToast(`Exam transitioned to ${newStatus}.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  // Handle Schedule Save
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const yearId = selectedAcademicYear?.id || academicYears[0]?.id;
    if (!activeSchool || !currentUser || !yearId || !selectedExam) return;

    const classObj = classes.find((c) => c.id === scheduleForm.classId);
    const sectionObj = sections.find((s) => s.id === scheduleForm.sectionId);
    const subjectObj = subjects.find((s) => s.id === scheduleForm.subjectId);
    const teacherObj = teachers.find((t) => t.id === scheduleForm.teacherId);

    try {
      if (editingSchedule) {
        const updated = await ExamService.updateExamSchedule(
          {
            ...editingSchedule,
            ...scheduleForm,
            className: classObj?.name,
            sectionName: sectionObj?.name,
            subjectName: subjectObj?.name,
            subjectCode: subjectObj?.code,
            teacherName: teacherObj ? `${teacherObj.firstName} ${teacherObj.lastName}` : undefined,
          },
          currentUser
        );
        setSchedules(schedules.map((s) => (s.id === updated.id ? updated : s)));
        showToast('Schedule successfully updated.', 'success');
      } else {
        const created = await ExamService.createExamSchedule(
          {
            schoolId: activeSchool.id,
            academicYearId: yearId,
            examId: selectedExam.id,
            ...scheduleForm,
            className: classObj?.name,
            sectionName: sectionObj?.name,
            subjectName: subjectObj?.name,
            subjectCode: subjectObj?.code,
            teacherName: teacherObj ? `${teacherObj.firstName} ${teacherObj.lastName}` : undefined,
          },
          currentUser
        );
        setSchedules([...schedules, created]);
        showToast('Exam schedule slot successfully created.', 'success');
      }
      setIsScheduleModalOpen(false);
      setEditingSchedule(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save schedule slot.', 'error');
    }
  };

  // Open Preview Marks for a Schedule
  const handleInspectScheduleMarks = async (sch: ExamSchedule) => {
    if (!activeSchool || !currentUser) return;
    try {
      const data = await MarksService.getMarksForSchedule(sch.id, activeSchool.id, currentUser);
      setPreviewScheduleMarks(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch schedule marks.', 'error');
    }
  };

  // Admin Verify Marks
  const handleVerifyScheduleMarks = async (scheduleId: string) => {
    if (!activeSchool || !currentUser) return;
    try {
      await MarksService.verifyMarks(scheduleId, activeSchool.id, currentUser);
      showToast('Subject schedule marks verified successfully.', 'success');
      setPreviewScheduleMarks(null);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to verify marks.', 'error');
    }
  };

  // Admin Return Marks
  const handleReturnMarks = async () => {
    if (!activeSchool || !currentUser || !previewScheduleMarks) return;
    try {
      await MarksService.returnMarksToTeacher(
        previewScheduleMarks.schedule.id,
        returnRemarks || 'Re-evaluate calculation accuracy.',
        activeSchool.id,
        currentUser
      );
      showToast('Marks returned to instructor for revision.', 'info');
      setIsReturnModalOpen(false);
      setPreviewScheduleMarks(null);
      setReturnRemarks('');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to return marks.', 'error');
    }
  };

  // Batch Generate & Publish Report Cards
  const handleBatchPublishReportCards = async (examId: string) => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const res = await ReportCardService.generateReportCardsForExam(examId, activeSchool.id, currentUser);
      setReportCards(res.reportCards);
      showToast(`Successfully generated & published ${res.generatedCount} immutable report card transcripts!`, 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to generate report cards.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Review Mark Correction
  const handleReviewCorrection = async (isApproved: boolean) => {
    if (!activeSchool || !currentUser || !selectedCorrection) return;
    try {
      await MarksService.reviewMarkCorrection(
        selectedCorrection.id,
        isApproved,
        adminCorrectionRemarks,
        activeSchool.id,
        currentUser
      );
      showToast(
        isApproved ? 'Correction approved and marks updated.' : 'Correction request rejected.',
        isApproved ? 'success' : 'info'
      );
      setSelectedCorrection(null);
      setAdminCorrectionRemarks('');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to process correction review.', 'error');
    }
  };

  const selectedExamSchedules = selectedExam
    ? schedules.filter((s) => s.examId === selectedExam.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Module 5 Engine
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {selectedAcademicYear?.name || '2026-2027 Academic Year'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Examination, Marks & Report Cards
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Configure examination schedules, monitor grading workflows, verify faculty marks submissions, and publish immutable historical report cards.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setEditingExam(null);
              setExamForm({
                name: '',
                code: `EXAM-${Date.now().toString().slice(-4)}`,
                examType: 'UNIT_TEST',
                description: '',
                startDate: new Date().toISOString().slice(0, 10),
                endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                classes: classes.map((c) => c.id),
                gradingSchemeId: gradingSchemes[0]?.id || '',
                weightage: 20,
                isRankingEnabled: true,
                rankingScope: 'BOTH',
                passCriteria: 'ALL_SUBJECTS',
                minOverallPercentage: 40,
                teacherRemarksEnabled: true,
              });
              setIsExamModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Create Examination</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab('EXAMS')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
            activeTab === 'EXAMS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Exams & Scheduling ({exams.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('VERIFICATION')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
            activeTab === 'VERIFICATION'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Verification & Publishing</span>
          {schedules.filter((s) => s.status === 'COMPLETED').length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-black">
              {schedules.filter((s) => s.status === 'COMPLETED').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('REPORTS')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
            activeTab === 'REPORTS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Published Transcripts ({reportCards.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CORRECTIONS')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
            activeTab === 'CORRECTIONS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>Correction Requests</span>
          {correctionRequests.filter((c) => c.status === 'PENDING').length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-black">
              {correctionRequests.filter((c) => c.status === 'PENDING').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('GRADING')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
            activeTab === 'GRADING'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Grading Schemes ({gradingSchemes.length})</span>
        </button>
      </div>

      {/* TAB 1: EXAMS & SCHEDULING */}
      {activeTab === 'EXAMS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: List of Exams */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Institutional Exams
            </h3>

            {exams.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                <BookOpen className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">No exams configured yet.</p>
              </div>
            ) : (
              exams.map((exam) => {
                const isSelected = selectedExam?.id === exam.id;
                return (
                  <div
                    key={exam.id}
                    onClick={() => setSelectedExam(exam)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-300 dark:bg-blue-950/40 dark:border-blue-700 shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block uppercase tracking-wider">
                          {exam.code}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {exam.name}
                        </h4>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          exam.status === 'PUBLISHED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : exam.status === 'ONGOING'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : exam.status === 'COMPLETED'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            : exam.status === 'ARCHIVED'
                            ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {exam.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{exam.startDate} to {exam.endDate}</span>
                      </div>
                      <div>• {exam.weightage || 0}% Weight</div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <span className="text-[11px] text-slate-400 font-medium">
                        {exam.classes.length} Classes Assigned
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingExam(exam);
                            setExamForm({
                              name: exam.name,
                              code: exam.code,
                              examType: exam.examType as ExamType,
                              description: exam.description || '',
                              startDate: exam.startDate,
                              endDate: exam.endDate,
                              classes: exam.classes,
                              gradingSchemeId: exam.gradingSchemeId || '',
                              weightage: exam.weightage || 20,
                              isRankingEnabled: exam.isRankingEnabled,
                              rankingScope: exam.rankingScope || 'BOTH',
                              passCriteria: exam.passCriteria || 'ALL_SUBJECTS',
                              minOverallPercentage: exam.minOverallPercentage || 40,
                              teacherRemarksEnabled: exam.teacherRemarksEnabled,
                            });
                            setIsExamModalOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-blue-600 rounded-md transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Selected Exam Details & Subject Schedules */}
          <div className="lg:col-span-2 space-y-6">
            {selectedExam ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
                {/* Exam Metadata Card */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {selectedExam.code}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-xs text-slate-500 font-medium">
                        Type: {selectedExam.examType.replace('_', ' ')}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selectedExam.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                      {selectedExam.description || 'Institutional assessment period.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedExam.status}
                      onChange={(e) => handleStatusChange(selectedExam.id, e.target.value as ExamStatus)}
                      className="text-xs font-bold py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="DRAFT">Status: DRAFT</option>
                      <option value="SCHEDULED">Status: SCHEDULED</option>
                      <option value="ONGOING">Status: ONGOING</option>
                      <option value="COMPLETED">Status: COMPLETED</option>
                      <option value="RESULT_PROCESSING">Status: PROCESSING</option>
                      <option value="PUBLISHED">Status: PUBLISHED</option>
                      <option value="ARCHIVED">Status: ARCHIVED</option>
                    </select>

                    <button
                      onClick={() => handleBatchPublishReportCards(selectedExam.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Compute & Publish Transcripts</span>
                    </button>
                  </div>
                </div>

                {/* Subject Schedules Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Subject Assessment Schedules
                      </h3>
                      <p className="text-xs text-slate-500">
                        Configured exam slots and grading assignments for this term.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingSchedule(null);
                        setScheduleForm({
                          classId: classes[0]?.id || '',
                          sectionId: sections[0]?.id || '',
                          subjectId: subjects[0]?.id || '',
                          date: selectedExam.startDate,
                          startTime: '09:00',
                          endTime: '11:00',
                          room: 'Hall A-101',
                          maximumMarks: 100,
                          passingMarks: 40,
                          weightage: 20,
                          teacherId: teachers[0]?.id || '',
                        });
                        setIsScheduleModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Subject Schedule</span>
                    </button>
                  </div>

                  {selectedExamSchedules.length === 0 ? (
                    <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                      <p className="text-xs text-slate-500 font-semibold">
                        No subject examination slots scheduled yet for this assessment.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                            <th className="py-2.5 px-3">Subject & Code</th>
                            <th className="py-2.5 px-3">Class & Section</th>
                            <th className="py-2.5 px-3">Exam Date & Time</th>
                            <th className="py-2.5 px-3 text-center">Marks (Max / Pass)</th>
                            <th className="py-2.5 px-3">Assigned Faculty</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {selectedExamSchedules.map((sch) => (
                            <tr key={sch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                              <td className="py-3 px-3">
                                <span className="font-bold text-slate-900 dark:text-white block">
                                  {sch.subjectName}
                                </span>
                                <span className="text-[10px] text-slate-400">{sch.subjectCode}</span>
                              </td>
                              <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                                {sch.className} — {sch.sectionName}
                              </td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                                <span className="block font-medium">{sch.date}</span>
                                <span className="text-[10px] text-slate-400">
                                  {sch.startTime} - {sch.endTime} ({sch.room || 'Room TBD'})
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-bold text-slate-900 dark:text-white">
                                {sch.maximumMarks} / <span className="text-slate-400 font-normal">{sch.passingMarks}</span>
                              </td>
                              <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                                {sch.teacherName || 'Faculty Unassigned'}
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    sch.status === 'COMPLETED'
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                  }`}
                                >
                                  {sch.status}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right">
                                <button
                                  onClick={() => handleInspectScheduleMarks(sch)}
                                  className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Marks</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Select an exam on the left to view and schedule details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VERIFICATION & PUBLISHING */}
      {activeTab === 'VERIFICATION' && (
        <div className="space-y-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Faculty Marks Verification & Publishing
              </h2>
              <p className="text-xs text-slate-500">
                Review submitted grading sheets from faculty instructors and approve results.
              </p>
            </div>
            {selectedExam && (
              <button
                onClick={() => handleBatchPublishReportCards(selectedExam.id)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Publish All Report Cards for {selectedExam.name}</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                  <th className="py-3 px-3">Examination</th>
                  <th className="py-3 px-3">Subject & Class</th>
                  <th className="py-3 px-3">Assigned Faculty</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Workflow State</th>
                  <th className="py-3 px-3 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {schedules.map((sch) => {
                  const examObj = exams.find((e) => e.id === sch.examId);
                  return (
                    <tr key={sch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                        {examObj?.name || sch.examId}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                          {sch.subjectName}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {sch.className} — {sch.sectionName}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {sch.teacherName || 'Faculty Instructor'}
                      </td>
                      <td className="py-3 px-3 text-slate-500">{sch.date}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            sch.status === 'COMPLETED'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {sch.status === 'COMPLETED' ? 'SUBMITTED FOR VERIFICATION' : sch.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleInspectScheduleMarks(sch)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review Sheet</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PUBLISHED TRANSCRIPTS & REPORTS */}
      {activeTab === 'REPORTS' && (
        <div className="space-y-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Official Published Report Card Transcripts
              </h2>
              <p className="text-xs text-slate-500">
                Immutable student report card snapshots with historical academic preservation.
              </p>
            </div>
          </div>

          {reportCards.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <GraduationCap className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
              <p className="text-xs text-slate-500 font-semibold">
                No report cards generated yet for this examination. Click "Compute & Publish Transcripts" to generate.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">Admission / Roll</th>
                    <th className="py-3 px-3">Class & Section</th>
                    <th className="py-3 px-3 text-center">Aggregate Marks</th>
                    <th className="py-3 px-3 text-center">Percentage</th>
                    <th className="py-3 px-3 text-center">Grade & GPA</th>
                    <th className="py-3 px-3 text-center">Rank</th>
                    <th className="py-3 px-3 text-center">Result</th>
                    <th className="py-3 px-3 text-right">Official Document</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {reportCards.map((rc) => (
                    <tr key={rc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                        {rc.studentNameSnapshot}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {rc.admissionNumberSnapshot} ({rc.rollNumberSnapshot || 'N/A'})
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {rc.classNameSnapshot} — {rc.sectionNameSnapshot}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-900 dark:text-white">
                        {rc.totalMarksObtained} / {rc.totalMaximumMarks}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-blue-700 dark:text-blue-400">
                        {rc.overallPercentage}%
                      </td>
                      <td className="py-3 px-3 text-center font-black text-slate-900 dark:text-white">
                        {rc.overallGrade} ({rc.overallGradePoint} pts)
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-700 dark:text-slate-300">
                        {rc.sectionRank ? `#${rc.sectionRank}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            rc.overallResult === 'PASS'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {rc.overallResult}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setPreviewReportCard(rc)}
                          className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 font-bold text-xs inline-flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>View / Print</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CORRECTION REQUESTS */}
      {activeTab === 'CORRECTIONS' && (
        <div className="space-y-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Faculty Mark Correction Requests
            </h2>
            <p className="text-xs text-slate-500">
              Audit and approve post-publication corrections with immutable audit logging.
            </p>
          </div>

          {correctionRequests.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-50" />
              <p className="text-xs text-slate-500 font-semibold">No pending mark correction requests.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                    <th className="py-3 px-3">Student & Subject</th>
                    <th className="py-3 px-3 text-center">Old Marks</th>
                    <th className="py-3 px-3 text-center">Requested Marks</th>
                    <th className="py-3 px-3">Reason / Justification</th>
                    <th className="py-3 px-3">Requested By</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {correctionRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 dark:text-white block">
                          {req.studentName}
                        </span>
                        <span className="text-[10px] text-slate-400">{req.subjectName}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-500">
                        {req.oldMarks !== undefined ? req.oldMarks : req.oldAttendanceStatus}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                        {req.newMarks !== undefined ? req.newMarks : req.newAttendanceStatus}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400 italic max-w-xs truncate">
                        "{req.reason}"
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {req.requestedByName}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            req.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {req.status === 'PENDING' ? (
                          <button
                            onClick={() => setSelectedCorrection(req)}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                          >
                            Review
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GRADING SCHEMES */}
      {activeTab === 'GRADING' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gradingSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {scheme.name}
                      </h3>
                      {scheme.isDefault && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          Institutional Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{scheme.description}</p>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 text-[10px] font-bold text-slate-400 uppercase">
                        <th className="py-2 px-3">Grade Letter</th>
                        <th className="py-2 px-3 text-center">Score Range (%)</th>
                        <th className="py-2 px-3 text-center">Grade Point</th>
                        <th className="py-2 px-3">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {scheme.rules.map((rule) => (
                        <tr key={rule.id}>
                          <td className="py-2 px-3 font-bold text-blue-700 dark:text-blue-400">
                            {rule.grade}
                          </td>
                          <td className="py-2 px-3 text-center font-medium text-slate-700 dark:text-slate-300">
                            {rule.minPercentage}% - {rule.maxPercentage}%
                          </td>
                          <td className="py-2 px-3 text-center font-bold text-slate-900 dark:text-white">
                            {rule.gradePoint.toFixed(1)}
                          </td>
                          <td className="py-2 px-3 text-slate-500 text-[11px]">{rule.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE / EDIT EXAM MODAL */}
      {isExamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingExam ? 'Edit Examination' : 'Create New Examination'}
              </h3>
              <button
                onClick={() => setIsExamModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={examForm.name}
                    onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                    placeholder="e.g. Mid-Term Assessment 2026"
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={examForm.code}
                    onChange={(e) => setExamForm({ ...examForm, code: e.target.value })}
                    placeholder="e.g. MID-2026"
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Type
                  </label>
                  <select
                    value={examForm.examType}
                    onChange={(e) => setExamForm({ ...examForm, examType: e.target.value as ExamType })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="UNIT_TEST">Unit Test / Quiz</option>
                    <option value="PERIODIC_TEST">Periodic Assessment</option>
                    <option value="HALF_YEARLY">Half Yearly / Midterm</option>
                    <option value="ANNUAL">Annual Final Board</option>
                    <option value="PRACTICAL">Laboratory Practical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Weightage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={examForm.weightage}
                    onChange={(e) => setExamForm({ ...examForm, weightage: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={examForm.startDate}
                    onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={examForm.endDate}
                    onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Save Examination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCHEDULE SLOT MODAL */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingSchedule ? 'Edit Schedule Slot' : 'Add Subject Schedule Slot'}
              </h3>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class
                  </label>
                  <select
                    value={scheduleForm.classId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, classId: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section
                  </label>
                  <select
                    value={scheduleForm.sectionId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, sectionId: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={scheduleForm.subjectId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, subjectId: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Faculty Instructor
                  </label>
                  <select
                    value={scheduleForm.teacherId}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, teacherId: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Assign Instructor --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.firstName} {t.lastName} ({t.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Exam Date
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Maximum Marks *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={scheduleForm.maximumMarks}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, maximumMarks: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Passing Marks *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={scheduleForm.passingMarks}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, passingMarks: Number(e.target.value) })}
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Room / Hall
                  </label>
                  <input
                    type="text"
                    value={scheduleForm.room}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, room: e.target.value })}
                    placeholder="e.g. Hall A-101"
                    className="w-full text-xs py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Save Schedule Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MARKS & VERIFY MODAL */}
      {previewScheduleMarks && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-4xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Faculty Grading Sheet Preview — {previewScheduleMarks.schedule.subjectName}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewScheduleMarks.schedule.className} • {previewScheduleMarks.schedule.sectionName} (Instructor: {previewScheduleMarks.schedule.teacherName || 'Faculty'})
                </p>
              </div>
              <button
                onClick={() => setPreviewScheduleMarks(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                    <th className="py-2.5 px-3">Roll No</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3 text-center">Attendance</th>
                    <th className="py-2.5 px-3 text-center">Marks (Max: {previewScheduleMarks.schedule.maximumMarks})</th>
                    <th className="py-2.5 px-3 text-center">Grade</th>
                    <th className="py-2.5 px-3">Instructor Remarks</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {previewScheduleMarks.marks.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3 text-slate-500 font-bold">{m.rollNumberSnapshot || '—'}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                        {m.studentNameSnapshot}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {m.attendanceStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-700 dark:text-blue-400">
                        {m.attendanceStatus === 'PRESENT' ? (m.marksObtained !== undefined ? m.marksObtained : '—') : m.attendanceStatus}
                      </td>
                      <td className="py-2.5 px-3 text-center font-black text-slate-900 dark:text-white">
                        {m.grade || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 italic text-[11px]">
                        {m.remarks || '—'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(true)}
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold"
              >
                Return with Feedback
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewScheduleMarks(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyScheduleMarks(previewScheduleMarks.schedule.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify All Marks</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RETURN MARKS MODAL */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Return Grading Sheet to Faculty
            </h3>
            <p className="text-xs text-slate-500">
              Please specify the audit feedback or discrepancies that require correction.
            </p>
            <textarea
              rows={3}
              required
              value={returnRemarks}
              onChange={(e) => setReturnRemarks(e.target.value)}
              placeholder="e.g. Please recheck question 4 calculation for Sophia Martinez."
              className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReturnMarks}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Send Return Notice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORRECTION REVIEW MODAL */}
      {selectedCorrection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Review Mark Correction Request
            </h3>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedCorrection.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Subject:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedCorrection.subjectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current / Old Marks:</span>
                <span className="font-bold text-slate-500">{selectedCorrection.oldMarks}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Proposed New Marks:</span>
                <span className="font-black text-blue-600 dark:text-blue-400">{selectedCorrection.newMarks}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 italic">
                "{selectedCorrection.reason}"
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Admin Review Notes
              </label>
              <textarea
                rows={2}
                value={adminCorrectionRemarks}
                onChange={(e) => setAdminCorrectionRemarks(e.target.value)}
                placeholder="e.g. Verified with student physical test script."
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setSelectedCorrection(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleReviewCorrection(false)}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleReviewCorrection(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Approve Correction
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE REPORT CARD MODAL */}
      {previewReportCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
          <div className="max-w-4xl w-full my-8">
            <PrintableReportCard
              reportCard={previewReportCard}
              onClose={() => setPreviewReportCard(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
