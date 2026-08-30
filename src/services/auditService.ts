import { AuditLog, AppUser } from '../types';
import { MockDataStore } from './mockDataStore';

export class AuditService {
  static async logAction(
    user: AppUser,
    action: string,
    entityType: string,
    entityId: string,
    details?: Record<string, unknown> | string
  ): Promise<void> {
    const log: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      schoolId: user.schoolId,
      userId: user.uid,
      userEmail: user.email,
      userRole: user.role,
      action,
      entityType,
      entityId,
      details,
      timestamp: new Date().toISOString(),
    };

    MockDataStore.addAuditLog(log);
  }

  static async getLogs(schoolId?: string, user?: AppUser): Promise<AuditLog[]> {
    let logs = MockDataStore.getAuditLogs();
    if (user?.role === 'SUPER_ADMIN') {
      if (schoolId) logs = logs.filter((l) => l.schoolId === schoolId);
      return logs;
    }
    if (user?.schoolId) {
      return logs.filter((l) => l.schoolId === user.schoolId);
    }
    return [];
  }

  static async getAuditLogs(
    user?: AppUser | null,
    options?: { schoolId?: string; limit?: number }
  ): Promise<AuditLog[]> {
    let logs = MockDataStore.getAuditLogs();
    if (user?.role === 'SUPER_ADMIN') {
      if (options?.schoolId) logs = logs.filter((l) => l.schoolId === options.schoolId);
    } else if (user?.schoolId) {
      logs = logs.filter((l) => l.schoolId === user.schoolId);
    } else {
      return [];
    }
    return logs.slice(0, options?.limit || 100);
  }

  static async updateAuditLog(): Promise<void> {
    throw new Error('Audit logs are append-only and cannot be modified.');
  }

  static async deleteAuditLog(): Promise<void> {
    throw new Error('Audit logs are append-only and cannot be deleted.');
  }
}
