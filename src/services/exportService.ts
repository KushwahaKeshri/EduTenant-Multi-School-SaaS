// ----------------------------------------------------
// Reusable Production Export Engine (Module 10)
// Universal CSV, Formatted Print/PDF Data Builders
// ----------------------------------------------------

import { AppUser } from '../types';
import { ReportingService } from './reportingService';
import { MockDataStore } from './mockDataStore';

export class ExportService {
  /**
   * Universal CSV Download trigger
   */
  static triggerDownload(csvContent: string, fileName: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Helper to escape CSV cell contents
   */
  private static escapeCsv(value: string | number | undefined | null): string {
    if (value === undefined || value === null) return '""';
    const str = String(value).replace(/"/g, '""');
    return `"${str}"`;
  }

  /**
   * 1. Export Student Directory
   */
  static exportStudentsCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);
    const sections = MockDataStore.getSections().filter((s) => s.schoolId === schoolId);

    const headers = [
      'Admission No',
      'Roll No',
      'First Name',
      'Last Name',
      'Gender',
      'Class',
      'Section',
      'Date of Birth',
      'Status',
      'Admission Date',
    ];

    const rows = students.map((s) => {
      const cls = classes.find((c) => c.id === s.currentClassId)?.name || 'N/A';
      const sec = sections.find((sec) => sec.id === s.currentSectionId)?.name || 'N/A';
      return [
        this.escapeCsv(s.admissionNumber),
        this.escapeCsv(s.rollNumber),
        this.escapeCsv(s.firstName),
        this.escapeCsv(s.lastName),
        this.escapeCsv(s.gender),
        this.escapeCsv(cls),
        this.escapeCsv(sec),
        this.escapeCsv(s.dateOfBirth),
        this.escapeCsv(s.status),
        this.escapeCsv(s.admissionDate),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `students_roster_${schoolId}_${Date.now()}.csv`);
  }

  /**
   * 2. Export Attendance Report
   */
  static exportAttendanceCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const records = MockDataStore.getStudentAttendanceRecords().filter((a) => a.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);

    const headers = [
      'Date',
      'Admission No',
      'Student Name',
      'Class',
      'Status',
      'Late Minutes',
      'Remarks',
    ];

    const rows = records.map((r) => {
      const std = students.find((s) => s.id === r.studentId);
      const cls = classes.find((c) => c.id === r.classId)?.name || 'N/A';
      return [
        this.escapeCsv(r.date),
        this.escapeCsv(std?.admissionNumber || 'N/A'),
        this.escapeCsv(std ? `${std.firstName} ${std.lastName}` : 'N/A'),
        this.escapeCsv(cls),
        this.escapeCsv(r.status),
        this.escapeCsv(r.lateMinutes || 0),
        this.escapeCsv(r.remarks || ''),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `attendance_logs_${schoolId}_${Date.now()}.csv`);
  }

  /**
   * 3. Export Financial Fee Ledger
   */
  static exportFeeLedgerCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const invoices = MockDataStore.getInvoices().filter((i) => i.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    const headers = [
      'Invoice Number',
      'Student Admission No',
      'Student Name',
      'Issue Date',
      'Due Date',
      'Total Amount',
      'Paid Amount',
      'Balance Outstanding',
      'Status',
    ];

    const rows = invoices.map((inv) => {
      const std = students.find((s) => s.id === inv.studentId);
      return [
        this.escapeCsv(inv.invoiceNumber),
        this.escapeCsv(std?.admissionNumber || 'N/A'),
        this.escapeCsv(std ? `${std.firstName} ${std.lastName}` : 'N/A'),
        this.escapeCsv(inv.issueDate),
        this.escapeCsv(inv.dueDate),
        this.escapeCsv(inv.totalAmount),
        this.escapeCsv(inv.paidAmount),
        this.escapeCsv(inv.balanceAmount),
        this.escapeCsv(inv.status),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `financial_fee_ledger_${schoolId}_${Date.now()}.csv`);
  }

  /**
   * 4. Export Academic Examination Marks
   */
  static exportExamMarksCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const marks = MockDataStore.getExamMarks().filter((m) => m.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
    const subjects = MockDataStore.getSubjects().filter((s) => s.schoolId === schoolId);
    const exams = MockDataStore.getExams().filter((e) => e.schoolId === schoolId);

    const headers = [
      'Exam Title',
      'Student Name',
      'Admission No',
      'Subject',
      'Marks Obtained',
      'Max Marks',
      'Percentage (%)',
      'Grade',
    ];

    const rows = marks.map((m) => {
      const std = students.find((s) => s.id === m.studentId);
      const sub = subjects.find((s) => s.id === m.subjectId);
      const exam = exams.find((e) => e.id === m.examId);
      const pct = m.maxMarks > 0 ? Math.round((m.marksObtained / m.maxMarks) * 100) : 0;
      return [
        this.escapeCsv(exam?.title || 'Examination'),
        this.escapeCsv(std ? `${std.firstName} ${std.lastName}` : 'N/A'),
        this.escapeCsv(std?.admissionNumber || 'N/A'),
        this.escapeCsv(sub?.name || 'Subject'),
        this.escapeCsv(m.marksObtained),
        this.escapeCsv(m.maxMarks),
        this.escapeCsv(pct),
        this.escapeCsv(m.grade || 'N/A'),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `academic_exam_marks_${schoolId}_${Date.now()}.csv`);
  }

  /**
   * 5. Export Faculty Workload Distribution
   */
  static exportFacultyWorkloadCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const facultyData = ReportingService.getFacultyAnalytics(user, schoolId);

    const headers = [
      'Teacher Name',
      'Email',
      'Department',
      'Assigned Classes',
      'Assigned Subjects',
      'Periods / Week',
      'Published Assignments',
      'Pending Submissions',
    ];

    const rows = facultyData.teacherWorkloads.map((t) => [
      this.escapeCsv(t.teacherName),
      this.escapeCsv(t.email),
      this.escapeCsv(t.department),
      this.escapeCsv(t.assignedClassesCount),
      this.escapeCsv(t.assignedSubjectsCount),
      this.escapeCsv(t.periodsPerWeek),
      this.escapeCsv(t.assignmentsPublished),
      this.escapeCsv(t.pendingGradingCount),
    ].join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `faculty_workload_${schoolId}_${Date.now()}.csv`);
  }

  /**
   * 6. Export Admission Inquiries Pipeline
   */
  static exportInquiriesCsv(user: AppUser | null, schoolId: string): void {
    if (!user) throw new Error('Unauthorized');
    const inquiries = MockDataStore.getPublicInquiries().filter((i) => i.schoolId === schoolId);

    const headers = [
      'Date Submitted',
      'Student Name',
      'Parent Name',
      'Email',
      'Phone',
      'Grade Applying For',
      'Status',
      'Notes',
    ];

    const rows = inquiries.map((i) => [
      this.escapeCsv(i.createdAt),
      this.escapeCsv(i.studentName),
      this.escapeCsv(i.parentName),
      this.escapeCsv(i.email),
      this.escapeCsv(i.phone),
      this.escapeCsv(i.gradeApplyingFor),
      this.escapeCsv(i.status),
      this.escapeCsv(i.adminNotes || ''),
    ].join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    this.triggerDownload(csv, `admissions_inquiries_${schoolId}_${Date.now()}.csv`);
  }
}
