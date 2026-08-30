import {
  AppUser,
  ReportCardSnapshot,
  SubjectResultItem,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { ResultCalculationService } from './resultCalculationService';

export class ReportCardService {
  private static enforceTenant(user: AppUser, targetSchoolId: string) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== targetSchoolId) {
      throw new Error(`Tenant Isolation Violation: User school ${user.schoolId} does not match target school ${targetSchoolId}`);
    }
  }

  /**
   * Batch generate immutable Report Card Snapshots for an Exam
   */
  static async generateReportCardsForExam(
    examId: string,
    schoolId: string,
    user: AppUser,
    options?: { classId?: string; sectionId?: string }
  ): Promise<{ generatedCount: number; reportCards: ReportCardSnapshot[] }> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can generate report card snapshots.');
    }

    const exam = MockDataStore.getExams().find((e) => e.id === examId && e.schoolId === schoolId);
    if (!exam) throw new Error('Exam not found.');

    const school = MockDataStore.getSchools().find((s) => s.id === schoolId);
    const academicYear = MockDataStore.getAcademicYears().find((y) => y.id === exam.academicYearId);
    const gradingScheme = exam.gradingSchemeId
      ? MockDataStore.getGradingSchemes().find((g) => g.id === exam.gradingSchemeId)
      : null;

    let schedules = MockDataStore.getExamSchedules().filter(
      (s) => s.examId === examId && s.schoolId === schoolId
    );

    if (options?.classId) {
      schedules = schedules.filter((s) => s.classId === options.classId);
    }
    if (options?.sectionId) {
      schedules = schedules.filter((s) => s.sectionId === options.sectionId);
    }

    if (schedules.length === 0) {
      throw new Error('No exam schedules found for this examination.');
    }

    const scheduleIds = schedules.map((s) => s.id);
    const allMarks = MockDataStore.getExamMarks().filter(
      (m) => m.schoolId === schoolId && scheduleIds.includes(m.examScheduleId) && m.status !== 'VOID'
    );

    // Group marks by studentId
    const marksByStudent = new Map<string, typeof allMarks>();
    for (const m of allMarks) {
      if (!marksByStudent.has(m.studentId)) {
        marksByStudent.set(m.studentId, []);
      }
      marksByStudent.get(m.studentId)!.push(m);
    }

    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
    const studentAttendanceList = MockDataStore.getStudentAttendance().filter((a) => a.schoolId === schoolId);

    // First pass: compute subject results & summaries for ranking
    const intermediateList: Array<{
      studentId: string;
      student: (typeof students)[0];
      classId: string;
      sectionId: string;
      subjectResults: SubjectResultItem[];
      summary: ReturnType<typeof ResultCalculationService.calculateStudentExamSummary>;
      attendancePercentage: number;
    }> = [];

    for (const [studentId, studentMarks] of marksByStudent.entries()) {
      const student = students.find((s) => s.id === studentId);
      if (!student) continue;

      const classId = studentMarks[0]?.classId || student.classId;
      const sectionId = studentMarks[0]?.sectionId || student.sectionId;

      const subjectResults: SubjectResultItem[] = [];
      for (const sm of studentMarks) {
        const sch = schedules.find((s) => s.id === sm.examScheduleId);
        if (sch) {
          const res = ResultCalculationService.calculateSubjectResult(sm, sch, gradingScheme);
          subjectResults.push(res);
        }
      }

      const summary = ResultCalculationService.calculateStudentExamSummary(exam, subjectResults, gradingScheme);

      // Compute student attendance percentage snapshot
      const studentAtt = studentAttendanceList.filter((a) => a.studentId === studentId);
      let attendancePercentage = 100;
      if (studentAtt.length > 0) {
        const presentCount = studentAtt.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
        attendancePercentage = Number(((presentCount / studentAtt.length) * 100).toFixed(1));
      }

      intermediateList.push({
        studentId,
        student,
        classId,
        sectionId,
        subjectResults,
        summary,
        attendancePercentage,
      });
    }

    // Compute ranks
    const rankSummaries = intermediateList.map((item) => ({
      studentId: item.studentId,
      classId: item.classId,
      sectionId: item.sectionId,
      totalMarksObtained: item.summary.totalMarksObtained,
      overallPercentage: item.summary.overallPercentage,
      overallResult: item.summary.overallResult,
    }));

    const rankMap = ResultCalculationService.calculateRanks(rankSummaries);

    const generatedSnapshots: ReportCardSnapshot[] = [];
    const existingSnapshots = MockDataStore.getReportCards().filter(
      (rc) => rc.examId === examId && rc.schoolId === schoolId
    );

    const now = new Date().toISOString();

    for (const item of intermediateList) {
      const rankInfo = rankMap.get(item.studentId);
      const prevVersions = existingSnapshots.filter((rc) => rc.studentId === item.studentId);
      const latestVersion = prevVersions.sort((a, b) => b.version - a.version)[0];

      if (latestVersion) {
        latestVersion.isLatest = false;
        latestVersion.status = 'SUPERSEDED';
        MockDataStore.updateReportCard(latestVersion);
      }

      const newVersionNumber = (latestVersion?.version || 0) + 1;

      // Extract teacher remarks from marks if available
      const remarksList = item.subjectResults
        .filter((r) => r.remarks && r.remarks.trim().length > 0)
        .map((r) => `${r.subjectName}: ${r.remarks}`);

      const teacherRemarks =
        remarksList.length > 0
          ? remarksList.join(' | ')
          : 'Demonstrated consistent performance and engagement throughout the assessment period.';

      const principalRemarks =
        item.summary.overallResult === 'PASS'
          ? item.summary.overallPercentage >= 85
            ? 'Commendable scholastic distinction and exemplary academic merit.'
            : 'Promoted with satisfactory academic standing.'
          : 'Required to attend remedial guidance and improve core subject comprehension.';

      const snapshot: ReportCardSnapshot = {
        id: `rc_${examId}_${item.studentId}_v${newVersionNumber}`,
        schoolId,
        academicYearId: exam.academicYearId,
        academicYearNameSnapshot: academicYear?.name || 'Academic Year',
        examId: exam.id,
        examNameSnapshot: exam.name,
        studentId: item.student.id,
        studentNameSnapshot: item.student.fullName || `${item.student.firstName} ${item.student.lastName}`,
        admissionNumberSnapshot: item.student.admissionNumber,
        rollNumberSnapshot: item.student.rollNumber,
        classNameSnapshot: item.student.className || 'Grade Class',
        sectionNameSnapshot: item.student.sectionName || 'Section',
        studentPhotoUrlSnapshot: item.student.avatarUrl,
        schoolNameSnapshot: school?.name || 'EduTenant Institution',
        schoolLogoUrlSnapshot: school?.logoUrl,
        schoolAddressSnapshot: school?.address ? `${school.address}, ${school.city || ''} ${school.state || ''}` : undefined,
        schoolPhoneSnapshot: school?.phone,
        schoolEmailSnapshot: school?.email,
        principalNameSnapshot: 'Dr. Evelyn Montgomery, Ph.D.',
        subjects: item.subjectResults,
        totalMaximumMarks: item.summary.totalMaximumMarks,
        totalMarksObtained: item.summary.totalMarksObtained,
        overallPercentage: item.summary.overallPercentage,
        overallGrade: item.summary.overallGrade,
        overallGradePoint: item.summary.overallGradePoint,
        overallResult: item.summary.overallResult,
        classRank: exam.isRankingEnabled ? rankInfo?.classRank : undefined,
        sectionRank: exam.isRankingEnabled ? rankInfo?.sectionRank : undefined,
        totalClassStudents: rankInfo?.totalClass,
        totalSectionStudents: rankInfo?.totalSection,
        attendancePercentageSnapshot: item.attendancePercentage,
        teacherRemarks,
        principalRemarks,
        generatedAt: now,
        publishedAt: now,
        publishedBy: user.uid,
        version: newVersionNumber,
        isLatest: true,
        status: 'PUBLISHED',
      };

      generatedSnapshots.push(snapshot);
    }

    MockDataStore.saveReportCardsBatch(generatedSnapshots);

    // Update exam status to PUBLISHED if it wasn't already
    if (exam.status !== 'PUBLISHED') {
      exam.status = 'PUBLISHED';
      exam.updatedAt = now;
      MockDataStore.updateExam(exam);
    }

    await AuditService.logAction(user, 'REPORT_CARDS_BATCH_GENERATED', 'Exam', examId, {
      examName: exam.name,
      generatedCount: generatedSnapshots.length,
    });

    return { generatedCount: generatedSnapshots.length, reportCards: generatedSnapshots };
  }

  /**
   * Get latest published report card for a single student
   */
  static async getReportCardForStudent(
    studentId: string,
    examId: string,
    schoolId: string,
    user: AppUser
  ): Promise<ReportCardSnapshot | null> {
    this.enforceTenant(user, schoolId);

    // Student/Parent Role Access Control Check
    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (!student || student.id !== studentId) {
        throw new Error('Access Denied: You may only view your own report card records.');
      }
    }

    const cards = MockDataStore.getReportCards().filter(
      (rc) => rc.schoolId === schoolId && rc.examId === examId && rc.studentId === studentId && rc.status === 'PUBLISHED'
    );

    const latest = cards.sort((a, b) => b.version - a.version)[0];
    return latest || null;
  }

  /**
   * Get all historical published report cards for a student
   */
  static async getAllReportCardsForStudent(
    studentId: string,
    schoolId: string,
    user: AppUser
  ): Promise<ReportCardSnapshot[]> {
    this.enforceTenant(user, schoolId);

    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (!student || student.id !== studentId) {
        throw new Error('Access Denied: You may only view your own report card history.');
      }
    }

    const cards = MockDataStore.getReportCards().filter(
      (rc) => rc.schoolId === schoolId && rc.studentId === studentId && rc.status === 'PUBLISHED' && rc.isLatest
    );

    return cards.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  /**
   * Get all report cards for an exam (for Admin / Faculty review & batch export)
   */
  static async getReportCardsForExam(
    examId: string,
    schoolId: string,
    user: AppUser,
    filter?: { classId?: string; sectionId?: string }
  ): Promise<ReportCardSnapshot[]> {
    this.enforceTenant(user, schoolId);

    let cards = MockDataStore.getReportCards().filter(
      (rc) => rc.schoolId === schoolId && rc.examId === examId && rc.isLatest
    );

    if (filter?.classId) {
      const classObj = MockDataStore.getClasses().find((c) => c.id === filter.classId);
      if (classObj) {
        cards = cards.filter((c) => c.classNameSnapshot.toLowerCase() === classObj.name.toLowerCase());
      }
    }

    return cards.sort((a, b) => {
      if (a.rollNumberSnapshot && b.rollNumberSnapshot) {
        return a.rollNumberSnapshot.localeCompare(b.rollNumberSnapshot, undefined, { numeric: true });
      }
      return a.studentNameSnapshot.localeCompare(b.studentNameSnapshot);
    });
  }

  /**
   * Revoke a published report card snapshot
   */
  static async revokeReportCard(
    reportCardId: string,
    schoolId: string,
    reason: string,
    user: AppUser
  ): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can revoke report cards.');
    }

    const rc = MockDataStore.getReportCards().find((r) => r.id === reportCardId && r.schoolId === schoolId);
    if (!rc) throw new Error('Report card snapshot not found.');

    rc.status = 'REVOKED';
    rc.isLatest = false;
    MockDataStore.updateReportCard(rc);

    await AuditService.logAction(user, 'REPORT_CARD_REVOKED', 'ReportCardSnapshot', reportCardId, {
      student: rc.studentNameSnapshot,
      exam: rc.examNameSnapshot,
      reason,
    });
  }
}
