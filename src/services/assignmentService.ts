import {
  Assignment,
  StudentAssignmentSubmission,
  AssignmentAttachment,
  AssignmentStatus,
  AssignmentType,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { NotificationService } from './notificationService';

export class AssignmentService {
  /**
   * Enforce tenant isolation for assignment operations
   */
  private static enforceTenant(schoolId: string, user: AppUser): void {
    if (user.role === 'SUPER_ADMIN') return;
    if (user.schoolId !== schoolId) {
      throw new Error(`Tenant Isolation Violation: Access denied to school ${schoolId}`);
    }
  }

  // =========================================================================
  // ASSIGNMENT MANAGEMENT (TEACHER & ADMIN)
  // =========================================================================

  static async getAssignments(
    schoolId: string,
    filters: {
      academicYearId?: string;
      classId?: string;
      sectionId?: string;
      teacherId?: string;
      subjectId?: string;
      status?: AssignmentStatus;
    },
    user: AppUser
  ): Promise<Assignment[]> {
    this.enforceTenant(schoolId, user);

    let list = MockDataStore.getAssignments().filter((a) => a.schoolId === schoolId);

    if (filters.academicYearId) list = list.filter((a) => a.academicYearId === filters.academicYearId);
    if (filters.classId) list = list.filter((a) => a.classId === filters.classId);
    if (filters.sectionId) list = list.filter((a) => a.sectionId === filters.sectionId);
    if (filters.teacherId) list = list.filter((a) => a.teacherId === filters.teacherId);
    if (filters.subjectId) list = list.filter((a) => a.subjectId === filters.subjectId);
    if (filters.status) list = list.filter((a) => a.status === filters.status);

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async getAssignmentById(schoolId: string, assignmentId: string, user: AppUser): Promise<Assignment> {
    this.enforceTenant(schoolId, user);
    const assignment = MockDataStore.getAssignments().find((a) => a.id === assignmentId && a.schoolId === schoolId);
    if (!assignment) throw new Error('Assignment not found');
    return assignment;
  }

  static async createAssignment(
    actor: AppUser,
    schoolId: string,
    data: {
      academicYearId: string;
      teacherId: string;
      classId: string;
      sectionId: string;
      subjectId: string;
      title: string;
      description: string;
      instructions?: string;
      assignmentType: AssignmentType;
      attachmentReferences?: AssignmentAttachment[];
      dueDate: string;
      maxMarks: number;
      status: AssignmentStatus;
      allowLateSubmission?: boolean;
    }
  ): Promise<Assignment> {
    this.enforceTenant(schoolId, actor);

    // Validate Teacher Assignment
    if (actor.role === 'TEACHER') {
      const teacherAssignments = MockDataStore.getTeacherAssignments();
      const isAssigned = teacherAssignments.some(
        (ta) =>
          ta.schoolId === schoolId &&
          ta.teacherId === data.teacherId &&
          ta.classId === data.classId &&
          ta.sectionId === data.sectionId &&
          ta.subjectId === data.subjectId
      );

      if (!isAssigned) {
        throw new Error('You can only create assignments for classes and subjects officially assigned to you.');
      }
    }

    const schoolClass = MockDataStore.getClasses().find((c) => c.id === data.classId);
    const section = MockDataStore.getSections().find((s) => s.id === data.sectionId);
    const subject = MockDataStore.getSubjects().find((s) => s.id === data.subjectId);
    const teacher = MockDataStore.getTeachers().find((t) => t.id === data.teacherId);

    const assignment: Assignment = {
      id: `asgn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      academicYearId: data.academicYearId,
      teacherId: data.teacherId,
      classId: data.classId,
      sectionId: data.sectionId,
      subjectId: data.subjectId,
      title: data.title,
      description: data.description,
      instructions: data.instructions,
      assignmentType: data.assignmentType,
      attachmentReferences: data.attachmentReferences || [],
      assignedAt: new Date().toISOString(),
      dueDate: data.dueDate,
      maxMarks: data.maxMarks,
      status: data.status,
      allowLateSubmission: data.allowLateSubmission ?? true,
      teacherNameSnapshot: teacher?.fullName || 'Teacher',
      subjectNameSnapshot: subject?.name || 'Subject',
      classNameSnapshot: schoolClass?.name || 'Class',
      sectionNameSnapshot: section?.name || 'Section',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: actor.uid,
      updatedBy: actor.uid,
    };

    MockDataStore.addAssignment(assignment);

    // If published, notify enrolled students and linked verified parents
    if (assignment.status === 'PUBLISHED') {
      await NotificationService.broadcastToClass(actor, schoolId, data.classId, data.sectionId, {
        type: 'ASSIGNMENT_PUBLISHED',
        title: `New ${data.assignmentType.toLowerCase()}: ${data.title}`,
        body: `${assignment.subjectNameSnapshot} homework posted by ${assignment.teacherNameSnapshot}. Due: ${new Date(data.dueDate).toLocaleDateString()}.`,
        entityType: 'ASSIGNMENT',
        entityId: assignment.id,
        link: '/student/assignments',
        priority: 'MEDIUM',
      });
    }

    await AuditService.logAction(actor, 'ASSIGNMENT_CREATED', 'ASSIGNMENT', assignment.id, {
      title: assignment.title,
      subject: assignment.subjectNameSnapshot,
      class: assignment.classNameSnapshot,
      section: assignment.sectionNameSnapshot,
      status: assignment.status,
    });

    return assignment;
  }

  static async updateAssignment(
    actor: AppUser,
    schoolId: string,
    assignmentId: string,
    data: Partial<Assignment>
  ): Promise<Assignment> {
    this.enforceTenant(schoolId, actor);

    const assignment = MockDataStore.getAssignments().find((a) => a.id === assignmentId && a.schoolId === schoolId);
    if (!assignment) throw new Error('Assignment not found');

    const previouslyDraft = assignment.status === 'DRAFT';

    const updated: Assignment = {
      ...assignment,
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.uid,
    };

    MockDataStore.updateAssignment(updated);

    // If transitioned from DRAFT to PUBLISHED, send broadcast notifications
    if (previouslyDraft && updated.status === 'PUBLISHED') {
      await NotificationService.broadcastToClass(actor, schoolId, updated.classId, updated.sectionId, {
        type: 'ASSIGNMENT_PUBLISHED',
        title: `New Assignment: ${updated.title}`,
        body: `${updated.subjectNameSnapshot} assignment published. Due: ${new Date(updated.dueDate).toLocaleDateString()}.`,
        entityType: 'ASSIGNMENT',
        entityId: updated.id,
        link: '/student/assignments',
        priority: 'MEDIUM',
      });
    }

    await AuditService.logAction(actor, 'ASSIGNMENT_UPDATED', 'ASSIGNMENT', assignmentId, data);
    return updated;
  }

  static async deleteAssignment(actor: AppUser, schoolId: string, assignmentId: string): Promise<void> {
    this.enforceTenant(schoolId, actor);
    MockDataStore.deleteAssignment(assignmentId);
    await AuditService.logAction(actor, 'ASSIGNMENT_DELETED', 'ASSIGNMENT', assignmentId);
  }

  // =========================================================================
  // SUBMISSIONS & GRADING WORKFLOW
  // =========================================================================

  static async getSubmissionsForAssignment(
    schoolId: string,
    assignmentId: string,
    user: AppUser
  ): Promise<StudentAssignmentSubmission[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getAssignmentSubmissions().filter(
      (s) => s.schoolId === schoolId && s.assignmentId === assignmentId
    );
  }

  static async getStudentSubmissions(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<StudentAssignmentSubmission[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getAssignmentSubmissions().filter(
      (s) => s.schoolId === schoolId && s.studentId === studentId
    );
  }

  static async submitAssignment(
    actor: AppUser,
    schoolId: string,
    assignmentId: string,
    studentId: string,
    data: {
      responseText?: string;
      submissionFiles: AssignmentAttachment[];
    }
  ): Promise<StudentAssignmentSubmission> {
    this.enforceTenant(schoolId, actor);

    const assignment = MockDataStore.getAssignments().find((a) => a.id === assignmentId && a.schoolId === schoolId);
    if (!assignment) throw new Error('Assignment not found');

    if (assignment.status !== 'PUBLISHED') {
      throw new Error('Submissions are not accepted for assignments that are not currently published.');
    }

    const student = MockDataStore.getStudents().find((s) => s.id === studentId && s.schoolId === schoolId);
    if (!student) throw new Error('Student not found');

    const now = new Date();
    const isLate = now.getTime() > new Date(assignment.dueDate).getTime();

    if (isLate && !assignment.allowLateSubmission) {
      throw new Error('The deadline for this assignment has passed and late submissions are closed.');
    }

    const existingList = MockDataStore.getAssignmentSubmissions();
    const existingIdx = existingList.findIndex(
      (s) => s.schoolId === schoolId && s.assignmentId === assignmentId && s.studentId === studentId
    );

    const submission: StudentAssignmentSubmission = {
      id: existingIdx >= 0 ? existingList[existingIdx].id : `subm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      assignmentId,
      studentId,
      studentNameSnapshot: student.fullName || `${student.firstName} ${student.lastName}`.trim(),
      rollNumberSnapshot: student.rollNumber || 'N/A',
      submissionFiles: data.submissionFiles,
      responseText: data.responseText,
      submittedAt: now.toISOString(),
      isLate,
      status: isLate ? 'LATE' : 'SUBMITTED',
      resubmissionRequested: false,
    };

    if (existingIdx >= 0) {
      MockDataStore.updateAssignmentSubmission(submission);
    } else {
      MockDataStore.addAssignmentSubmission(submission);
    }

    await AuditService.logAction(actor, 'ASSIGNMENT_SUBMITTED', 'ASSIGNMENT_SUBMISSION', submission.id, {
      assignmentTitle: assignment.title,
      studentName: student.fullName,
      isLate,
      filesCount: data.submissionFiles.length,
    });

    return submission;
  }

  static async gradeSubmission(
    actor: AppUser,
    schoolId: string,
    submissionId: string,
    gradeData: {
      marksObtained: number;
      grade?: string;
      feedback: string;
    }
  ): Promise<StudentAssignmentSubmission> {
    this.enforceTenant(schoolId, actor);

    const submissions = MockDataStore.getAssignmentSubmissions();
    const submission = submissions.find((s) => s.id === submissionId && s.schoolId === schoolId);
    if (!submission) throw new Error('Submission not found');

    const assignment = MockDataStore.getAssignments().find((a) => a.id === submission.assignmentId);
    if (!assignment) throw new Error('Assignment not found');

    if (gradeData.marksObtained < 0 || gradeData.marksObtained > assignment.maxMarks) {
      throw new Error(`Marks obtained must be between 0 and ${assignment.maxMarks}`);
    }

    const teacher = MockDataStore.getTeachers().find((t) => t.userId === actor.uid);

    const updated: StudentAssignmentSubmission = {
      ...submission,
      marksObtained: gradeData.marksObtained,
      grade: gradeData.grade || (gradeData.marksObtained / assignment.maxMarks >= 0.9 ? 'A' : gradeData.marksObtained / assignment.maxMarks >= 0.8 ? 'B' : 'C'),
      feedback: gradeData.feedback,
      status: 'GRADED',
      gradedBy: teacher?.fullName || actor.displayName || 'Instructor',
      gradedAt: new Date().toISOString(),
    };

    MockDataStore.updateAssignmentSubmission(updated);

    // Notify Student
    const student = MockDataStore.getStudents().find((s) => s.id === submission.studentId);
    if (student?.userId) {
      await NotificationService.sendNotification(actor, {
        schoolId,
        recipientUserId: student.userId,
        recipientRole: 'STUDENT',
        type: 'ASSIGNMENT_GRADED',
        title: `Assignment Graded: ${assignment.title}`,
        body: `You received ${updated.marksObtained}/${assignment.maxMarks} (${updated.grade}). Feedback: "${gradeData.feedback}"`,
        entityType: 'ASSIGNMENT',
        entityId: assignment.id,
        priority: 'MEDIUM',
        link: '/student/assignments',
      });
    }

    // Notify Linked Verified Parents
    const links = MockDataStore.getParentStudentLinks().filter(
      (l) => l.schoolId === schoolId && l.studentId === submission.studentId && l.status === 'VERIFIED'
    );
    for (const link of links) {
      if (!link.parentUserId) continue;
      await NotificationService.sendNotification(actor, {
        schoolId,
        recipientUserId: link.parentUserId,
        recipientRole: 'PARENT',
        type: 'ASSIGNMENT_GRADED',
        title: `Grade Update: ${student?.fullName || 'Student'}`,
        body: `${student?.fullName || 'Student'} scored ${updated.marksObtained}/${assignment.maxMarks} on ${assignment.title} (${assignment.subjectNameSnapshot}).`,
        entityType: 'ASSIGNMENT',
        entityId: assignment.id,
        priority: 'MEDIUM',
        link: '/parent/assignments',
      });
    }

    await AuditService.logAction(actor, 'ASSIGNMENT_GRADED', 'ASSIGNMENT_SUBMISSION', submission.id, {
      marks: updated.marksObtained,
      maxMarks: assignment.maxMarks,
      grade: updated.grade,
      studentId: submission.studentId,
    });

    return updated;
  }

  static async requestResubmission(
    actor: AppUser,
    schoolId: string,
    submissionId: string,
    feedback: string
  ): Promise<StudentAssignmentSubmission> {
    this.enforceTenant(schoolId, actor);

    const submission = MockDataStore.getAssignmentSubmissions().find((s) => s.id === submissionId && s.schoolId === schoolId);
    if (!submission) throw new Error('Submission not found');

    const updated: StudentAssignmentSubmission = {
      ...submission,
      status: 'RETURNED',
      resubmissionRequested: true,
      feedback,
      gradedAt: new Date().toISOString(),
    };

    MockDataStore.updateAssignmentSubmission(updated);

    const student = MockDataStore.getStudents().find((s) => s.id === submission.studentId);
    if (student?.userId) {
      await NotificationService.sendNotification(actor, {
        schoolId,
        recipientUserId: student.userId,
        recipientRole: 'STUDENT',
        type: 'ASSIGNMENT_PUBLISHED',
        title: 'Assignment Returned for Revision',
        body: `Your teacher requested a revision. Note: "${feedback}"`,
        entityType: 'ASSIGNMENT',
        entityId: submission.assignmentId,
        priority: 'HIGH',
        link: '/student/assignments',
      });
    }

    await AuditService.logAction(actor, 'ASSIGNMENT_RESUBMISSION_REQUESTED', 'ASSIGNMENT_SUBMISSION', submissionId, {
      feedback,
    });

    return updated;
  }
}
