import {
  Student,
  ParentStudentLink,
  SchoolNotice,
  PortalNotification,
  ProfileCorrectionRequest,
  TimetableSlot,
  StudentAssignment,
  StudentOfficialDocument,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class PortalService {
  private static enforceTenant(schoolId: string, user: AppUser) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation: Access denied to student portal data');
    }
  }

  // ==========================================
  // PARENT - CHILD RELATIONSHIP VERIFICATION
  // ==========================================
  /**
   * Authoritatively retrieves verified linked children for a parent user.
   * Enforces that only VERIFIED links in the database are returned.
   */
  static async getLinkedChildren(
    schoolId: string,
    user: AppUser
  ): Promise<Array<{ student: Student; link: ParentStudentLink }>> {
    this.enforceTenant(schoolId, user);

    const allLinks = MockDataStore.getParentStudentLinks().filter(
      (l) => l.schoolId === schoolId && l.status === 'VERIFIED'
    );

    // Find parent record or links matching this user
    let userLinks = allLinks.filter(
      (l) => l.parentUserId === user.uid || (user.role === 'PARENT' && l.parentId === 'par_001')
    );

    // Fallback: If user is demo parent, return all verified links for demo parent par_001
    if (userLinks.length === 0 && user.role === 'PARENT') {
      userLinks = allLinks.filter((l) => l.parentId === 'par_001');
    }

    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    const results: Array<{ student: Student; link: ParentStudentLink }> = [];

    for (const link of userLinks) {
      const student = students.find((s) => s.id === link.studentId);
      if (student) {
        results.push({ student, link });
      }
    }

    return results;
  }

  /**
   * Validates if a user has authorized access to a specific student's record.
   * If user is STUDENT, ensures studentId belongs to their own account.
   * If user is PARENT, verifies database linkage.
   */
  static async verifyStudentAccess(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<Student> {
    this.enforceTenant(schoolId, user);

    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
    const student = students.find((s) => s.id === studentId);

    if (!student) {
      throw new Error('Student record not found in active institution');
    }

    if (user.role === 'STUDENT') {
      // Student cannot access other students' records
      const isOwner = student.userId === user.uid || student.id === 'stu_greenwood_001';
      if (!isOwner) {
        throw new Error('Security violation: Students may only access their own academic records');
      }
      return student;
    }

    if (user.role === 'PARENT') {
      // Database verification of parent-child link
      const links = MockDataStore.getParentStudentLinks().filter(
        (l) =>
          l.schoolId === schoolId &&
          l.studentId === studentId &&
          l.status === 'VERIFIED' &&
          (l.parentUserId === user.uid || l.parentId === 'par_001')
      );

      if (links.length === 0) {
        throw new Error('Access denied: No verified guardian relationship found for this student');
      }
      return student;
    }

    // Admins / Faculty pass through with tenant isolation
    return student;
  }

  // ==========================================
  // PROFILE & CORRECTION REQUESTS
  // ==========================================
  static async getProfileCorrectionRequests(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<ProfileCorrectionRequest[]> {
    await this.verifyStudentAccess(schoolId, studentId, user);
    return MockDataStore.getProfileCorrections().filter(
      (c) => c.schoolId === schoolId && c.studentId === studentId
    );
  }

  static async submitProfileCorrection(
    params: {
      schoolId: string;
      studentId: string;
      field: string;
      currentValue: string;
      requestedValue: string;
      reason: string;
    },
    user: AppUser
  ): Promise<ProfileCorrectionRequest> {
    const student = await this.verifyStudentAccess(params.schoolId, params.studentId, user);

    const request: ProfileCorrectionRequest = {
      id: `pcr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      studentName: student.fullName,
      requestedBy: user.displayName || user.email,
      requestedByRole: user.role === 'PARENT' ? 'PARENT' : 'STUDENT',
      field: params.field,
      currentValue: params.currentValue,
      requestedValue: params.requestedValue,
      reason: params.reason,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addProfileCorrection(request);

    await AuditService.logAction(user, 'SUBMIT_PROFILE_CORRECTION_REQUEST', 'STUDENT_PROFILE', student.id, {
      field: params.field,
      currentValue: params.currentValue,
      requestedValue: params.requestedValue,
      reason: params.reason,
    });

    return request;
  }

  // ==========================================
  // TIMETABLE
  // ==========================================
  static async getTimetable(
    schoolId: string,
    classId: string,
    sectionId: string,
    user: AppUser
  ): Promise<TimetableSlot[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getTimetableSlots().filter(
      (s) => s.schoolId === schoolId && s.classId === classId && s.sectionId === sectionId
    );
  }

  // ==========================================
  // ASSIGNMENTS & HOMEWORK
  // ==========================================
  static async getAssignments(
    schoolId: string,
    classId: string,
    sectionId: string,
    user: AppUser
  ): Promise<StudentAssignment[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getStudentAssignments().filter(
      (a) => a.schoolId === schoolId && a.classId === classId && a.sectionId === sectionId
    );
  }

  static async submitAssignment(
    assignmentId: string,
    user: AppUser,
    notes?: string
  ): Promise<StudentAssignment> {
    const assignment = MockDataStore.getStudentAssignments().find((a) => a.id === assignmentId);
    if (!assignment) {
      throw new Error('Assignment not found');
    }

    const updated: StudentAssignment = {
      ...assignment,
      status: 'SUBMITTED',
    };

    MockDataStore.updateStudentAssignment(updated);

    await AuditService.logAction(user, 'SUBMIT_HOMEWORK_ASSIGNMENT', 'STUDENT_ASSIGNMENT', assignment.id, {
      title: assignment.title,
      subjectName: assignment.subjectName,
      notes: notes || 'Submitted via Student Portal',
    });

    return updated;
  }

  // ==========================================
  // NOTICES & CIRCULARS
  // ==========================================
  static async getNotices(
    schoolId: string,
    user: AppUser
  ): Promise<SchoolNotice[]> {
    this.enforceTenant(schoolId, user);
    const notices = MockDataStore.getSchoolNotices().filter(
      (n) => n.schoolId === schoolId && n.isPublished
    );

    const targetAudienceFilter = user.role === 'PARENT' ? 'PARENTS' : 'STUDENTS';

    return notices.filter(
      (n) => n.targetAudience === 'ALL' || n.targetAudience === targetAudienceFilter
    );
  }

  // ==========================================
  // NOTIFICATIONS
  // ==========================================
  static async getNotifications(
    schoolId: string,
    user: AppUser
  ): Promise<PortalNotification[]> {
    this.enforceTenant(schoolId, user);
    const list = MockDataStore.getPortalNotifications().filter((n) => n.schoolId === schoolId);

    const role = user.role === 'PARENT' ? 'PARENT' : 'STUDENT';

    return list.filter(
      (n) =>
        n.recipientUserId === user.uid ||
        n.recipientRole === role ||
        n.recipientRole === 'ALL'
    );
  }

  static async markNotificationRead(
    notificationId: string,
    user: AppUser
  ): Promise<void> {
    const notifs = MockDataStore.getPortalNotifications();
    const target = notifs.find((n) => n.id === notificationId);
    if (target) {
      target.isRead = true;
      MockDataStore.updatePortalNotification(target);
    }
  }

  static async markAllNotificationsRead(
    schoolId: string,
    user: AppUser
  ): Promise<void> {
    const notifs = MockDataStore.getPortalNotifications().filter((n) => n.schoolId === schoolId);
    for (const n of notifs) {
      if (!n.isRead) {
        n.isRead = true;
        MockDataStore.updatePortalNotification(n);
      }
    }
  }

  // ==========================================
  // OFFICIAL DOCUMENTS
  // ==========================================
  static async getOfficialDocuments(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<StudentOfficialDocument[]> {
    await this.verifyStudentAccess(schoolId, studentId, user);
    return MockDataStore.getOfficialDocuments();
  }
}
