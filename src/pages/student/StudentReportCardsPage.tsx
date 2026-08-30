import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  GraduationCap,
  Printer,
  ShieldCheck,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { usePortal } from '../../contexts/PortalContext';
import { ReportCardSnapshot, Student } from '../../types';
import { ReportCardService } from '../../services/reportCardService';
import { MockDataStore } from '../../services/mockDataStore';
import { PrintableReportCard } from '../../components/exams/PrintableReportCard';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';

export const StudentReportCardsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();
  const { activeStudent } = usePortal();

  const [loading, setLoading] = useState<boolean>(true);
  const [reportCards, setReportCards] = useState<ReportCardSnapshot[]>([]);
  const [selectedReportCard, setSelectedReportCard] = useState<ReportCardSnapshot | null>(null);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);

  useEffect(() => {
    const fetchStudentReportCards = async () => {
      if (!activeSchool || !currentUser) return;
      try {
        setLoading(true);
        // Find matching student record from active student context or current user
        let student: Student | null = activeStudent || null;
        if (!student) {
          student = MockDataStore.getStudents().find((s) => s.userId === currentUser.uid) || null;
        }
        if (!student) {
          student = MockDataStore.getStudents().find((s) => s.schoolId === activeSchool.id) || null;
        }

        if (student) {
          setCurrentStudent(student);
          const history = await ReportCardService.getAllReportCardsForStudent(
            student.id,
            activeSchool.id,
            currentUser
          );
          setReportCards(history);
          if (history.length > 0) {
            setSelectedReportCard(history[0]);
          } else {
            setSelectedReportCard(null);
          }
        }
      } catch (err: any) {
        showToast(err.message || 'Error loading academic transcripts', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentReportCards();
  }, [activeSchool?.id, currentUser?.uid, activeStudent?.id]);

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Student Academic Records
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Student: {currentStudent?.fullName || currentUser?.displayName}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Official Academic Transcripts & Report Cards
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Access verified and published examination grade sheets, scholastic appraisals, and official transcripts.
          </p>
        </div>

        {selectedReportCard && (
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all hover:shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Print Official Transcript</span>
          </button>
        )}
      </div>

      {/* KPI Cards for Latest Published Exam */}
      {selectedReportCard && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-medium text-slate-500 block">Overall Percentage</span>
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
              {selectedReportCard.overallPercentage}%
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Cumulative Aggregate</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-medium text-slate-500 block">Overall Grade & GPA</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {selectedReportCard.overallGrade}
              <span className="text-sm font-semibold text-slate-400 ml-1">
                ({selectedReportCard.overallGradePoint} pts)
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Scholastic Scale</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-medium text-slate-500 block">Section Rank</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {selectedReportCard.sectionRank ? `#${selectedReportCard.sectionRank}` : '—'}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              Class Total: {selectedReportCard.totalSectionStudents || 30} Students
            </span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-medium text-slate-500 block">Result Standing</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {selectedReportCard.overallResult}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              Attendance: {selectedReportCard.attendancePercentageSnapshot || 100}%
            </span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: List of Published Exams */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Historical Assessments ({reportCards.length})
          </h3>

          {reportCards.length === 0 ? (
            <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No published report cards available yet.
            </div>
          ) : (
            reportCards.map((rc) => {
              const isSelected = selectedReportCard?.id === rc.id;
              return (
                <div
                  key={rc.id}
                  onClick={() => setSelectedReportCard(rc)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 dark:bg-blue-950/40 dark:border-blue-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {rc.examNameSnapshot}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800">
                      {rc.overallGrade}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 mb-2">
                    {rc.academicYearNameSnapshot} • {rc.classNameSnapshot}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Score: {rc.overallPercentage}%</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Rank: #{rc.sectionRank || 1}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Printable Official Report Card */}
        <div className="lg:col-span-3">
          {selectedReportCard ? (
            <PrintableReportCard reportCard={selectedReportCard} showPrintButton={false} />
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Award className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
              <p className="text-xs text-slate-500 font-semibold">
                Select an examination record on the left to view the official transcript.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
