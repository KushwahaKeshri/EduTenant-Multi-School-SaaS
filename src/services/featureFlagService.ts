// ----------------------------------------------------
// Tenant-Aware Feature Flags Service (Module 10)
// ----------------------------------------------------

import { AppUser } from '../types';

export interface TenantFeatureFlags {
  ENABLE_ONLINE_PAYMENTS: boolean;
  ENABLE_AI_ANALYTICS: boolean;
  ENABLE_SMS_NOTIFICATIONS: boolean;
  ENABLE_WHATSAPP_NOTIFICATIONS: boolean;
  ENABLE_PUBLIC_CMS: boolean;
  ENABLE_ASSIGNMENTS_MODULE: boolean;
  ENABLE_TIMETABLE_AI: boolean;
  ENABLE_BIOMETRIC_ATTENDANCE: boolean;
}

export class FeatureFlagService {
  private static defaultFlags: TenantFeatureFlags = {
    ENABLE_ONLINE_PAYMENTS: true,
    ENABLE_AI_ANALYTICS: true,
    ENABLE_SMS_NOTIFICATIONS: true,
    ENABLE_WHATSAPP_NOTIFICATIONS: true,
    ENABLE_PUBLIC_CMS: true,
    ENABLE_ASSIGNMENTS_MODULE: true,
    ENABLE_TIMETABLE_AI: true,
    ENABLE_BIOMETRIC_ATTENDANCE: false,
  };

  private static tenantOverrides = new Map<string, Partial<TenantFeatureFlags>>();

  /**
   * Get effective feature flags for a tenant partition
   */
  static getFlags(schoolId: string): TenantFeatureFlags {
    const overrides = this.tenantOverrides.get(schoolId) || {};
    return {
      ...this.defaultFlags,
      ...overrides,
    };
  }

  /**
   * Check if a specific feature is enabled
   */
  static isEnabled(schoolId: string, flagKey: keyof TenantFeatureFlags): boolean {
    const flags = this.getFlags(schoolId);
    return Boolean(flags[flagKey]);
  }

  /**
   * Update feature flag (Super Admin or School Admin authorized)
   */
  static setFlag(
    user: AppUser | null,
    schoolId: string,
    flagKey: keyof TenantFeatureFlags,
    value: boolean
  ): void {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && (user.role !== 'SCHOOL_ADMIN' || user.schoolId !== schoolId)) {
      throw new Error('Access denied: Unauthorized to update tenant feature flags.');
    }

    const current = this.tenantOverrides.get(schoolId) || {};
    current[flagKey] = value;
    this.tenantOverrides.set(schoolId, current);
  }
}
