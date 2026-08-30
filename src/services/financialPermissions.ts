// ----------------------------------------------------
// Financial RBAC & Least-Privilege Enforcer (Module 6)
// ----------------------------------------------------

import { AppUser, FinancialPermission } from '../types';

export class FinancialPermissions {
  static hasPermission(
    user: AppUser | null | undefined,
    permission: FinancialPermission,
    resourceSchoolId?: string
  ): boolean {
    if (!user) return false;

    // Super Admin has global access
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // Tenant Isolation Check: If resourceSchoolId is provided, user must belong to that school
    if (resourceSchoolId && user.schoolId !== resourceSchoolId) {
      return false;
    }

    switch (user.role) {
      case 'SCHOOL_ADMIN':
        // School Admin has complete control within their own school
        return true;

      case 'ACCOUNTANT':
        // Accountant has full financial operations authority, but NOT general school RBAC or academic authority
        return (
          permission === 'fees.read' ||
          permission === 'fees.manage' ||
          permission === 'fees.create_invoice' ||
          permission === 'fees.record_payment' ||
          permission === 'fees.manage_discounts' ||
          permission === 'fees.manage_scholarships' ||
          permission === 'fees.process_refund' ||
          permission === 'fees.view_reports'
        );

      case 'STUDENT':
        // Student can only read their own fees
        return permission === 'fees.read_own';

      case 'PARENT':
        // Parent can only read their linked child fees
        return permission === 'fees.read_linked';

      case 'TEACHER':
      case 'STAFF':
      default:
        // Explicitly deny financial access to teachers and unauthorized staff
        return false;
    }
  }

  static enforce(
    user: AppUser | null | undefined,
    permission: FinancialPermission,
    resourceSchoolId?: string
  ): void {
    if (!this.hasPermission(user, permission, resourceSchoolId)) {
      throw new Error(
        `Financial Security Violation: User '${user?.email || 'Anonymous'}' with role '${user?.role || 'NONE'}' does not possess required permission '${permission}' for school '${resourceSchoolId || 'SYSTEM'}'.`
      );
    }
  }
}
