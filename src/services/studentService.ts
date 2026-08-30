import { Student, StudentEnrollment, AppUser } from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class StudentService {
  static async getStudents(
    schoolId: string,
    user: AppUser,
    filters?: {
      classId?: string;
      sectionId?: string;
      studentStatus?: string;
      searchQuery?: string;
    }
  ): Promise<Student[]> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation: Access denied to student database');
    }

    let students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    if (filters?.classId) {
      students = students.filter((s) => s.classId === filters.classId);
    }
    if (filters?.sectionId) {
      students = students.filter((s) => s.sectionId === filters.sectionId);
    }
    if (filters?.studentStatus) {
      students = students.filter((s) => s.studentStatus === filters.studentStatus);
    }
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      students = students.filter(
        (s) =>
          (s.fullName && s.fullName.toLowerCase().includes(q)) ||
          s.admissionNumber.toLowerCase().includes(q) ||
          (s.rollNumber && s.rollNumber.toLowerCase().includes(q))
      );
    }

    return students;
  }

  static async getStudentById(schoolId: string, studentId: string, user: AppUser): Promise<Student | null> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation');
    }
    const student = MockDataStore.getStudents().find((s) => s.id === studentId && s.schoolId === schoolId);
    return student || null;
  }

  static async createStudent(
    schoolId: string,
    studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<Student> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Unauthorized student registration attempt');
    }

    const newStudent: Student = {
      ...studentData,
      id: `stu_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      fullName: `${studentData.firstName} ${studentData.lastName}`.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user.uid,
    };

    MockDataStore.addStudent(newStudent);

    // Create initial enrollment
    const enrollment: StudentEnrollment = {
      id: `enr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      studentId: newStudent.id,
      academicYearId: newStudent.academicYearId,
      classId: newStudent.classId,
      sectionId: newStudent.sectionId,
      rollNumber: newStudent.rollNumber,
      enrollmentDate: newStudent.admissionDate,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addStudentEnrollment(enrollment);

    await AuditService.logAction(user, 'CREATE_STUDENT_ADMISSION', 'STUDENT', newStudent.id, {
      admissionNumber: newStudent.admissionNumber,
      name: newStudent.fullName,
      classId: newStudent.classId,
    });

    return newStudent;
  }

  static async updateStudent(
    schoolId: string,
    studentId: string,
    updates: Partial<Student>,
    user: AppUser
  ): Promise<Student> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Unauthorized student modification attempt');
    }

    const student = await this.getStudentById(schoolId, studentId, user);
    if (!student) throw new Error('Student record not found');

    const updated: Student = {
      ...student,
      ...updates,
      fullName: updates.firstName || updates.lastName ? `${updates.firstName || student.firstName} ${updates.lastName || student.lastName}`.trim() : student.fullName,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateStudent(updated);
    await AuditService.logAction(user, 'UPDATE_STUDENT_RECORD', 'STUDENT', studentId, updates);
    return updated;
  }

  static async archiveStudent(
    schoolId: string,
    studentId: string,
    user: AppUser,
    status: 'WITHDRAWN' | 'SUSPENDED' | 'GRADUATED' | 'TRANSFERRED' = 'WITHDRAWN'
  ): Promise<Student> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Unauthorized student modification attempt');
    }
    const student = await this.getStudentById(schoolId, studentId, user);
    if (!student) throw new Error('Student record not found');

    const updated: Student = {
      ...student,
      studentStatus: status,
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.updateStudent(updated);
    await AuditService.logAction(user, 'ARCHIVE_STUDENT_STATUS', 'STUDENT', studentId, { status });
    return updated;
  }

  static async deleteStudent(schoolId: string, studentId: string, user: AppUser): Promise<void> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Unauthorized student modification attempt');
    }
    const hasEnrollments = MockDataStore.getStudentEnrollments().some((e) => e.studentId === studentId);
    const hasAttendance = MockDataStore.getStudentAttendance().some((a) => a.studentId === studentId);

    if (hasEnrollments || hasAttendance) {
      throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
    }

    await this.archiveStudent(schoolId, studentId, user, 'WITHDRAWN');
  }

  static async deleteStudentEnrollment(schoolId: string, enrollmentId: string, user: AppUser): Promise<void> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation');
    }
    // Enrollments are immutable historical records
    throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
  }
}
