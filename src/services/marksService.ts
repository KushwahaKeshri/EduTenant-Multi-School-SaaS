import {
  AppUser,
  ExamMark,
  ExamSchedule,
  MarkCorrectionRequest,
  TeacherExamStats,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { ResultCalculationService } from './resultCalculationService';

export class MarksService {
  private static enforceTenant(user: AppUser, targetSchoolId: string) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== targetSchoolId) {
      throw new Error(`Tenant Isolation Violation: User school ${user.schoolId} does not match target school ${targetSchoolId}`);
    }
  }

  /**
   * Verify teacher permission for a specific schedule
   */
  static async verifyTeacherAccessToSchedule(
    schedule: ExamSchedule,
    user: AppUser
  ): Promise<boolean> {
    if (user.role === 'SUPER_ADMIN' || user.role === 'SCHOOL_ADMIN') {
      return true;
    }
    if (user.role === 'TEACHER') {
      // Check direct assignment on schedule
      if (schedule.teacherId === user.uid) return true;

      // Check teacherAssignments table
      const assignments = MockDataStore.getTeacherAssignments();
      const hasAssignment = assignments.some(
        (a) =>
          a.schoolId === schedule.schoolId &&
          a.teacherId === user.uid &&
          a.classId === schedule.classId &&
          a.sectionId === schedule.sectionId &&
          a.subjectId === schedule.subjectId &&
          a.status !== 'ARCHIVED'
      );
      return hasAssignment;
    }
    return false;
  }

  /**
   * Get all marks for an Exam Schedule, populating default entries for enrolled students if missing
   */
  static async getMarksForSchedule(
    scheduleId: string,
    schoolId: string,
    user: AppUser
  ): Promise<{ schedule: ExamSchedule; marks: ExamMark[] }> {
    this.enforceTenant(user, schoolId);

    const schedule = MockDataStore.getExamSchedules().find(
      (s) => s.id === scheduleId && s.schoolId === schoolId
    );
    if (!schedule) throw new Error('Exam schedule not found.');

    const canAccess = await this.verifyTeacherAccessToSchedule(schedule, user);
    if (!canAccess && user.role !== 'STUDENT' && user.role !== 'PARENT') {
      throw new Error('Unauthorized: You are not assigned to instruct or grade this subject section.');
    }

    const exam = MockDataStore.getExams().find((e) => e.id === schedule.examId);
    const academicYear = MockDataStore.getAcademicYears().find((y) => y.id === schedule.academicYearId);
    const gradingScheme = exam?.gradingSchemeId
      ? MockDataStore.getGradingSchemes().find((g) => g.id === exam.gradingSchemeId)
      : null;

    let existingMarks = MockDataStore.getExamMarks().filter(
      (m) => m.examScheduleId === scheduleId && m.schoolId === schoolId && m.status !== 'VOID'
    );

    // Get all enrolled students in this class/section
    const enrollments = MockDataStore.getStudentEnrollments().filter(
      (enr) =>
        enr.schoolId === schoolId &&
        enr.classId === schedule.classId &&
        enr.sectionId === schedule.sectionId &&
        enr.status === 'ACTIVE'
    );

    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    const missingEnrollments = enrollments.filter(
      (enr) => !existingMarks.some((m) => m.studentId === enr.studentId)
    );

    if (missingEnrollments.length > 0) {
      const newEntries: ExamMark[] = [];

      for (const enr of missingEnrollments) {
        const student = students.find((s) => s.id === enr.studentId);
        if (!student) continue;

        const defaultGrade = ResultCalculationService.getGradeForPercentage(0, gradingScheme);

        const newMark: ExamMark = {
          id: `mk_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          schoolId,
          academicYearId: schedule.academicYearId,
          examId: schedule.examId,
          examScheduleId: schedule.id,
          studentId: student.id,
          classId: schedule.classId,
          sectionId: schedule.sectionId,
          subjectId: schedule.subjectId,
          teacherId: schedule.teacherId || user.uid,
          marksObtained: undefined,
          maximumMarks: schedule.maximumMarks,
          passingMarks: schedule.passingMarks,
          status: 'DRAFT',
          attendanceStatus: 'PRESENT',
          isPassed: false,
          grade: defaultGrade.grade,
          gradePoint: defaultGrade.gradePoint,
          studentNameSnapshot: student.fullName || `${student.firstName} ${student.lastName}`,
          admissionNumberSnapshot: student.admissionNumber,
          rollNumberSnapshot: enr.rollNumber || student.rollNumber,
          classNameSnapshot: schedule.className || 'Grade Class',
          sectionNameSnapshot: schedule.sectionName || 'Section',
          subjectNameSnapshot: schedule.subjectName || 'Subject',
          teacherNameSnapshot: schedule.teacherName || user.displayName,
          examNameSnapshot: exam?.name || 'Examination',
          academicYearNameSnapshot: academicYear?.name || 'Academic Year',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        newEntries.push(newMark);
      }

      if (newEntries.length > 0) {
        MockDataStore.saveExamMarksBatch(newEntries);
        existingMarks = [...existingMarks, ...newEntries];
      }
    }

    // Sort by roll number or student name
    existingMarks.sort((a, b) => {
      if (a.rollNumberSnapshot && b.rollNumberSnapshot) {
        return a.rollNumberSnapshot.localeCompare(b.rollNumberSnapshot, undefined, { numeric: true });
      }
      return a.studentNameSnapshot.localeCompare(b.studentNameSnapshot);
    });

    return { schedule, marks: existingMarks };
  }

  /**
   * Save draft marks for a schedule
   */
  static async saveDraftMarks(
    scheduleId: string,
    marksData: Array<{
      id: string;
      marksObtained?: number;
      attendanceStatus: 'PRESENT' | 'ABSENT' | 'NOT_APPEARED' | 'EXEMPTED';
      remarks?: string;
    }>,
    schoolId: string,
    user: AppUser
  ): Promise<ExamMark[]> {
    this.enforceTenant(user, schoolId);

    const schedule = MockDataStore.getExamSchedules().find((s) => s.id === scheduleId && s.schoolId === schoolId);
    if (!schedule) throw new Error('Schedule not found.');

    const canAccess = await this.verifyTeacherAccessToSchedule(schedule, user);
    if (!canAccess) throw new Error('Unauthorized: You cannot edit marks for this subject schedule.');

    const exam = MockDataStore.getExams().find((e) => e.id === schedule.examId);
    const gradingScheme = exam?.gradingSchemeId
      ? MockDataStore.getGradingSchemes().find((g) => g.id === exam.gradingSchemeId)
      : null;

    const allMarks = MockDataStore.getExamMarks();
    const updatedList: ExamMark[] = [];

    for (const item of marksData) {
      const existing = allMarks.find((m) => m.id === item.id && m.schoolId === schoolId);
      if (!existing) continue;

      if (existing.status === 'PUBLISHED' && user.role === 'TEACHER') {
        throw new Error('Published marks are locked. Please submit a formal Mark Correction Request.');
      }

      let marksObtained = item.marksObtained;
      if (item.attendanceStatus !== 'PRESENT') {
        marksObtained = item.attendanceStatus === 'EXEMPTED' ? undefined : 0;
      }

      if (typeof marksObtained === 'number') {
        if (marksObtained < 0 || marksObtained > schedule.maximumMarks) {
          throw new Error(`Marks for ${existing.studentNameSnapshot} must be between 0 and ${schedule.maximumMarks}.`);
        }
      }

      const percentage =
        typeof marksObtained === 'number' && schedule.maximumMarks > 0
          ? (marksObtained / schedule.maximumMarks) * 100
          : 0;

      const gradeInfo = ResultCalculationService.getGradeForPercentage(percentage, gradingScheme);
      const isPassed =
        item.attendanceStatus === 'EXEMPTED'
          ? true
          : typeof marksObtained === 'number' && marksObtained >= schedule.passingMarks;

      const updated: ExamMark = {
        ...existing,
        marksObtained,
        attendanceStatus: item.attendanceStatus,
        remarks: item.remarks,
        percentage: Number(percentage.toFixed(2)),
        grade: gradeInfo.grade,
        gradePoint: gradeInfo.gradePoint,
        isPassed,
        status: existing.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
        updatedAt: new Date().toISOString(),
      };

      MockDataStore.updateExamMark(updated);
      updatedList.push(updated);
    }

    await AuditService.logAction(user, 'MARK_DRAFT_SAVED', 'ExamSchedule', scheduleId, {
      count: updatedList.length,
      subject: schedule.subjectName,
    });

    return updatedList;
  }

  /**
   * Submit marks to admin for verification
   */
  static async submitMarksForVerification(
    scheduleId: string,
    marksData: Array<{
      id: string;
      marksObtained?: number;
      attendanceStatus: 'PRESENT' | 'ABSENT' | 'NOT_APPEARED' | 'EXEMPTED';
      remarks?: string;
    }>,
    schoolId: string,
    user: AppUser
  ): Promise<ExamMark[]> {
    // First save draft calculations
    const saved = await this.saveDraftMarks(scheduleId, marksData, schoolId, user);

    const now = new Date().toISOString();
    for (const m of saved) {
      m.status = 'SUBMITTED';
      m.submittedAt = now;
      m.submittedBy = user.uid;
      MockDataStore.updateExamMark(m);
    }

    const schedule = MockDataStore.getExamSchedules().find((s) => s.id === scheduleId);
    if (schedule) {
      schedule.status = 'COMPLETED';
      MockDataStore.updateExamSchedule(schedule);
    }

    await AuditService.logAction(user, 'MARK_SUBMITTED', 'ExamSchedule', scheduleId, {
      count: saved.length,
      subject: schedule?.subjectName,
      teacher: user.displayName,
    });

    return saved;
  }

  /**
   * Admin verifies submitted marks
   */
  static async verifyMarks(
    scheduleId: string,
    schoolId: string,
    user: AppUser
  ): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can verify submitted marks.');
    }

    const marks = MockDataStore.getExamMarks().filter(
      (m) => m.examScheduleId === scheduleId && m.schoolId === schoolId
    );

    const now = new Date().toISOString();
    for (const m of marks) {
      if (m.status === 'SUBMITTED' || m.status === 'DRAFT') {
        m.status = 'VERIFIED';
        m.verifiedAt = now;
        m.verifiedBy = user.uid;
        MockDataStore.updateExamMark(m);
      }
    }

    await AuditService.logAction(user, 'MARK_VERIFIED', 'ExamSchedule', scheduleId, {
      verifiedCount: marks.length,
    });
  }

  /**
   * Admin returns marks to teacher for revision
   */
  static async returnMarksToTeacher(
    scheduleId: string,
    reviewRemarks: string,
    schoolId: string,
    user: AppUser
  ): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can return marks for correction.');
    }

    const marks = MockDataStore.getExamMarks().filter(
      (m) => m.examScheduleId === scheduleId && m.schoolId === schoolId
    );

    for (const m of marks) {
      if (m.status === 'SUBMITTED' || m.status === 'VERIFIED') {
        m.status = 'DRAFT';
        m.remarks = m.remarks ? `${m.remarks} | Admin note: ${reviewRemarks}` : `Admin note: ${reviewRemarks}`;
        MockDataStore.updateExamMark(m);
      }
    }

    const schedule = MockDataStore.getExamSchedules().find((s) => s.id === scheduleId);
    if (schedule) {
      schedule.status = 'SCHEDULED';
      MockDataStore.updateExamSchedule(schedule);
    }

    await AuditService.logAction(user, 'MARK_RETURNED', 'ExamSchedule', scheduleId, {
      reason: reviewRemarks,
    });
  }

  /**
   * Publish marks for a schedule or entire exam
   */
  static async publishMarks(
    scheduleId: string,
    schoolId: string,
    user: AppUser
  ): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can publish marks.');
    }

    const marks = MockDataStore.getExamMarks().filter(
      (m) => m.examScheduleId === scheduleId && m.schoolId === schoolId
    );

    const now = new Date().toISOString();
    for (const m of marks) {
      m.status = 'PUBLISHED';
      m.publishedAt = now;
      m.publishedBy = user.uid;
      MockDataStore.updateExamMark(m);
    }

    await AuditService.logAction(user, 'MARK_PUBLISHED', 'ExamSchedule', scheduleId, {
      count: marks.length,
    });
  }

  // --------------------------------------------------------------------------
  // CORRECTION REQUESTS
  // --------------------------------------------------------------------------
  static async requestMarkCorrection(
    data: {
      markId: string;
      newMarks?: number;
      newAttendanceStatus: 'PRESENT' | 'ABSENT' | 'NOT_APPEARED' | 'EXEMPTED';
      reason: string;
    },
    schoolId: string,
    user: AppUser
  ): Promise<MarkCorrectionRequest> {
    this.enforceTenant(user, schoolId);

    const mark = MockDataStore.getExamMarks().find((m) => m.id === data.markId && m.schoolId === schoolId);
    if (!mark) throw new Error('Mark record not found.');

    const schedule = MockDataStore.getExamSchedules().find((s) => s.id === mark.examScheduleId);
    if (schedule && typeof data.newMarks === 'number') {
      if (data.newMarks < 0 || data.newMarks > schedule.maximumMarks) {
        throw new Error(`Correction marks must be between 0 and ${schedule.maximumMarks}.`);
      }
    }

    const request: MarkCorrectionRequest = {
      id: `mreq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      markId: mark.id,
      examId: mark.examId,
      examScheduleId: mark.examScheduleId,
      studentId: mark.studentId,
      studentName: mark.studentNameSnapshot,
      subjectName: mark.subjectNameSnapshot,
      oldMarks: mark.marksObtained,
      oldAttendanceStatus: mark.attendanceStatus,
      newMarks: data.newMarks,
      newAttendanceStatus: data.newAttendanceStatus,
      reason: data.reason,
      status: 'PENDING',
      requestedBy: user.uid,
      requestedByName: user.displayName || 'Teacher',
      requestedAt: new Date().toISOString(),
    };

    MockDataStore.addMarkCorrectionRequest(request);

    // Update mark status to CORRECTION_REQUESTED
    mark.status = 'CORRECTION_REQUESTED';
    mark.updatedAt = new Date().toISOString();
    MockDataStore.updateExamMark(mark);

    await AuditService.logAction(user, 'MARK_CORRECTION_REQUESTED', 'ExamMark', mark.id, {
      student: mark.studentNameSnapshot,
      subject: mark.subjectNameSnapshot,
      oldMarks: mark.marksObtained,
      newMarks: data.newMarks,
      reason: data.reason,
    });

    return request;
  }

  static async getCorrectionRequests(
    schoolId: string,
    user: AppUser
  ): Promise<MarkCorrectionRequest[]> {
    this.enforceTenant(user, schoolId);
    let requests = MockDataStore.getMarkCorrectionRequests().filter((r) => r.schoolId === schoolId);
    if (user.role === 'TEACHER') {
      requests = requests.filter((r) => r.requestedBy === user.uid);
    }
    return requests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  static async reviewMarkCorrection(
    requestId: string,
    isApproved: boolean,
    adminRemarks: string,
    schoolId: string,
    user: AppUser
  ): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can review correction requests.');
    }

    const req = MockDataStore.getMarkCorrectionRequests().find((r) => r.id === requestId && r.schoolId === schoolId);
    if (!req) throw new Error('Correction request not found.');

    const mark = MockDataStore.getExamMarks().find((m) => m.id === req.markId);
    if (!mark) throw new Error('Associated mark record not found.');

    const exam = MockDataStore.getExams().find((e) => e.id === mark.examId);
    const gradingScheme = exam?.gradingSchemeId
      ? MockDataStore.getGradingSchemes().find((g) => g.id === exam.gradingSchemeId)
      : null;

    req.status = isApproved ? 'APPROVED' : 'REJECTED';
    req.reviewedBy = user.uid;
    req.reviewedByName = user.displayName || 'Administrator';
    req.reviewedAt = new Date().toISOString();
    req.adminRemarks = adminRemarks;

    MockDataStore.updateMarkCorrectionRequest(req);

    if (isApproved) {
      const newMarks = req.newMarks;
      const newAtt = req.newAttendanceStatus;
      const maxMarks = mark.maximumMarks || 100;
      const passMarks = mark.passingMarks || 40;

      const percentage =
        typeof newMarks === 'number' && maxMarks > 0 ? (newMarks / maxMarks) * 100 : 0;
      const gradeInfo = ResultCalculationService.getGradeForPercentage(percentage, gradingScheme);

      mark.marksObtained = newMarks;
      mark.attendanceStatus = newAtt;
      mark.grade = gradeInfo.grade;
      mark.gradePoint = gradeInfo.gradePoint;
      mark.isPassed = newAtt === 'EXEMPTED' ? true : typeof newMarks === 'number' && newMarks >= passMarks;
      mark.status = 'PUBLISHED';
      mark.updatedAt = new Date().toISOString();

      MockDataStore.updateExamMark(mark);
    } else {
      mark.status = 'PUBLISHED';
      mark.updatedAt = new Date().toISOString();
      MockDataStore.updateExamMark(mark);
    }

    await AuditService.logAction(
      user,
      isApproved ? 'MARK_CORRECTION_APPROVED' : 'MARK_CORRECTION_REJECTED',
      'MarkCorrectionRequest',
      requestId,
      {
        student: req.studentName,
        subject: req.subjectName,
        oldMarks: req.oldMarks,
        newMarks: req.newMarks,
        adminRemarks,
      }
    );
  }

  // --------------------------------------------------------------------------
  // TEACHER SCHEDULES & STATS
  // --------------------------------------------------------------------------
  static async getTeacherSchedules(
    teacherUserId: string,
    schoolId: string,
    user: AppUser
  ): Promise<ExamSchedule[]> {
    this.enforceTenant(user, schoolId);

    const assignments = MockDataStore.getTeacherAssignments().filter(
      (a) => a.teacherId === teacherUserId && a.schoolId === schoolId && a.status !== 'ARCHIVED'
    );

    const allSchedules = MockDataStore.getExamSchedules().filter((s) => s.schoolId === schoolId);

    const teacherSchedules = allSchedules.filter((s) => {
      if (s.teacherId === teacherUserId) return true;
      return assignments.some(
        (a) => a.classId === s.classId && a.sectionId === s.sectionId && a.subjectId === s.subjectId
      );
    });

    return teacherSchedules.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  static async getTeacherExamStats(
    teacherUserId: string,
    schoolId: string,
    user: AppUser
  ): Promise<TeacherExamStats> {
    const schedules = await this.getTeacherSchedules(teacherUserId, schoolId, user);
    const scheduleIds = schedules.map((s) => s.id);

    const marks = MockDataStore.getExamMarks().filter(
      (m) => m.schoolId === schoolId && scheduleIds.includes(m.examScheduleId)
    );

    return {
      assignedSchedules: schedules.length,
      pendingEntries: marks.filter((m) => m.status === 'DRAFT' && typeof m.marksObtained !== 'number').length,
      submittedEntries: marks.filter((m) => m.status === 'SUBMITTED').length,
      verifiedEntries: marks.filter((m) => m.status === 'VERIFIED').length,
      publishedEntries: marks.filter((m) => m.status === 'PUBLISHED').length,
    };
  }
}
