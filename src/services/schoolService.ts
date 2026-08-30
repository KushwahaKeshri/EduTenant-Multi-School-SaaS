import { School, Subscription, AppUser } from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class SchoolService {
  static async getSchools(user?: AppUser | null): Promise<School[]> {
    const schools = MockDataStore.getSchools();
    if (user?.role === 'SUPER_ADMIN') {
      return schools;
    }
    if (user?.schoolId) {
      return schools.filter((s) => s.id === user.schoolId);
    }
    return schools;
  }

  static async getSchoolById(schoolId: string, user?: AppUser | null): Promise<School | null> {
    if (user && user.role !== 'SUPER_ADMIN' && user.schoolId && user.schoolId !== schoolId) {
      throw new Error('Tenant isolation violation: Access denied to other school partition');
    }
    const schools = MockDataStore.getSchools();
    return schools.find((s) => s.id === schoolId) || null;
  }

  static async createSchool(
    schoolData: Omit<School, 'id' | 'createdAt' | 'updatedAt'>,
    user: AppUser
  ): Promise<School> {
    if (user.role !== 'SUPER_ADMIN') {
      throw new Error('Only Super Administrators can provision school tenants');
    }
    const school: School = {
      ...schoolData,
      id: `school_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MockDataStore.addSchool(school);
    await AuditService.logAction(user, 'PROVISION_SCHOOL_TENANT', 'SCHOOL', school.id, {
      name: school.name,
      code: school.code,
      plan: school.subscriptionPlan,
    });
    return school;
  }

  static async updateSchool(school: School, user: AppUser): Promise<School> {
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== school.id) {
      throw new Error('Unauthorized school modification attempt');
    }
    MockDataStore.updateSchool(school);
    await AuditService.logAction(user, 'UPDATE_SCHOOL_SETTINGS', 'SCHOOL', school.id, {
      name: school.name,
      currency: school.currency,
      timezone: school.timezone,
    });
    return school;
  }

  static async getSubscriptions(user?: AppUser | null): Promise<Subscription[]> {
    const subs = MockDataStore.getSubscriptions();
    if (user?.role === 'SUPER_ADMIN') return subs;
    if (user?.schoolId) return subs.filter((s) => s.schoolId === user.schoolId);
    return [];
  }
}
