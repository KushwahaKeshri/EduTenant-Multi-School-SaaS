import {
  AppUser,
  Exam,
  ExamSchedule,
  GradingScheme,
  ExamOverviewStats,
  ExamStatus,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { DEFAULT_GRADING_SCHEME } from './resultCalculationService';

export class ExamService {
  private static enforceTenant(user: AppUser, targetSchoolId: string) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== targetSchoolId) {
      throw new Error(`Tenant Isolation Violation: User school ${user.schoolId} does not match target school ${targetSchoolId}`);
    }
  }

  // --------------------------------------------------------------------------
  // GRADING SCHEMES
  // --------------------------------------------------------------------------
  static async getGradingSchemes(schoolId: string, user: AppUser): Promise<GradingScheme[]> {
    this.enforceTenant(user, schoolId);
    let schemes = MockDataStore.getGradingSchemes().filter((s) => s.schoolId === schoolId || s.schoolId === 'global');
    if (schemes.length === 0) {
      // Seed default scheme for school if none exists
      const initialScheme: GradingScheme = {
        ...DEFAULT_GRADING_SCHEME,
        id: `scheme_${schoolId}_default`,
        schoolId,
      };
      MockDataStore.addGradingScheme(initialScheme);
      schemes = [initialScheme];
    }
    return schemes;
  }

  static async createGradingScheme(
    scheme: Omit<GradingScheme, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<GradingScheme> {
    this.enforceTenant(user, scheme.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can create grading schemes.');
    }

    const newScheme: GradingScheme = {
      ...scheme,
      id: `scheme_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addGradingScheme(newScheme);
    await AuditService.logAction(user, 'GRADING_SCHEME_CREATED', 'GradingScheme', newScheme.id, {
      name: newScheme.name,
      rulesCount: newScheme.rules.length,
    });

    return newScheme;
  }

  static async updateGradingScheme(
    scheme: GradingScheme,
    user: AppUser
  ): Promise<GradingScheme> {
    this.enforceTenant(user, scheme.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can update grading schemes.');
    }

    const updated = {
      ...scheme,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateGradingScheme(updated);
    await AuditService.logAction(user, 'GRADING_SCHEME_UPDATED', 'GradingScheme', scheme.id, {
      name: scheme.name,
    });

    return updated;
  }

  static async deleteGradingScheme(id: string, schoolId: string, user: AppUser): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can delete grading schemes.');
    }

    MockDataStore.deleteGradingScheme(id);
    await AuditService.logAction(user, 'GRADING_SCHEME_DELETED', 'GradingScheme', id);
  }

  // --------------------------------------------------------------------------
  // EXAMS LIFECYCLE
  // --------------------------------------------------------------------------
  static async getExams(
    schoolId: string,
    user: AppUser,
    academicYearId?: string
  ): Promise<Exam[]> {
    this.enforceTenant(user, schoolId);
    let exams = MockDataStore.getExams().filter((e) => e.schoolId === schoolId);
    if (academicYearId) {
      exams = exams.filter((e) => e.academicYearId === academicYearId);
    }
    return exams.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }

  static async getExamById(id: string, schoolId: string, user: AppUser): Promise<Exam | null> {
    this.enforceTenant(user, schoolId);
    const exam = MockDataStore.getExams().find((e) => e.id === id && e.schoolId === schoolId);
    return exam || null;
  }

  static async createExam(
    examData: Omit<Exam, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
    user: AppUser
  ): Promise<Exam> {
    this.enforceTenant(user, examData.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can create examinations.');
    }

    const newExam: Exam = {
      ...examData,
      id: `exam_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user.uid,
    };

    MockDataStore.addExam(newExam);
    await AuditService.logAction(user, 'EXAM_CREATED', 'Exam', newExam.id, {
      name: newExam.name,
      code: newExam.code,
      type: newExam.examType,
    });

    return newExam;
  }

  static async updateExam(
    exam: Exam,
    user: AppUser
  ): Promise<Exam> {
    this.enforceTenant(user, exam.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can update examinations.');
    }

    const updated: Exam = {
      ...exam,
      updatedAt: new Date().toISOString(),
      updatedBy: user.uid,
    };

    MockDataStore.updateExam(updated);
    await AuditService.logAction(user, 'EXAM_UPDATED', 'Exam', exam.id, {
      name: exam.name,
      status: exam.status,
    });

    return updated;
  }

  static async updateExamStatus(
    examId: string,
    schoolId: string,
    status: ExamStatus,
    user: AppUser
  ): Promise<Exam> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can update exam status.');
    }

    const exam = await this.getExamById(examId, schoolId, user);
    if (!exam) throw new Error('Exam not found.');

    exam.status = status;
    exam.updatedAt = new Date().toISOString();
    exam.updatedBy = user.uid;

    MockDataStore.updateExam(exam);
    await AuditService.logAction(user, 'EXAM_STATUS_UPDATED', 'Exam', examId, {
      newStatus: status,
    });

    return exam;
  }

  static async deleteOrArchiveExam(examId: string, schoolId: string, user: AppUser): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can archive or delete exams.');
    }

    MockDataStore.deleteExam(examId);
    await AuditService.logAction(user, 'EXAM_ARCHIVED', 'Exam', examId, {
      reason: 'Archived via exam management lifecycle.',
    });
  }

  // --------------------------------------------------------------------------
  // EXAM SCHEDULES
  // --------------------------------------------------------------------------
  static async getExamSchedules(
    examId: string,
    schoolId: string,
    user: AppUser
  ): Promise<ExamSchedule[]> {
    this.enforceTenant(user, schoolId);
    return MockDataStore.getExamSchedules()
      .filter((s) => s.examId === examId && s.schoolId === schoolId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  static async getAllSchedulesForSchool(
    schoolId: string,
    user: AppUser,
    academicYearId?: string
  ): Promise<ExamSchedule[]> {
    this.enforceTenant(user, schoolId);
    let schedules = MockDataStore.getExamSchedules().filter((s) => s.schoolId === schoolId);
    if (academicYearId) {
      schedules = schedules.filter((s) => s.academicYearId === academicYearId);
    }
    return schedules;
  }

  static async createExamSchedule(
    schedule: Omit<ExamSchedule, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
    user: AppUser
  ): Promise<ExamSchedule> {
    this.enforceTenant(user, schedule.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can configure exam schedules.');
    }

    const newSchedule: ExamSchedule = {
      ...schedule,
      id: `sch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'SCHEDULED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addExamSchedule(newSchedule);
    await AuditService.logAction(user, 'EXAM_SCHEDULE_CREATED', 'ExamSchedule', newSchedule.id, {
      examId: newSchedule.examId,
      subjectName: newSchedule.subjectName,
      className: newSchedule.className,
      date: newSchedule.date,
    });

    return newSchedule;
  }

  static async updateExamSchedule(
    schedule: ExamSchedule,
    user: AppUser
  ): Promise<ExamSchedule> {
    this.enforceTenant(user, schedule.schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can update exam schedules.');
    }

    const updated: ExamSchedule = {
      ...schedule,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateExamSchedule(updated);
    await AuditService.logAction(user, 'EXAM_SCHEDULE_UPDATED', 'ExamSchedule', schedule.id, {
      subjectName: schedule.subjectName,
      date: schedule.date,
    });

    return updated;
  }

  static async deleteExamSchedule(id: string, schoolId: string, user: AppUser): Promise<void> {
    this.enforceTenant(user, schoolId);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Unauthorized: Only school administrators can delete exam schedules.');
    }

    MockDataStore.deleteExamSchedule(id);
    await AuditService.logAction(user, 'EXAM_SCHEDULE_DELETED', 'ExamSchedule', id);
  }

  // --------------------------------------------------------------------------
  // STATS & OVERVIEW
  // --------------------------------------------------------------------------
  static async getExamOverviewStats(schoolId: string, user: AppUser): Promise<ExamOverviewStats> {
    this.enforceTenant(user, schoolId);

    const exams = MockDataStore.getExams().filter((e) => e.schoolId === schoolId);
    const marks = MockDataStore.getExamMarks().filter((m) => m.schoolId === schoolId);
    const corrections = MockDataStore.getMarkCorrectionRequests().filter((c) => c.schoolId === schoolId);
    const reportCards = MockDataStore.getReportCards().filter((r) => r.schoolId === schoolId);

    const activeExams = exams.filter((e) => e.status === 'ONGOING' || e.status === 'SCHEDULED').length;
    const completedExams = exams.filter((e) => e.status === 'COMPLETED' || e.status === 'PUBLISHED').length;
    const pendingTeacherSubmissions = marks.filter((m) => m.status === 'DRAFT').length;
    const readyForVerification = marks.filter((m) => m.status === 'SUBMITTED').length;
    const publishedResults = reportCards.filter((r) => r.status === 'PUBLISHED').length;
    const pendingCorrectionRequests = corrections.filter((c) => c.status === 'PENDING').length;

    return {
      totalExams: exams.length,
      activeExams,
      completedExams,
      pendingTeacherSubmissions,
      readyForVerification,
      publishedResults,
      pendingCorrectionRequests,
    };
  }
}
