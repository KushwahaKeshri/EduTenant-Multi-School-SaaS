import {
  TimetableEntry,
  Room,
  Period,
  SubstituteAssignment,
  DayOfWeek,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { NotificationService } from './notificationService';

export interface TimetableValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export class TimetableService {
  /**
   * Enforce tenant isolation for timetable operations
   */
  private static enforceTenant(schoolId: string, user: AppUser): void {
    if (user.role === 'SUPER_ADMIN') return;
    if (user.schoolId !== schoolId) {
      throw new Error(`Tenant Isolation Violation: Access denied to school ${schoolId}`);
    }
  }

  // =========================================================================
  // ROOM MANAGEMENT
  // =========================================================================

  static async getRooms(schoolId: string, user: AppUser): Promise<Room[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getRooms().filter((r) => r.schoolId === schoolId);
  }

  static async createRoom(
    actor: AppUser,
    schoolId: string,
    data: Omit<Room, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<Room> {
    this.enforceTenant(schoolId, actor);

    // Validate unique code per school
    const existing = MockDataStore.getRooms().find(
      (r) => r.schoolId === schoolId && r.code.toUpperCase() === data.code.toUpperCase()
    );
    if (existing) {
      throw new Error(`Room code "${data.code}" already exists in this school.`);
    }

    const room: Room = {
      id: `room_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addRoom(room);

    await AuditService.logAction(actor, 'ROOM_CREATED', 'ROOM', room.id, {
      name: room.name,
      code: room.code,
      capacity: room.capacity,
      roomType: room.roomType,
    });

    return room;
  }

  static async updateRoom(
    actor: AppUser,
    schoolId: string,
    roomId: string,
    data: Partial<Omit<Room, 'id' | 'schoolId' | 'createdAt'>>
  ): Promise<Room> {
    this.enforceTenant(schoolId, actor);

    const room = MockDataStore.getRooms().find((r) => r.id === roomId && r.schoolId === schoolId);
    if (!room) throw new Error('Room not found');

    if (data.code && data.code.toUpperCase() !== room.code.toUpperCase()) {
      const existing = MockDataStore.getRooms().find(
        (r) => r.schoolId === schoolId && r.id !== roomId && r.code.toUpperCase() === data.code!.toUpperCase()
      );
      if (existing) {
        throw new Error(`Room code "${data.code}" already in use.`);
      }
    }

    const updated: Room = {
      ...room,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateRoom(updated);

    await AuditService.logAction(actor, 'ROOM_UPDATED', 'ROOM', room.id, data);
    return updated;
  }

  static async deleteRoom(actor: AppUser, schoolId: string, roomId: string): Promise<void> {
    this.enforceTenant(schoolId, actor);

    // Check if room has active timetable slots
    const inUse = MockDataStore.getTimetableEntries().some(
      (e) => e.schoolId === schoolId && e.roomId === roomId && e.status === 'ACTIVE'
    );
    if (inUse) {
      throw new Error('Cannot delete room with active timetable slots scheduled. Archive the room instead.');
    }

    MockDataStore.deleteRoom(roomId);
    await AuditService.logAction(actor, 'ROOM_DELETED', 'ROOM', roomId);
  }

  // =========================================================================
  // PERIOD MANAGEMENT
  // =========================================================================

  static async getPeriods(schoolId: string, academicYearId: string, user: AppUser): Promise<Period[]> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getPeriods()
      .filter((p) => p.schoolId === schoolId && p.academicYearId === academicYearId)
      .sort((a, b) => a.periodNumber - b.periodNumber);
  }

  static async createPeriod(
    actor: AppUser,
    schoolId: string,
    data: Omit<Period, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<Period> {
    this.enforceTenant(schoolId, actor);

    if (data.startTime >= data.endTime) {
      throw new Error(`Period start time (${data.startTime}) must be earlier than end time (${data.endTime}).`);
    }

    const period: Period = {
      id: `per_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addPeriod(period);

    await AuditService.logAction(actor, 'PERIOD_CREATED', 'PERIOD', period.id, {
      name: period.name,
      periodNumber: period.periodNumber,
      startTime: period.startTime,
      endTime: period.endTime,
      type: period.type,
    });

    return period;
  }

  static async updatePeriod(
    actor: AppUser,
    schoolId: string,
    periodId: string,
    data: Partial<Omit<Period, 'id' | 'schoolId' | 'createdAt'>>
  ): Promise<Period> {
    this.enforceTenant(schoolId, actor);

    const period = MockDataStore.getPeriods().find((p) => p.id === periodId && p.schoolId === schoolId);
    if (!period) throw new Error('Period not found');

    const updated: Period = {
      ...period,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    if (updated.startTime >= updated.endTime) {
      throw new Error(`Period start time (${updated.startTime}) must be earlier than end time (${updated.endTime}).`);
    }

    MockDataStore.updatePeriod(updated);
    await AuditService.logAction(actor, 'PERIOD_UPDATED', 'PERIOD', periodId, data);
    return updated;
  }

  static async deletePeriod(actor: AppUser, schoolId: string, periodId: string): Promise<void> {
    this.enforceTenant(schoolId, actor);
    MockDataStore.deletePeriod(periodId);
    await AuditService.logAction(actor, 'PERIOD_DELETED', 'PERIOD', periodId);
  }

  // =========================================================================
  // CONFLICT DETECTION & VALIDATION ENGINE
  // =========================================================================

  static validateSlot(
    schoolId: string,
    academicYearId: string,
    entry: {
      classId: string;
      sectionId: string;
      subjectId: string;
      teacherId: string;
      dayOfWeek: DayOfWeek;
      periodId: string;
      startTime: string;
      endTime: string;
      roomId: string;
    },
    excludeEntryId?: string
  ): TimetableValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    const allEntries = MockDataStore.getTimetableEntries().filter(
      (e) =>
        e.schoolId === schoolId &&
        e.academicYearId === academicYearId &&
        e.status === 'ACTIVE' &&
        e.id !== excludeEntryId
    );

    // 1. Teacher Assignment Validation
    const teacherAssignments = MockDataStore.getTeacherAssignments();
    const assignmentMatch = teacherAssignments.find(
      (ta) =>
        ta.schoolId === schoolId &&
        ta.academicYearId === academicYearId &&
        ta.teacherId === entry.teacherId &&
        ta.classId === entry.classId &&
        ta.sectionId === entry.sectionId &&
        ta.subjectId === entry.subjectId
    );

    if (!assignmentMatch) {
      warnings.push(
        'Teacher is not formally assigned to this Class, Section, and Subject in Teacher Assignments.'
      );
    }

    // Check teacher active status
    const teacher = MockDataStore.getTeachers().find((t) => t.id === entry.teacherId && t.schoolId === schoolId);
    if (teacher && teacher.status !== 'ACTIVE') {
      errors.push(`Teacher "${teacher.fullName}" is marked ${teacher.status} and cannot be scheduled.`);
    }

    // 2. Teacher Conflict Check (Teacher cannot be in two places at once)
    const teacherConflict = allEntries.find(
      (e) =>
        e.teacherId === entry.teacherId &&
        e.dayOfWeek === entry.dayOfWeek &&
        (e.periodId === entry.periodId ||
          (e.startTime < entry.endTime && entry.startTime < e.endTime))
    );

    if (teacherConflict) {
      errors.push(
        `Teacher Conflict: Teacher is already scheduled for ${teacherConflict.classNameSnapshot} (${teacherConflict.sectionNameSnapshot}) in ${teacherConflict.roomNameSnapshot} at this time.`
      );
    }

    // 3. Room Conflict Check (Room cannot host two classes simultaneously)
    const roomConflict = allEntries.find(
      (e) =>
        e.roomId === entry.roomId &&
        e.dayOfWeek === entry.dayOfWeek &&
        (e.periodId === entry.periodId ||
          (e.startTime < entry.endTime && entry.startTime < e.endTime))
    );

    if (roomConflict) {
      errors.push(
        `Room Conflict: Room is already booked by ${roomConflict.classNameSnapshot} (${roomConflict.sectionNameSnapshot}) with ${roomConflict.teacherNameSnapshot} at this time.`
      );
    }

    // 4. Class/Section Conflict Check (Class cannot have two subjects at the same time)
    const classConflict = allEntries.find(
      (e) =>
        e.classId === entry.classId &&
        e.sectionId === entry.sectionId &&
        e.dayOfWeek === entry.dayOfWeek &&
        (e.periodId === entry.periodId ||
          (e.startTime < entry.endTime && entry.startTime < e.endTime))
    );

    if (classConflict) {
      errors.push(
        `Class Schedule Conflict: ${classConflict.classNameSnapshot} (${classConflict.sectionNameSnapshot}) already has "${classConflict.subjectNameSnapshot}" scheduled with ${classConflict.teacherNameSnapshot} at this time.`
      );
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // =========================================================================
  // TIMETABLE CRUD & BULK OPERATIONS
  // =========================================================================

  static async getTimetableEntries(
    schoolId: string,
    filters: {
      academicYearId?: string;
      classId?: string;
      sectionId?: string;
      teacherId?: string;
      roomId?: string;
      dayOfWeek?: DayOfWeek;
    },
    user: AppUser
  ): Promise<TimetableEntry[]> {
    this.enforceTenant(schoolId, user);

    let entries = MockDataStore.getTimetableEntries().filter(
      (e) => e.schoolId === schoolId && e.status === 'ACTIVE'
    );

    if (filters.academicYearId) entries = entries.filter((e) => e.academicYearId === filters.academicYearId);
    if (filters.classId) entries = entries.filter((e) => e.classId === filters.classId);
    if (filters.sectionId) entries = entries.filter((e) => e.sectionId === filters.sectionId);
    if (filters.teacherId) entries = entries.filter((e) => e.teacherId === filters.teacherId);
    if (filters.roomId) entries = entries.filter((e) => e.roomId === filters.roomId);
    if (filters.dayOfWeek) entries = entries.filter((e) => e.dayOfWeek === filters.dayOfWeek);

    return entries;
  }

  static async createTimetableEntry(
    actor: AppUser,
    schoolId: string,
    data: {
      academicYearId: string;
      classId: string;
      sectionId: string;
      subjectId: string;
      teacherId: string;
      dayOfWeek: DayOfWeek;
      periodId: string;
      startTime: string;
      endTime: string;
      roomId: string;
    }
  ): Promise<TimetableEntry> {
    this.enforceTenant(schoolId, actor);

    // Validate conflicts
    const validation = this.validateSlot(schoolId, data.academicYearId, data);
    if (!validation.valid) {
      throw new Error(validation.errors.join(' | '));
    }

    // Resolve snapshots
    const subject = MockDataStore.getSubjects().find((s) => s.id === data.subjectId);
    const teacher = MockDataStore.getTeachers().find((t) => t.id === data.teacherId);
    const room = MockDataStore.getRooms().find((r) => r.id === data.roomId);
    const schoolClass = MockDataStore.getClasses().find((c) => c.id === data.classId);
    const section = MockDataStore.getSections().find((s) => s.id === data.sectionId);

    const entry: TimetableEntry = {
      id: `tte_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      academicYearId: data.academicYearId,
      classId: data.classId,
      sectionId: data.sectionId,
      subjectId: data.subjectId,
      teacherId: data.teacherId,
      dayOfWeek: data.dayOfWeek,
      periodId: data.periodId,
      startTime: data.startTime,
      endTime: data.endTime,
      roomId: data.roomId,
      roomNameSnapshot: room?.name || 'Assigned Room',
      subjectNameSnapshot: subject?.name || 'Subject',
      teacherNameSnapshot: teacher?.fullName || 'Teacher',
      classNameSnapshot: schoolClass?.name || 'Class',
      sectionNameSnapshot: section?.name || 'Section',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: actor.uid,
      updatedBy: actor.uid,
    };

    MockDataStore.addTimetableEntry(entry);

    await AuditService.logAction(actor, 'TIMETABLE_CREATED', 'TIMETABLE_ENTRY', entry.id, {
      classId: entry.classId,
      sectionId: entry.sectionId,
      subject: entry.subjectNameSnapshot,
      teacher: entry.teacherNameSnapshot,
      dayOfWeek: entry.dayOfWeek,
      periodId: entry.periodId,
    });

    return entry;
  }

  static async updateTimetableEntry(
    actor: AppUser,
    schoolId: string,
    entryId: string,
    data: Partial<TimetableEntry>
  ): Promise<TimetableEntry> {
    this.enforceTenant(schoolId, actor);

    const existing = MockDataStore.getTimetableEntries().find((e) => e.id === entryId && e.schoolId === schoolId);
    if (!existing) throw new Error('Timetable entry not found');

    const merged = {
      classId: data.classId || existing.classId,
      sectionId: data.sectionId || existing.sectionId,
      subjectId: data.subjectId || existing.subjectId,
      teacherId: data.teacherId || existing.teacherId,
      dayOfWeek: data.dayOfWeek || existing.dayOfWeek,
      periodId: data.periodId || existing.periodId,
      startTime: data.startTime || existing.startTime,
      endTime: data.endTime || existing.endTime,
      roomId: data.roomId || existing.roomId,
    };

    const validation = this.validateSlot(schoolId, existing.academicYearId, merged, entryId);
    if (!validation.valid) {
      throw new Error(validation.errors.join(' | '));
    }

    const room = data.roomId ? MockDataStore.getRooms().find((r) => r.id === data.roomId) : null;
    const subject = data.subjectId ? MockDataStore.getSubjects().find((s) => s.id === data.subjectId) : null;
    const teacher = data.teacherId ? MockDataStore.getTeachers().find((t) => t.id === data.teacherId) : null;

    const updated: TimetableEntry = {
      ...existing,
      ...data,
      roomNameSnapshot: room ? room.name : existing.roomNameSnapshot,
      subjectNameSnapshot: subject ? subject.name : existing.subjectNameSnapshot,
      teacherNameSnapshot: teacher ? (teacher.fullName || `${teacher.firstName} ${teacher.lastName}`.trim()) : existing.teacherNameSnapshot,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.uid,
    };

    MockDataStore.updateTimetableEntry(updated);
    await AuditService.logAction(actor, 'TIMETABLE_UPDATED', 'TIMETABLE_ENTRY', entryId, data);
    return updated;
  }

  static async deleteTimetableEntry(actor: AppUser, schoolId: string, entryId: string): Promise<void> {
    this.enforceTenant(schoolId, actor);
    MockDataStore.deleteTimetableEntry(entryId);
    await AuditService.logAction(actor, 'TIMETABLE_DELETED', 'TIMETABLE_ENTRY', entryId);
  }

  static async duplicateDaySchedule(
    actor: AppUser,
    schoolId: string,
    academicYearId: string,
    classId: string,
    sectionId: string,
    sourceDay: DayOfWeek,
    targetDays: DayOfWeek[]
  ): Promise<number> {
    this.enforceTenant(schoolId, actor);

    const sourceEntries = MockDataStore.getTimetableEntries().filter(
      (e) =>
        e.schoolId === schoolId &&
        e.academicYearId === academicYearId &&
        e.classId === classId &&
        e.sectionId === sectionId &&
        e.dayOfWeek === sourceDay &&
        e.status === 'ACTIVE'
    );

    if (sourceEntries.length === 0) {
      throw new Error(`No active schedule found on ${sourceDay} to duplicate.`);
    }

    let createdCount = 0;

    for (const targetDay of targetDays) {
      for (const entry of sourceEntries) {
        const slotData = {
          classId: entry.classId,
          sectionId: entry.sectionId,
          subjectId: entry.subjectId,
          teacherId: entry.teacherId,
          dayOfWeek: targetDay,
          periodId: entry.periodId,
          startTime: entry.startTime,
          endTime: entry.endTime,
          roomId: entry.roomId,
        };

        const validation = this.validateSlot(schoolId, academicYearId, slotData);
        if (validation.valid) {
          const newEntry: TimetableEntry = {
            id: `tte_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            schoolId,
            academicYearId,
            ...slotData,
            roomNameSnapshot: entry.roomNameSnapshot,
            subjectNameSnapshot: entry.subjectNameSnapshot,
            teacherNameSnapshot: entry.teacherNameSnapshot,
            classNameSnapshot: entry.classNameSnapshot,
            sectionNameSnapshot: entry.sectionNameSnapshot,
            status: 'ACTIVE',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: actor.uid,
            updatedBy: actor.uid,
          };
          MockDataStore.addTimetableEntry(newEntry);
          createdCount++;
        }
      }
    }

    await AuditService.logAction(actor, 'TIMETABLE_DUPLICATED_DAY', 'TIMETABLE', `${classId}_${sectionId}`, {
      sourceDay,
      targetDays,
      createdCount,
    });

    return createdCount;
  }

  // =========================================================================
  // SUBSTITUTE TEACHER ASSIGNMENT
  // =========================================================================

  static async getSubstituteAssignments(
    schoolId: string,
    filters: { date?: string; teacherId?: string; classId?: string; sectionId?: string },
    user: AppUser
  ): Promise<SubstituteAssignment[]> {
    this.enforceTenant(schoolId, user);
    let list = MockDataStore.getSubstituteAssignments().filter((s) => s.schoolId === schoolId);

    if (filters.date) list = list.filter((s) => s.date === filters.date);
    if (filters.teacherId) {
      list = list.filter((s) => s.originalTeacherId === filters.teacherId || s.substituteTeacherId === filters.teacherId);
    }
    if (filters.classId) list = list.filter((s) => s.classId === filters.classId);
    if (filters.sectionId) list = list.filter((s) => s.sectionId === filters.sectionId);

    return list;
  }

  static async assignSubstituteTeacher(
    actor: AppUser,
    schoolId: string,
    data: {
      academicYearId: string;
      date: string; // YYYY-MM-DD
      periodId: string;
      classId: string;
      sectionId: string;
      subjectId: string;
      originalTeacherId: string;
      substituteTeacherId: string;
      reason: string;
    }
  ): Promise<SubstituteAssignment> {
    this.enforceTenant(schoolId, actor);

    if (data.originalTeacherId === data.substituteTeacherId) {
      throw new Error('Original and substitute teacher cannot be the same person.');
    }

    const subTeacher = MockDataStore.getTeachers().find((t) => t.id === data.substituteTeacherId);
    const origTeacher = MockDataStore.getTeachers().find((t) => t.id === data.originalTeacherId);

    if (!subTeacher || subTeacher.status !== 'ACTIVE') {
      throw new Error('Substitute teacher must be an active faculty member.');
    }

    const subAssignment: SubstituteAssignment = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      academicYearId: data.academicYearId,
      date: data.date,
      periodId: data.periodId,
      classId: data.classId,
      sectionId: data.sectionId,
      subjectId: data.subjectId,
      originalTeacherId: data.originalTeacherId,
      originalTeacherNameSnapshot: origTeacher?.fullName || 'Original Teacher',
      substituteTeacherId: data.substituteTeacherId,
      substituteTeacherNameSnapshot: subTeacher.fullName || `${subTeacher.firstName} ${subTeacher.lastName}`.trim(),
      reason: data.reason,
      status: 'ASSIGNED',
      createdAt: new Date().toISOString(),
      createdBy: actor.uid,
    };

    MockDataStore.addSubstituteAssignment(subAssignment);

    // Dispatch notification to substitute teacher
    if (subTeacher.userId) {
      await NotificationService.sendNotification(actor, {
        schoolId,
        recipientUserId: subTeacher.userId,
        recipientRole: 'TEACHER',
        type: 'SYSTEM',
        title: 'Substitute Teaching Assignment',
        body: `You are assigned to cover ${subAssignment.originalTeacherNameSnapshot} on ${subAssignment.date} for Period ${subAssignment.periodId}.`,
        priority: 'HIGH',
        link: '/teacher/timetable',
      });
    }

    await AuditService.logAction(actor, 'SUBSTITUTE_TEACHER_ASSIGNED', 'SUBSTITUTE_ASSIGNMENT', subAssignment.id, {
      date: data.date,
      originalTeacher: subAssignment.originalTeacherNameSnapshot,
      substituteTeacher: subAssignment.substituteTeacherNameSnapshot,
      reason: data.reason,
    });

    return subAssignment;
  }
}
