import { AppUser, UserRole } from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class AuthService {
  static async getCurrentUser(): Promise<AppUser | null> {
    const savedUid = localStorage.getItem('edutenant_active_user_uid');
    const users = MockDataStore.getUsers();
    if (savedUid) {
      const match = users.find((u) => u.uid === savedUid);
      if (match) return match;
    }
    // Default to Greenwood School Admin for instant preview
    return users.find((u) => u.uid === 'user_greenwood_admin') || users[0];
  }

  static async switchUserRole(role: UserRole, schoolId?: string): Promise<AppUser> {
    const users = MockDataStore.getUsers();
    let target = users.find((u) => u.role === role && (!schoolId || u.schoolId === schoolId));
    if (!target) {
      target = users.find((u) => u.role === role);
    }
    if (!target) {
      target = users[0];
    }
    localStorage.setItem('edutenant_active_user_uid', target.uid);
    await AuditService.logAction(target, 'SWITCH_SESSION_USER', 'USER', target.uid, {
      role: target.role,
      schoolId: target.schoolId,
    });
    return target;
  }

  static async selectUser(uid: string): Promise<AppUser> {
    const users = MockDataStore.getUsers();
    const match = users.find((u) => u.uid === uid);
    if (!match) throw new Error('User not found');
    localStorage.setItem('edutenant_active_user_uid', match.uid);
    return match;
  }
}
