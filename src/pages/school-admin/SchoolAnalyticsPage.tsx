import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  CalendarCheck,
  DollarSign,
  UserCheck,
  Download,
  AlertTriangle,
  Award,
  ChevronRight,
  Sparkles,
  BookOpen,
  PieChart as PieIcon,
  Filter,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { ReportingService } from '../../services/reportingService';
import { ExportService } from '../../services/exportService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import {
  AcademicAnalyticsSummary,
  AttendanceAnalyticsSummary,
  FeeAnalyticsSummary,
  FacultyAnalyticsSummary,
  SchoolKpiMetrics,
} from '../../types';
import { useNavigate } from 'react-router-dom';

export const SchoolAnalyticsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ACADEMICS' | 'ATTENDANCE' | 'FINANCE' | 'FACULTY'>('OVERVIEW');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<string>('all');

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  // Load datasets
  const kpiData: SchoolKpiMetrics = useMemo(() => {
    return ReportingService.getSchoolKpiMetrics(currentUser, schoolId);
  }, [currentUser, schoolId]);

  const academicData: AcademicAnalyticsSummary = useMemo(() => {
    return ReportingService.getAcademicAnalytics(currentUser, schoolId, {
      academicYearId: selectedAcademicYear === 'all' ? undefined : selectedAcademicYear,
      classId: selectedClass === 'all' ? undefined : selectedClass,
    });
  }, [currentUser, schoolId, selectedAcademicYear, selectedClass]);

  const attendanceData: AttendanceAnalyticsSummary = useMemo(() => {
    return ReportingService.getAttendanceAnalytics(currentUser, schoolId, {
      classId: selectedClass === 'all' ? undefined : selectedClass,
    });
  }, [currentUser, schoolId, selectedClass]);

  const feeData: FeeAnalyticsSummary = useMemo(() => {
    return ReportingService.getFeeAnalytics(currentUser, schoolId, {
      classId: selectedClass === 'all' ? undefined : selectedClass,
    });
  }, [currentUser, schoolId, selectedClass]);

  const facultyData: FacultyAnalyticsSummary = useMemo(() => {
    return ReportingService.getFacultyAnalytics(currentUser, schoolId);
  }, [currentUser, schoolId]);

  return (
    <div className="space-y-6">
      {/* Top Page Header with Quick AI and Export Actions */}
      <PageHeader
        title="Institutional Analytics & Intelligence"
        description="Comprehensive telemetry, academic performance metrics, attendance correlation, fee recovery, and faculty workload insights."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/admin/ai-analytics')}
              className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Intelligence Query</span>
            </button>
            <div className="relative group">
              <button className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold shadow-xs transition-all">
                <Download className="w-4 h-4" />
                <span>Export Dataset</span>
              </button>
              <div className="absolute right-0 mt-1 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 hidden group-hover:block z-50">
                <button
                  onClick={() => ExportService.exportStudentsCsv(currentUser, schoolId)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Export Students CSV
                </button>
                <button
                  onClick={() => ExportService.exportAttendanceCsv(currentUser, schoolId)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Export Attendance CSV
                </button>
                <button
                  onClick={() => ExportService.exportExamMarksCsv(currentUser, schoolId)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Export Exam Marks CSV
                </button>
                <button
                  onClick={() => ExportService.exportFeeLedgerCsv(currentUser, schoolId)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Export Fee Ledger CSV
                </button>
                <button
                  onClick={() => ExportService.exportFacultyWorkloadCsv(currentUser, schoolId)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Export Faculty Workload CSV
                </button>
              </div>
            </div>
          </div>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Student Enrollment"
          value={`${kpiData.studentStats.totalEnrolled} / ${kpiData.studentStats.capacity}`}
          subtitle={`${kpiData.studentStats.capacityUtilizationRate}% capacity utilized`}
          icon={<UserCheck className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Attendance Health"
          value={`${kpiData.attendanceStats.todayRate}%`}
          subtitle={`${kpiData.attendanceStats.atRiskStudentsCount} students below 80%`}
          icon={<CalendarCheck className="w-5 h-5" />}
          variant={kpiData.attendanceStats.todayRate >= 90 ? 'emerald' : 'amber'}
        />
        <StatCard
          title="Fee Realization"
          value={`${kpiData.financeStats.collectionRate}%`}
          subtitle={`${kpiData.financeStats.currencySymbol}${kpiData.financeStats.totalCollected.toLocaleString()} collected`}
          icon={<DollarSign className="w-5 h-5" />}
          variant="purple"
        />
        <StatCard
          title="Academic Pass Rate"
          value={`${kpiData.academicStats.passPercentage}%`}
          subtitle={`School avg score: ${kpiData.academicStats.schoolAveragePercentage}%`}
          icon={<Award className="w-5 h-5" />}
          variant="emerald"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'OVERVIEW'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Executive Overview
        </button>
        <button
          onClick={() => setActiveTab('ACADEMICS')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'ACADEMICS'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Academic Performance
        </button>
        <button
          onClick={() => setActiveTab('ATTENDANCE')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'ATTENDANCE'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Attendance Engine
        </button>
        <button
          onClick={() => setActiveTab('FINANCE')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'FINANCE'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Fee Collections & Dues
        </button>
        <button
          onClick={() => setActiveTab('FACULTY')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'FACULTY'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Faculty & Workloads
        </button>
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Subject Mastery Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle>Subject Performance Leaderboard</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {academicData.subjectAverages.map((sub, idx) => (
                    <div key={sub.subjectId} className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center">
                          #{idx + 1}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {sub.subjectName}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {sub.totalEvaluated} graded assessments • Max {sub.maxScore} pts
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-32 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden hidden sm:block">
                          <div
                            className={`h-full rounded-full ${
                              sub.percentage >= 80 ? 'bg-emerald-500' : sub.percentage >= 60 ? 'bg-blue-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${sub.percentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white w-10 text-right">
                          {sub.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Attendance & Demographics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Demographics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Male Students</span>
                    <span className="font-bold text-slate-900 dark:text-white">{kpiData.studentStats.genderRatio.male}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{
                        width: `${(kpiData.studentStats.genderRatio.male / kpiData.studentStats.totalEnrolled) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Female Students</span>
                    <span className="font-bold text-slate-900 dark:text-white">{kpiData.studentStats.genderRatio.female}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-600 h-full rounded-full"
                      style={{
                        width: `${(kpiData.studentStats.genderRatio.female / kpiData.studentStats.totalEnrolled) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-500">
                    <span>Teacher-Student Ratio</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {kpiData.facultyStats.studentTeacherRatio}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Admissions & Website CMS</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Online Inquiries</span>
                    <Badge variant="blue">{kpiData.cmsStats.inquiriesCount} Total</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-xs text-slate-600 dark:text-slate-400">New Unresolved Leads</span>
                    <Badge variant="amber">{kpiData.cmsStats.newInquiriesCount} Pending</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Published News Articles</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{kpiData.cmsStats.publishedNewsCount}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Campus Facilities Listed</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{kpiData.cmsStats.facilitiesCount}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Column: AI Suggestions & Quick Actions */}
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white border-0 shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold tracking-tight">AI Executive Insight</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Academic pass rates are solid at <strong className="text-white">{kpiData.academicStats.passPercentage}%</strong>.
                  However, <strong className="text-amber-300">{academicData.challengingSubject.name}</strong> shows lower average
                  scores ({academicData.challengingSubject.average}%). Recommend scheduling faculty review sessions.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate('/admin/ai-analytics')}
                    className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 border border-white/10"
                  >
                    <span>Launch AI Copilot</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attendance Risk Watchlist</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {attendanceData.atRiskStudents.slice(0, 4).map((st) => (
                    <div key={st.studentId} className="p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {st.studentName}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {st.className} • Adm: {st.admissionNumber}
                        </div>
                      </div>
                      <Badge variant="rose">{st.attendanceRate}% Att.</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: ACADEMIC PERFORMANCE */}
      {activeTab === 'ACADEMICS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Top Performing Subject</span>
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {academicData.topSubject.name} ({academicData.topSubject.average}%)
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Subject Needing Focus</span>
              <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-1">
                {academicData.challengingSubject.name} ({academicData.challengingSubject.average}%)
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Total Evaluated Assessments</span>
              <div className="text-base font-bold text-blue-600 dark:text-blue-400 mt-1">
                {academicData.totalEvaluatedMarks} Mark Entries
              </div>
            </div>
          </div>

          <Card>
            <CardHeader actions={
              <button
                onClick={() => ExportService.exportExamMarksCsv(currentUser, schoolId)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Marks CSV</span>
              </button>
            }>
              <CardTitle>Cohort Pass & Grade Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-7 gap-3 mb-6">
                {Object.entries(academicData.gradeDistribution).map(([grade, count]) => (
                  <div key={grade} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-center border border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-500">Grade {grade}</div>
                    <div className="text-lg font-black text-slate-900 dark:text-white mt-1">{count}</div>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3.5">Classroom Cohort</th>
                      <th className="p-3.5">Enrolled Students</th>
                      <th className="p-3.5">Average Score %</th>
                      <th className="p-3.5">Pass Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {academicData.classPerformance.map((cls) => (
                      <tr key={cls.classId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">{cls.className}</td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">{cls.studentCount} Students</td>
                        <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">{cls.averagePercentage}%</td>
                        <td className="p-3.5">
                          <Badge variant={cls.passPercentage >= 90 ? 'emerald' : 'blue'}>
                            {cls.passPercentage}% Pass Rate
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: ATTENDANCE */}
      {activeTab === 'ATTENDANCE' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Present Logs</span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {attendanceData.totalPresentCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Absences</span>
              <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                {attendanceData.totalAbsentCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Late Arrivals</span>
              <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {attendanceData.totalLateCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Overall Rate</span>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {attendanceData.overallAttendanceRate}%
              </div>
            </div>
          </div>

          <Card>
            <CardHeader actions={
              <button
                onClick={() => ExportService.exportAttendanceCsv(currentUser, schoolId)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Attendance CSV</span>
              </button>
            }>
              <CardTitle>Class-by-Class Attendance Rates</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3.5">Cohort</th>
                      <th className="p-3.5">Roll Call Records</th>
                      <th className="p-3.5">Attendance Compliance Rate</th>
                      <th className="p-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {attendanceData.classWiseAttendance.map((cls) => (
                      <tr key={cls.classId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">{cls.className}</td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">{cls.totalRecorded} checks</td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-28 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${cls.rate >= 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                style={{ width: `${cls.rate}%` }}
                              />
                            </div>
                            <span className="font-bold text-slate-900 dark:text-white">{cls.rate}%</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <Badge variant={cls.rate >= 90 ? 'emerald' : 'amber'}>
                            {cls.rate >= 90 ? 'Healthy' : 'Needs Followup'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: FINANCE */}
      {activeTab === 'FINANCE' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Total Billed Invoices</span>
              <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                ${feeData.totalBilled.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Realized Collections</span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                ${feeData.totalCollected.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Outstanding Balances</span>
              <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                ${feeData.totalOutstanding.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Overdue Dues</span>
              <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                ${feeData.totalOverdue.toLocaleString()}
              </div>
            </div>
          </div>

          <Card>
            <CardHeader actions={
              <button
                onClick={() => ExportService.exportFeeLedgerCsv(currentUser, schoolId)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Fee Ledger</span>
              </button>
            }>
              <CardTitle>Cohort-wise Fee Recovery Rate</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3.5">Cohort</th>
                      <th className="p-3.5">Billed</th>
                      <th className="p-3.5">Collected</th>
                      <th className="p-3.5">Outstanding</th>
                      <th className="p-3.5 text-right">Recovery %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {feeData.classWiseCollection.map((c) => (
                      <tr key={c.classId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">{c.className}</td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">${c.billed.toLocaleString()}</td>
                        <td className="p-3.5 font-semibold text-emerald-600 dark:text-emerald-400">${c.collected.toLocaleString()}</td>
                        <td className="p-3.5 text-amber-600 dark:text-amber-400">${c.outstanding.toLocaleString()}</td>
                        <td className="p-3.5 text-right font-bold text-slate-900 dark:text-white">{c.collectionRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: FACULTY WORKLOAD */}
      {activeTab === 'FACULTY' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Faculty Strength</span>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {facultyData.totalTeachers} Instructors
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Total Assigned Periods / Wk</span>
              <div className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                {facultyData.totalAssignedPeriodsPerWeek} Periods
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 font-medium">Avg Periods / Teacher</span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {facultyData.averagePeriodsPerTeacher} Periods / wk
              </div>
            </div>
          </div>

          <Card>
            <CardHeader actions={
              <button
                onClick={() => ExportService.exportFacultyWorkloadCsv(currentUser, schoolId)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Faculty CSV</span>
              </button>
            }>
              <CardTitle>Faculty Workload & Assessment Compliance</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3.5">Faculty Member</th>
                      <th className="p-3.5">Department</th>
                      <th className="p-3.5">Weekly Periods</th>
                      <th className="p-3.5">Assignments</th>
                      <th className="p-3.5 text-right">Attendance Compliance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {facultyData.teacherWorkloads.map((t) => (
                      <tr key={t.teacherId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900 dark:text-white">{t.teacherName}</div>
                          <div className="text-[10px] text-slate-400">{t.email}</div>
                        </td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">{t.department}</td>
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">{t.periodsPerWeek} / wk</td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-400">{t.assignmentsPublished} active</td>
                        <td className="p-3.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {t.attendanceComplianceRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
