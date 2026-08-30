// ----------------------------------------------------
// System Error Tracking & Observability Service (Module 10)
// Captures sanitised telemetry, request correlation IDs, and operational events
// ----------------------------------------------------

import { AppUser, SystemErrorLog, UserRole } from '../types';

export class ErrorLoggingService {
  private static logs: SystemErrorLog[] = [
    {
      id: 'err_sys_01',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      category: 'NETWORK',
      message: 'Transient RPC timeout recovered in partition sync',
      route: '/admin/dashboard',
      userRole: 'SCHOOL_ADMIN',
      schoolId: 'school_greenwood_01',
      correlationId: 'req_cor_8a92b11',
      status: 'RESOLVED',
      stackSummary: 'NetworkTimeoutException: Handshake acknowledged after 240ms',
    },
    {
      id: 'err_sys_02',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      category: 'DATABASE',
      message: 'Index warming cache refreshed for historical marks aggregation',
      route: '/admin/exams',
      userRole: 'TEACHER',
      schoolId: 'school_greenwood_01',
      correlationId: 'req_cor_3f89e44',
      status: 'RESOLVED',
      stackSummary: 'CacheMissNotice: Composite index warmed for schoolId + academicYearId',
    },
  ];

  /**
   * Log an error safely (sanitizing passwords, tokens, credentials)
   */
  static logError(
    category: SystemErrorLog['category'],
    error: Error | string,
    context?: {
      route?: string;
      user?: AppUser | null;
      schoolId?: string;
      correlationId?: string;
    }
  ): SystemErrorLog {
    const rawMessage = typeof error === 'string' ? error : error.message;
    // Sanitize any accidental secret patterns
    const sanitizedMessage = rawMessage
      .replace(/Bearer\s+[A-Za-z0-9-_.]+/gi, 'Bearer [REDACTED]')
      .replace(/password[:=]\s*\S+/gi, 'password=[REDACTED]')
      .replace(/secret[:=]\s*\S+/gi, 'secret=[REDACTED]');

    const newLog: SystemErrorLog = {
      id: `err_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      category,
      message: sanitizedMessage,
      route: context?.route || window.location.pathname,
      userRole: context?.user?.role as UserRole | undefined,
      schoolId: context?.schoolId || context?.user?.schoolId,
      correlationId: context?.correlationId || `req_${Math.random().toString(36).substring(2, 9)}`,
      status: 'UNRESOLVED',
      stackSummary: typeof error !== 'string' && error.stack ? error.stack.slice(0, 180) : undefined,
    };

    this.logs.unshift(newLog);
    if (this.logs.length > 200) this.logs.pop();
    return newLog;
  }

  /**
   * Retrieve system logs (Super Admin and School Admin authorized)
   */
  static getLogs(user: AppUser | null, schoolId?: string): SystemErrorLog[] {
    if (!user) return [];
    if (user.role === 'SUPER_ADMIN') {
      if (schoolId) return this.logs.filter((l) => l.schoolId === schoolId);
      return this.logs;
    }
    if (user.schoolId) {
      return this.logs.filter((l) => l.schoolId === user.schoolId);
    }
    return [];
  }

  /**
   * Mark error status as resolved
   */
  static resolveError(user: AppUser | null, logId: string): void {
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'SCHOOL_ADMIN')) {
      throw new Error('Unauthorized to modify system error statuses.');
    }
    const log = this.logs.find((l) => l.id === logId);
    if (log) {
      log.status = 'RESOLVED';
    }
  }
}
