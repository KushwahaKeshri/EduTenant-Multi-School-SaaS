import {
  StudentAttendance,
  TeacherAttendance,
  AttendanceSettings,
  CalendarEvent,
  AttendanceCorrectionRequest,
  LowAttendanceAlert,
  StudentAttendanceStats,
  DailyAttendanceSummary,
  AttendanceStatus,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class AttendanceService {
  private static enforceTenant(schoolId: string, user: AppUser) {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation: Access denied to attendance repository');
    }
  }

  // ==========================================
  // SETTINGS & POLICIES
  // ==========================================
  static async getSettings(schoolId: string, user: AppUser): Promise<AttendanceSettings> {
    this.enforceTenant(schoolId, user);
    const existing = MockDataStore.getAttendanceSettings().find((s) => s.schoolId === schoolId);
    if (existing) return existing;

    const defaultSettings: AttendanceSettings = {
      id: `att_sett_${schoolId}`,
      schoolId,
      attendanceType: 'BOTH',
      warningThreshold: 85,
      criticalThreshold: 75,
      allowTeacherEditWithinHours: 24,
      requireAdminApprovalForCorrection: true,
      defaultAttendanceStatus: 'PRESENT',
      autoAlertParentsOnAbsence: true,
      enableBiometricSync: false,
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.saveAttendanceSettings(defaultSettings);
    return defaultSettings;
  }

  static async saveSettings(
    schoolId: string,
    settings: Partial<AttendanceSettings>,
    user: AppUser
  ): Promise<AttendanceSettings> {
    this.enforceTenant(schoolId, user);
    const current = await this.getSettings(schoolId, user);
    const updated: AttendanceSettings = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: user.displayName || user.email,
    };
    MockDataStore.saveAttendanceSettings(updated);
    await AuditService.logAction(user, 'UPDATE_ATTENDANCE_POLICY', 'ATTENDANCE_SETTINGS', updated.id, {
      attendanceType: updated.attendanceType,
      warningThreshold: updated.warningThreshold,
    });
    return updated;
  }

  // ==========================================
  // STUDENT ATTENDANCE RECORDS & SUMMARY
  // ==========================================
  static async getStudentAttendanceRecords(
    schoolId: string,
    user: AppUser,
    filters?: {
      academicYearId?: string;
      classId?: string;
      sectionId?: string;
      studentId?: string;
      date?: string;
      periodId?: string | null;
    }
  ): Promise<StudentAttendance[]> {
    this.enforceTenant(schoolId, user);
    let records = MockDataStore.getStudentAttendance().filter((r) => r.schoolId === schoolId);

    if (filters?.academicYearId) records = records.filter((r) => r.academicYearId === filters.academicYearId);
    if (filters?.classId) records = records.filter((r) => r.classId === filters.classId);
    if (filters?.sectionId) records = records.filter((r) => r.sectionId === filters.sectionId);
    if (filters?.studentId) records = records.filter((r) => r.studentId === filters.studentId);
    if (filters?.date) records = records.filter((r) => r.date === filters.date);
    if (filters?.periodId !== undefined) {
      if (filters.periodId === null) {
        records = records.filter((r) => !r.periodId);
      } else {
        records = records.filter((r) => r.periodId === filters.periodId);
      }
    }

    return records;
  }

  static async markAttendanceBatch(
    schoolId: string,
    batch: {
      academicYearId: string;
      classId: string;
      sectionId: string;
      subjectId?: string;
      periodId?: string | null;
      date: string;
      records: Array<{
        studentId: string;
        status: AttendanceStatus;
        remarks?: string;
      }>;
    },
    user: AppUser
  ): Promise<{ savedCount: number }> {
    this.enforceTenant(schoolId, user);

    const students = MockDataStore.getStudents();
    const classes = MockDataStore.getClasses();
    const sections = MockDataStore.getSections();

    const className = classes.find((c) => c.id === batch.classId)?.name;
    const sectionName = sections.find((s) => s.id === batch.sectionId)?.name;

    const existingRecords = MockDataStore.getStudentAttendance().filter(
      (r) =>
        r.schoolId === schoolId &&
        r.classId === batch.classId &&
        r.sectionId === batch.sectionId &&
        r.date === batch.date &&
        (batch.periodId ? r.periodId === batch.periodId : !r.periodId)
    );

    let savedCount = 0;

    for (const item of batch.records) {
      const student = students.find((s) => s.id === item.studentId);
      const existing = existingRecords.find((r) => r.studentId === item.studentId);

      const record: StudentAttendance = {
        id: existing?.id || `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        schoolId,
        academicYearId: batch.academicYearId,
        studentId: item.studentId,
        studentName: student?.fullName || student?.firstName || 'Student',
        rollNumber: student?.rollNumber,
        admissionNumber: student?.admissionNumber,
        classId: batch.classId,
        className,
        sectionId: batch.sectionId,
        sectionName,
        subjectId: batch.subjectId,
        periodId: batch.periodId || null,
        date: batch.date,
        status: item.status,
        remarks: item.remarks || '',
        isFinalized: existing?.isFinalized || false,
        markedByUserId: user.uid,
        markedByName: user.displayName || user.email,
        markedByRole: user.role,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      MockDataStore.saveStudentAttendanceRecord(record);
      savedCount++;
    }

    await AuditService.logAction(user, 'MARK_STUDENT_ATTENDANCE_BATCH', 'STUDENT_ATTENDANCE', `${batch.classId}_${batch.date}`, {
      date: batch.date,
      count: savedCount,
      classId: batch.classId,
      sectionId: batch.sectionId,
    });

    return { savedCount };
  }

  static async finalizeDailyAttendance(
    schoolId: string,
    params: {
      academicYearId: string;
      classId: string;
      sectionId: string;
      date: string;
      periodId?: string | null;
    },
    user: AppUser
  ): Promise<{ finalizedCount: number }> {
    this.enforceTenant(schoolId, user);

    const records = MockDataStore.getStudentAttendance().filter(
      (r) =>
        r.schoolId === schoolId &&
        r.classId === params.classId &&
        r.sectionId === params.sectionId &&
        r.date === params.date &&
        (params.periodId ? r.periodId === params.periodId : !r.periodId)
    );

    let finalizedCount = 0;
    const now = new Date().toISOString();

    for (const r of records) {
      MockDataStore.saveStudentAttendanceRecord({
        ...r,
        isFinalized: true,
        finalizedAt: now,
        finalizedBy: user.displayName || user.email,
        updatedAt: now,
      });
      finalizedCount++;
    }

    await AuditService.logAction(user, 'FINALIZE_ATTENDANCE_ROSTER', 'STUDENT_ATTENDANCE', `${params.classId}_${params.date}`, {
      finalizedCount,
      date: params.date,
    });

    return { finalizedCount };
  }

  static async getDailySummary(schoolId: string, date: string, user: AppUser): Promise<DailyAttendanceSummary> {
    this.enforceTenant(schoolId, user);

    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId && s.studentStatus === 'ACTIVE');
    const records = MockDataStore.getStudentAttendance().filter(
      (r) => r.schoolId === schoolId && r.date === date && !r.periodId
    );

    const presentCount = records.filter((r) => r.status === 'PRESENT').length;
    const absentCount = records.filter((r) => r.status === 'ABSENT').length;
    const lateCount = records.filter((r) => r.status === 'LATE').length;
    const halfDayCount = records.filter((r) => r.status === 'HALF_DAY').length;
    const excusedCount = records.filter((r) => r.status === 'EXCUSED').length;

    const markedCount = records.length;
    const unmarkedCount = Math.max(0, students.length - markedCount);

    const totalStudents = students.length || 1;
    const effectivePresent = presentCount + lateCount + halfDayCount * 0.5 + excusedCount;
    const attendancePercentage = Math.round((effectivePresent / (markedCount || 1)) * 100);

    const staff = MockDataStore.getTeachers().filter((t) => t.schoolId === schoolId && t.status === 'ACTIVE');
    const staffAtt = MockDataStore.getTeacherAttendance().filter((t) => t.schoolId === schoolId && t.date === date);

    const staffPresent = staffAtt.filter((t) => t.status === 'PRESENT' || t.status === 'LATE').length;
    const staffLate = staffAtt.filter((t) => t.status === 'LATE').length;
    const staffAbsent = staff.length - staffPresent;

    return {
      date,
      totalStudents: students.length,
      markedStudents: markedCount,
      presentCount,
      absentCount,
      lateCount,
      halfDayCount,
      excusedCount,
      attendancePercentage: markedCount > 0 ? attendancePercentage : 0,
      unmarkedCount,
      staffTotal: staff.length,
      staffPresent,
      staffAbsent: Math.max(0, staffAbsent),
      staffLate,
    };
  }

  // ==========================================
  // CORRECTIONS & APPROVAL WORKFLOW
  // ==========================================
  static async correctAttendance(
    schoolId: string,
    params: {
      attendanceId: string;
      newStatus: AttendanceStatus;
      reason: string;
    },
    user: AppUser
  ): Promise<{ success: boolean; requestCreated: boolean }> {
    this.enforceTenant(schoolId, user);
    const settings = await this.getSettings(schoolId, user);
    const records = MockDataStore.getStudentAttendance();
    const record = records.find((r) => r.id === params.attendanceId && r.schoolId === schoolId);

    if (!record) throw new Error('Attendance record not found');

    const isDirectAdmin = user.role === 'SUPER_ADMIN' || user.role === 'SCHOOL_ADMIN';

    if (!settings.requireAdminApprovalForCorrection || isDirectAdmin) {
      // Direct update
      MockDataStore.saveStudentAttendanceRecord({
        ...record,
        status: params.newStatus,
        remarks: params.reason ? `${record.remarks ? record.remarks + '; ' : ''}Correction: ${params.reason}` : record.remarks,
        updatedAt: new Date().toISOString(),
      });

      await AuditService.logAction(user, 'DIRECT_ATTENDANCE_CORRECTION', 'STUDENT_ATTENDANCE', record.id, {
        oldStatus: record.status,
        newStatus: params.newStatus,
        reason: params.reason,
      });

      return { success: true, requestCreated: false };
    }

    // Create Correction Request
    const request: AttendanceCorrectionRequest = {
      id: `req_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      attendanceId: record.id,
      studentId: record.studentId,
      studentName: record.studentName,
      className: record.className,
      sectionName: record.sectionName,
      date: record.date,
      oldStatus: record.status,
      newStatus: params.newStatus,
      reason: params.reason,
      requestedByUserId: user.uid,
      requestedByName: user.displayName || user.email,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addCorrectionRequest(request);
    await AuditService.logAction(user, 'SUBMIT_ATTENDANCE_CORRECTION_REQUEST', 'CORRECTION_REQUEST', request.id, {
      studentName: record.studentName,
      oldStatus: record.status,
      newStatus: params.newStatus,
      reason: params.reason,
    });

    return { success: true, requestCreated: true };
  }

  static async getCorrectionRequests(
    schoolId: string,
    user: AppUser,
    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
  ): Promise<AttendanceCorrectionRequest[]> {
    this.enforceTenant(schoolId, user);
    let list = MockDataStore.getCorrectionRequests().filter((r) => r.schoolId === schoolId);
    if (status) list = list.filter((r) => r.status === status);
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  static async reviewCorrectionRequest(
    schoolId: string,
    params: {
      requestId: string;
      action: 'APPROVE' | 'REJECT';
      reviewRemarks?: string;
    },
    user: AppUser
  ): Promise<AttendanceCorrectionRequest> {
    this.enforceTenant(schoolId, user);
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN') {
      throw new Error('Only School Administrators can review attendance correction requests');
    }

    const requests = MockDataStore.getCorrectionRequests();
    const req = requests.find((r) => r.id === params.requestId && r.schoolId === schoolId);
    if (!req) throw new Error('Correction request not found');

    const now = new Date().toISOString();
    const updatedStatus = params.action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    const updatedReq: AttendanceCorrectionRequest = {
      ...req,
      status: updatedStatus,
      reviewedByUserId: user.uid,
      reviewedByName: user.displayName || user.email,
      reviewRemarks: params.reviewRemarks || '',
      reviewedAt: now,
    };
    MockDataStore.updateCorrectionRequest(updatedReq);

    if (params.action === 'APPROVE') {
      const records = MockDataStore.getStudentAttendance();
      const rec = records.find((r) => r.id === req.attendanceId);
      if (rec) {
        MockDataStore.saveStudentAttendanceRecord({
          ...rec,
          status: req.newStatus,
          remarks: `${rec.remarks ? rec.remarks + '; ' : ''}Approved Correction: ${req.reason}`,
          updatedAt: now,
        });
      }
    }

    await AuditService.logAction(user, `CORRECTION_REQUEST_${updatedStatus}`, 'CORRECTION_REQUEST', req.id, {
      action: params.action,
      studentName: req.studentName,
      newStatus: req.newStatus,
    });

    return updatedReq;
  }

  // ==========================================
  // FACULTY & STAFF ATTENDANCE
  // ==========================================
  static async getTeacherAttendance(
    schoolId: string,
    user: AppUser,
    filters?: { date?: string; teacherId?: string }
  ): Promise<TeacherAttendance[]> {
    this.enforceTenant(schoolId, user);
    let list = MockDataStore.getTeacherAttendance().filter((t) => t.schoolId === schoolId);
    if (filters?.date) list = list.filter((t) => t.date === filters.date);
    if (filters?.teacherId) list = list.filter((t) => t.teacherId === filters.teacherId);
    return list;
  }

  static async teacherSelfCheckIn(
    schoolId: string,
    teacherId: string,
    user: AppUser
  ): Promise<TeacherAttendance> {
    this.enforceTenant(schoolId, user);

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const timeStr = now.toTimeString().slice(0, 8);

    const teachers = MockDataStore.getTeachers();
    const teacher = teachers.find((t) => t.id === teacherId || t.userId === user.uid);

    const existing = MockDataStore.getTeacherAttendance().find(
      (t) => t.schoolId === schoolId && t.date === today && (t.teacherId === teacherId || t.teacherId === user.uid)
    );

    const record: TeacherAttendance = {
      id: existing?.id || `t_att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      teacherId: teacher?.id || teacherId,
      teacherName: teacher?.fullName || user.displayName || 'Teacher',
      employeeId: teacher?.employeeId,
      department: teacher?.department,
      date: today,
      status: 'PRESENT',
      checkInTime: existing?.checkInTime || timeStr,
      markedByUserId: user.uid,
      markedByName: user.displayName || user.email,
      createdAt: existing?.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
    };

    MockDataStore.saveTeacherAttendance(record);
    await AuditService.logAction(user, 'TEACHER_SELF_CHECK_IN', 'TEACHER_ATTENDANCE', record.id, {
      time: record.checkInTime,
    });
    return record;
  }

  static async teacherSelfCheckOut(
    schoolId: string,
    teacherId: string,
    user: AppUser
  ): Promise<TeacherAttendance> {
    this.enforceTenant(schoolId, user);
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const timeStr = now.toTimeString().slice(0, 8);

    const existing = MockDataStore.getTeacherAttendance().find(
      (t) => t.schoolId === schoolId && t.date === today && (t.teacherId === teacherId || t.teacherId === user.uid)
    );

    if (!existing) {
      throw new Error('No check-in record found for today. Please check in first.');
    }

    const updated: TeacherAttendance = {
      ...existing,
      checkOutTime: timeStr,
      updatedAt: now.toISOString(),
    };

    MockDataStore.saveTeacherAttendance(updated);
    await AuditService.logAction(user, 'TEACHER_SELF_CHECK_OUT', 'TEACHER_ATTENDANCE', updated.id, {
      checkOutTime: timeStr,
    });
    return updated;
  }

  static async recordTeacherAttendance(
    schoolId: string,
    data: Omit<TeacherAttendance, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<TeacherAttendance> {
    this.enforceTenant(schoolId, user);
    const record: TeacherAttendance = {
      ...data,
      id: `t_att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.saveTeacherAttendance(record);
    await AuditService.logAction(user, 'ADMIN_RECORD_STAFF_ATTENDANCE', 'TEACHER_ATTENDANCE', record.id, {
      teacherName: record.teacherName,
      status: record.status,
    });
    return record;
  }

  // ==========================================
  // CALENDAR & WORKING DAYS
  // ==========================================
  static async getCalendarEvents(schoolId: string, user: AppUser): Promise<CalendarEvent[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getCalendarEvents()
      .filter((e) => e.schoolId === schoolId)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  static async addCalendarEvent(
    schoolId: string,
    event: Omit<CalendarEvent, 'id' | 'createdAt'>,
    user: AppUser
  ): Promise<CalendarEvent> {
    this.enforceTenant(schoolId, user);
    const newEvent: CalendarEvent = {
      ...event,
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      createdAt: new Date().toISOString(),
    };
    MockDataStore.addCalendarEvent(newEvent);
    await AuditService.logAction(user, 'ADD_CALENDAR_EVENT', 'CALENDAR_EVENT', newEvent.id, {
      title: newEvent.title,
      type: newEvent.type,
      startDate: newEvent.startDate,
    });
    return newEvent;
  }

  static async deleteCalendarEvent(schoolId: string, eventId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    MockDataStore.deleteCalendarEvent(eventId);
    await AuditService.logAction(user, 'DELETE_CALENDAR_EVENT', 'CALENDAR_EVENT', eventId);
  }

  // ==========================================
  // LOW ATTENDANCE & INDIVIDUAL STATS
  // ==========================================
  static async getLowAttendanceAlerts(schoolId: string, user: AppUser): Promise<LowAttendanceAlert[]> {
    this.enforceTenant(schoolId, user);
    const settings = await this.getSettings(schoolId, user);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId && s.studentStatus === 'ACTIVE');
    const records = MockDataStore.getStudentAttendance().filter((r) => r.schoolId === schoolId && !r.periodId);

    const alerts: LowAttendanceAlert[] = [];

    for (const st of students) {
      const studentRecs = records.filter((r) => r.studentId === st.id);
      const total = studentRecs.length;
      if (total === 0) continue;

      const present = studentRecs.filter((r) => r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED').length;
      const absent = studentRecs.filter((r) => r.status === 'ABSENT').length;
      const percentage = Math.round((present / total) * 100);

      let warningStatus: 'NORMAL' | 'WARNING' | 'CRITICAL' = 'NORMAL';
      if (percentage < settings.criticalThreshold) {
        warningStatus = 'CRITICAL';
      } else if (percentage < settings.warningThreshold) {
        warningStatus = 'WARNING';
      }

      if (warningStatus !== 'NORMAL') {
        alerts.push({
          studentId: st.id,
          studentName: st.fullName || `${st.firstName} ${st.lastName}`,
          rollNumber: st.rollNumber,
          className: st.className || 'Grade 10',
          sectionName: st.sectionName || 'Section A',
          totalDays: total,
          presentDays: present,
          absentDays: absent,
          attendancePercentage: percentage,
          warningStatus,
          parentName: st.emergencyContactName || 'Guardian',
          parentPhone: st.emergencyContactPhone || st.phone,
          parentEmail: st.email,
        });
      }
    }

    return alerts;
  }

  static async getStudentAttendanceStats(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<StudentAttendanceStats> {
    this.enforceTenant(schoolId, user);
    const settings = await this.getSettings(schoolId, user);
    const records = MockDataStore.getStudentAttendance().filter(
      (r) => r.schoolId === schoolId && r.studentId === studentId && !r.periodId
    );

    const totalDays = records.length;
    const presentDays = records.filter((r) => r.status === 'PRESENT').length;
    const absentDays = records.filter((r) => r.status === 'ABSENT').length;
    const lateDays = records.filter((r) => r.status === 'LATE').length;
    const halfDays = records.filter((r) => r.status === 'HALF_DAY').length;
    const excusedDays = records.filter((r) => r.status === 'EXCUSED').length;

    const effectivePresent = presentDays + lateDays + halfDays * 0.5 + excusedDays;
    const attendancePercentage = totalDays > 0 ? Math.round((effectivePresent / totalDays) * 100) : 100;

    let warningStatus: 'NORMAL' | 'WARNING' | 'CRITICAL' = 'NORMAL';
    if (attendancePercentage < settings.criticalThreshold) {
      warningStatus = 'CRITICAL';
    } else if (attendancePercentage < settings.warningThreshold) {
      warningStatus = 'WARNING';
    }

    // Monthly grouping
    const monthMap: Record<string, { total: number; present: number }> = {};
    for (const r of records) {
      const m = r.date.slice(0, 7); // YYYY-MM
      if (!monthMap[m]) monthMap[m] = { total: 0, present: 0 };
      monthMap[m].total++;
      if (r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED') {
        monthMap[m].present++;
      }
    }

    const monthlyBreakdown = Object.entries(monthMap).map(([month, data]) => ({
      month,
      total: data.total,
      present: data.present,
      percentage: Math.round((data.present / (data.total || 1)) * 100),
    }));

    return {
      studentId,
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      halfDays,
      excusedDays,
      attendancePercentage,
      warningStatus,
      monthlyBreakdown,
    };
  }

  static async dispatchLowAttendanceNotice(
    schoolId: string,
    studentId: string,
    user: AppUser
  ): Promise<{ success: boolean; channel: string }> {
    this.enforceTenant(schoolId, user);
    const student = MockDataStore.getStudents().find((s) => s.id === studentId && s.schoolId === schoolId);

    await AuditService.logAction(user, 'DISPATCH_LOW_ATTENDANCE_NOTICE', 'NOTIFICATION', studentId, {
      studentName: student?.fullName,
      recipient: student?.emergencyContactName || student?.email,
      channel: 'SMS_AND_PORTAL',
    });

    return { success: true, channel: 'SMS & Student Portal' };
  }

  // ==========================================
  // IMMUTABILITY & DELETION GUARDS
  // ==========================================
  static async deleteStudentAttendance(schoolId: string, attendanceId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
  }

  static async deleteTeacherAttendance(schoolId: string, attendanceId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
  }

  static async deleteCorrectionRequest(schoolId: string, requestId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    throw new Error('This record is part of historical academic data and cannot be permanently deleted.');
  }
}
