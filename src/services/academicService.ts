import {
  AcademicYear,
  SchoolClass,
  SchoolSection,
  Subject,
  ClassSubject,
  Teacher,
  TeacherAssignment,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class AcademicService {
  private static enforceTenant(schoolId: string, user: AppUser) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation: Access denied to academic records');
    }
  }

  // ==========================================
  // ACADEMIC YEARS
  // ==========================================
  static async getAcademicYears(schoolId: string, user: AppUser): Promise<AcademicYear[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getAcademicYears().filter((y) => y.schoolId === schoolId);
  }

  static async createAcademicYear(
    schoolId: string,
    data: Omit<AcademicYear, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<AcademicYear> {
    this.enforceTenant(schoolId, user);

    // If marked active or isCurrent, deactivate all other years
    if (data.status === 'ACTIVE' || data.isCurrent) {
      const existing = MockDataStore.getAcademicYears().filter((y) => y.schoolId === schoolId);
      existing.forEach((y) => {
        if (y.status === 'ACTIVE' || y.isCurrent) {
          MockDataStore.updateAcademicYear({
            ...y,
            status: y.status === 'ACTIVE' ? 'COMPLETED' : y.status,
            isCurrent: false,
            updatedAt: new Date().toISOString(),
          });
        }
      });
    }

    const newYear: AcademicYear = {
      ...data,
      id: `ay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user.uid,
    };

    MockDataStore.addAcademicYear(newYear);
    await AuditService.logAction(user, 'CREATE_ACADEMIC_YEAR', 'ACADEMIC_YEAR', newYear.id, {
      name: newYear.name,
      status: newYear.status,
    });
    return newYear;
  }

  static async archiveAcademicYear(schoolId: string, yearId: string, user: AppUser): Promise<AcademicYear> {
    this.enforceTenant(schoolId, user);
    const existing = MockDataStore.getAcademicYears().find((y) => y.id === yearId && y.schoolId === schoolId);
    if (!existing) throw new Error('Academic year not found');

    const updated: AcademicYear = {
      ...existing,
      status: 'ARCHIVED',
      isCurrent: false,
      updatedAt: new Date().toISOString(),
      updatedBy: user.uid,
    };
    MockDataStore.updateAcademicYear(updated);
    await AuditService.logAction(user, 'ARCHIVE_ACADEMIC_YEAR', 'ACADEMIC_YEAR', yearId, { name: updated.name });
    return updated;
  }

  static async deleteAcademicYear(schoolId: string, yearId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const existing = MockDataStore.getAcademicYears().find((y) => y.id === yearId && y.schoolId === schoolId);
    if (!existing) throw new Error('Academic year not found');

    // Referenced or completed/active years must be ARCHIVE ONLY
    const hasEnrollments = MockDataStore.getStudentEnrollments().some((e) => e.academicYearId === yearId);
    const hasAttendance = MockDataStore.getStudentAttendance().some((a) => a.academicYearId === yearId);
    const hasAssignments = MockDataStore.getTeacherAssignments().some((t) => t.academicYearId === yearId);

    if (existing.status === 'COMPLETED' || existing.status === 'ACTIVE' || hasEnrollments || hasAttendance || hasAssignments) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    // Unreferenced planned year can be archived/removed
    MockDataStore.updateAcademicYear({ ...existing, status: 'ARCHIVED', updatedAt: new Date().toISOString() });
    await AuditService.logAction(user, 'ARCHIVE_ACADEMIC_YEAR', 'ACADEMIC_YEAR', yearId, { name: existing.name });
  }

  // ==========================================
  // CLASSES & SECTIONS
  // ==========================================
  static async getClasses(schoolId: string, user: AppUser): Promise<SchoolClass[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getClasses()
      .filter((c) => c.schoolId === schoolId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async createClass(
    schoolId: string,
    data: Omit<SchoolClass, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<SchoolClass> {
    this.enforceTenant(schoolId, user);
    const newClass: SchoolClass = {
      ...data,
      id: `cls_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addClass(newClass);
    await AuditService.logAction(user, 'CREATE_CLASS', 'CLASS', newClass.id, { name: newClass.name });
    return newClass;
  }

  static async archiveClass(schoolId: string, classId: string, user: AppUser): Promise<SchoolClass> {
    this.enforceTenant(schoolId, user);
    const cls = MockDataStore.getClasses().find((c) => c.id === classId && c.schoolId === schoolId);
    if (!cls) throw new Error('Class not found');

    const updated: SchoolClass = { ...cls, status: 'ARCHIVED', updatedAt: new Date().toISOString() };
    MockDataStore.updateClass(updated);
    await AuditService.logAction(user, 'ARCHIVE_CLASS', 'CLASS', classId, { name: cls.name });
    return updated;
  }

  static async deleteClass(schoolId: string, classId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const hasEnrollments = MockDataStore.getStudentEnrollments().some((e) => e.classId === classId);
    const hasAttendance = MockDataStore.getStudentAttendance().some((a) => a.classId === classId);
    const hasStudents = MockDataStore.getStudents().some((s) => s.classId === classId);
    const hasAssignments = MockDataStore.getTeacherAssignments().some((t) => t.classId === classId);
    const hasSections = MockDataStore.getSections().some((s) => s.classId === classId);

    if (hasEnrollments || hasAttendance || hasStudents || hasAssignments || hasSections) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveClass(schoolId, classId, user);
  }

  static async getSections(schoolId: string, user: AppUser, classId?: string): Promise<SchoolSection[]> {
    this.enforceTenant(schoolId, user);
    let sections = MockDataStore.getSections().filter((s) => s.schoolId === schoolId);
    if (classId) {
      sections = sections.filter((s) => s.classId === classId);
    }
    return sections.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async createSection(
    schoolId: string,
    data: Omit<SchoolSection, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<SchoolSection> {
    this.enforceTenant(schoolId, user);
    const classes = MockDataStore.getClasses();
    const parentClass = classes.find((c) => c.id === data.classId);

    const newSection: SchoolSection = {
      ...data,
      id: `sec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      className: parentClass?.name || 'Class',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addSection(newSection);
    await AuditService.logAction(user, 'CREATE_SECTION', 'SECTION', newSection.id, {
      name: newSection.name,
      classId: newSection.classId,
    });
    return newSection;
  }

  static async archiveSection(schoolId: string, sectionId: string, user: AppUser): Promise<SchoolSection> {
    this.enforceTenant(schoolId, user);
    const sec = MockDataStore.getSections().find((s) => s.id === sectionId && s.schoolId === schoolId);
    if (!sec) throw new Error('Section not found');

    const updated: SchoolSection = { ...sec, status: 'ARCHIVED', updatedAt: new Date().toISOString() };
    MockDataStore.updateSection(updated);
    await AuditService.logAction(user, 'ARCHIVE_SECTION', 'SECTION', sectionId, { name: sec.name });
    return updated;
  }

  static async deleteSection(schoolId: string, sectionId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const hasEnrollments = MockDataStore.getStudentEnrollments().some((e) => e.sectionId === sectionId);
    const hasAttendance = MockDataStore.getStudentAttendance().some((a) => a.sectionId === sectionId);
    const hasStudents = MockDataStore.getStudents().some((s) => s.sectionId === sectionId);
    const hasAssignments = MockDataStore.getTeacherAssignments().some((t) => t.sectionId === sectionId);

    if (hasEnrollments || hasAttendance || hasStudents || hasAssignments) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveSection(schoolId, sectionId, user);
  }

  // ==========================================
  // SUBJECTS & CURRICULUM
  // ==========================================
  static async getSubjects(schoolId: string, user: AppUser): Promise<Subject[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getSubjects().filter((s) => s.schoolId === schoolId);
  }

  static async createSubject(
    schoolId: string,
    data: Omit<Subject, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<Subject> {
    this.enforceTenant(schoolId, user);
    const newSubject: Subject = {
      ...data,
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addSubject(newSubject);
    await AuditService.logAction(user, 'CREATE_SUBJECT', 'SUBJECT', newSubject.id, {
      name: newSubject.name,
      code: newSubject.code,
    });
    return newSubject;
  }

  static async archiveSubject(schoolId: string, subjectId: string, user: AppUser): Promise<Subject> {
    this.enforceTenant(schoolId, user);
    const sub = MockDataStore.getSubjects().find((s) => s.id === subjectId && s.schoolId === schoolId);
    if (!sub) throw new Error('Subject not found');

    const updated: Subject = { ...sub, status: 'ARCHIVED', updatedAt: new Date().toISOString() };
    MockDataStore.updateSubject(updated);
    await AuditService.logAction(user, 'ARCHIVE_SUBJECT', 'SUBJECT', subjectId, { name: sub.name });
    return updated;
  }

  static async deleteSubject(schoolId: string, subjectId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const hasAttendance = MockDataStore.getStudentAttendance().some((a) => a.subjectId === subjectId);
    const hasAssignments = MockDataStore.getTeacherAssignments().some((t) => t.subjectId === subjectId);

    if (hasAttendance || hasAssignments) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveSubject(schoolId, subjectId, user);
  }

  static async getClassSubjects(schoolId: string, user: AppUser, classId?: string): Promise<ClassSubject[]> {
    this.enforceTenant(schoolId, user);
    let list = MockDataStore.getClassSubjects().filter((cs) => cs.schoolId === schoolId);
    if (classId) list = list.filter((cs) => cs.classId === classId);
    return list;
  }

  // ==========================================
  // FACULTY & TEACHER ASSIGNMENTS
  // ==========================================
  static async getTeachers(schoolId: string, user: AppUser): Promise<Teacher[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getTeachers().filter((t) => t.schoolId === schoolId);
  }

  static async createTeacher(
    schoolId: string,
    data: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<Teacher> {
    this.enforceTenant(schoolId, user);
    const newTeacher: Teacher = {
      ...data,
      id: `teach_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      fullName: `${data.firstName} ${data.lastName}`.trim(),
      status: data.status || 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addTeacher(newTeacher);
    await AuditService.logAction(user, 'CREATE_TEACHER_PROFILE', 'TEACHER', newTeacher.id, {
      name: newTeacher.fullName,
      email: newTeacher.email,
    });
    return newTeacher;
  }

  static async archiveTeacher(schoolId: string, teacherId: string, user: AppUser, newStatus: 'RESIGNED' | 'ARCHIVED' | 'TERMINATED' = 'ARCHIVED'): Promise<Teacher> {
    this.enforceTenant(schoolId, user);
    const teacher = MockDataStore.getTeachers().find((t) => t.id === teacherId && t.schoolId === schoolId);
    if (!teacher) throw new Error('Teacher record not found');

    const updated: Teacher = {
      ...teacher,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.updateTeacher(updated);
    await AuditService.logAction(user, 'ARCHIVE_TEACHER', 'TEACHER', teacherId, {
      name: teacher.fullName,
      status: newStatus,
    });
    return updated;
  }

  static async deleteTeacher(schoolId: string, teacherId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const hasAssignments = MockDataStore.getTeacherAssignments().some((t) => t.teacherId === teacherId);
    const hasAttendance = MockDataStore.getTeacherAttendance().some((ta) => ta.teacherId === teacherId);
    const hasMarkedRecords = MockDataStore.getStudentAttendance().some((sa) => sa.markedByUserId === teacherId);

    if (hasAssignments || hasAttendance || hasMarkedRecords) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveTeacher(schoolId, teacherId, user, 'ARCHIVED');
  }

  static async getTeacherAssignments(
    schoolId: string,
    user: AppUser,
    filters?: { teacherId?: string; classId?: string; sectionId?: string }
  ): Promise<TeacherAssignment[]> {
    this.enforceTenant(schoolId, user);
    let list = MockDataStore.getTeacherAssignments().filter((a) => a.schoolId === schoolId);
    if (filters?.teacherId) list = list.filter((a) => a.teacherId === filters.teacherId);
    if (filters?.classId) list = list.filter((a) => a.classId === filters.classId);
    if (filters?.sectionId) list = list.filter((a) => a.sectionId === filters.sectionId);
    return list;
  }

  static async createTeacherAssignment(
    schoolId: string,
    data: Omit<TeacherAssignment, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<TeacherAssignment> {
    this.enforceTenant(schoolId, user);

    // Resolve names
    const teachers = MockDataStore.getTeachers();
    const classes = MockDataStore.getClasses();
    const sections = MockDataStore.getSections();
    const subjects = MockDataStore.getSubjects();

    const t = teachers.find((x) => x.id === data.teacherId);
    const c = classes.find((x) => x.id === data.classId);
    const s = sections.find((x) => x.id === data.sectionId);
    const sub = subjects.find((x) => x.id === data.subjectId);

    const newAsgn: TeacherAssignment = {
      ...data,
      id: `asgn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      teacherName: t?.fullName || t?.firstName || 'Faculty',
      teacherEmail: t?.email,
      className: c?.name || 'Class',
      sectionName: s?.name || 'Section',
      subjectName: sub?.name || 'Subject',
      subjectCode: sub?.code,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addTeacherAssignment(newAsgn);
    await AuditService.logAction(user, 'ASSIGN_TEACHER_WORKLOAD', 'TEACHER_ASSIGNMENT', newAsgn.id, {
      teacherName: newAsgn.teacherName,
      subjectName: newAsgn.subjectName,
      className: newAsgn.className,
      sectionName: newAsgn.sectionName,
    });

    return newAsgn;
  }

  static async archiveTeacherAssignment(schoolId: string, assignmentId: string, user: AppUser): Promise<TeacherAssignment> {
    this.enforceTenant(schoolId, user);
    const asgn = MockDataStore.getTeacherAssignments().find((a) => a.id === assignmentId && a.schoolId === schoolId);
    if (!asgn) throw new Error('Teacher assignment not found');

    const updated: TeacherAssignment = {
      ...asgn,
      status: 'ARCHIVED',
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.updateTeacherAssignment(updated);
    await AuditService.logAction(user, 'ARCHIVE_TEACHER_ASSIGNMENT', 'TEACHER_ASSIGNMENT', assignmentId, {
      teacherName: asgn.teacherName,
      subjectName: asgn.subjectName,
    });
    return updated;
  }

  static async deleteTeacherAssignment(schoolId: string, assignmentId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    const asgn = MockDataStore.getTeacherAssignments().find((a) => a.id === assignmentId && a.schoolId === schoolId);
    if (!asgn) throw new Error('Teacher assignment not found');

    // Historical teacher assignments must be retained / archived
    const hasAttendance = MockDataStore.getStudentAttendance().some(
      (sa) => sa.classId === asgn.classId && sa.sectionId === asgn.sectionId && sa.subjectId === asgn.subjectId
    );

    if (hasAttendance || asgn.academicYearId) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveTeacherAssignment(schoolId, assignmentId, user);
  }
}
