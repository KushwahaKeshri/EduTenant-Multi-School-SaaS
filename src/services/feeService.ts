// ----------------------------------------------------
// Fee Configuration & Assignment Service (Module 6)
// ----------------------------------------------------

import {
  AppUser,
  FeeCategory,
  FeeStructure,
  FeeComponent,
  StudentFeeAccount,
  LateFeePolicy,
  Scholarship,
  Discount,
  FinancialAdjustment,
  FinancialAdjustmentType,
  LedgerDirection,
  FeeLedgerEntry,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { FinancialPermissions } from './financialPermissions';

export class FeeService {
  // --------------------------------------------------
  // Fee Categories
  // --------------------------------------------------
  static async getCategories(user: AppUser, schoolId: string): Promise<FeeCategory[]> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);
    return MockDataStore.getFeeCategories().filter((c) => c.schoolId === schoolId);
  }

  static async createCategory(
    user: AppUser,
    data: Omit<FeeCategory, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>
  ): Promise<FeeCategory> {
    FinancialPermissions.enforce(user, 'fees.manage', data.schoolId);

    // Validate unique code within school
    const existing = MockDataStore.getFeeCategories().find(
      (c) => c.schoolId === data.schoolId && c.code.toLowerCase() === data.code.toLowerCase()
    );
    if (existing) {
      throw new Error(`Category code '${data.code}' already exists in this school.`);
    }

    const newCategory: FeeCategory = {
      ...data,
      id: `fc_${data.schoolId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user.uid,
      updatedBy: user.uid,
    };

    MockDataStore.addFeeCategory(newCategory);
    await AuditService.logAction(user, 'FEE_CATEGORY_CREATED', 'FeeCategory', newCategory.id, {
      name: newCategory.name,
      code: newCategory.code,
      categoryType: newCategory.categoryType,
    });

    return newCategory;
  }

  static async updateCategory(
    user: AppUser,
    id: string,
    updates: Partial<Pick<FeeCategory, 'name' | 'description' | 'categoryType'>>
  ): Promise<FeeCategory> {
    const category = MockDataStore.getFeeCategories().find((c) => c.id === id);
    if (!category) throw new Error('Fee category not found.');
    FinancialPermissions.enforce(user, 'fees.manage', category.schoolId);

    const updated: FeeCategory = {
      ...category,
      ...updates,
      updatedAt: new Date().toISOString(),
      updatedBy: user.uid,
    };

    MockDataStore.updateFeeCategory(updated);
    await AuditService.logAction(user, 'FEE_CATEGORY_UPDATED', 'FeeCategory', id, updates);
    return updated;
  }

  static async archiveCategory(user: AppUser, id: string): Promise<void> {
    const category = MockDataStore.getFeeCategories().find((c) => c.id === id);
    if (!category) throw new Error('Fee category not found.');
    FinancialPermissions.enforce(user, 'fees.manage', category.schoolId);

    // Ensure category is not hard-deleted. Soft archive only.
    MockDataStore.archiveFeeCategory(id);
    await AuditService.logAction(user, 'FEE_CATEGORY_ARCHIVED', 'FeeCategory', id, {
      name: category.name,
      code: category.code,
    });
  }

  // --------------------------------------------------
  // Fee Structures & Components
  // --------------------------------------------------
  static async getStructures(
    user: AppUser,
    schoolId: string,
    filters?: { academicYearId?: string; classId?: string }
  ): Promise<FeeStructure[]> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);
    let list = MockDataStore.getFeeStructures().filter((s) => s.schoolId === schoolId);
    if (filters?.academicYearId) {
      list = list.filter((s) => s.academicYearId === filters.academicYearId);
    }
    if (filters?.classId) {
      list = list.filter((s) => s.classId === filters.classId);
    }
    return list;
  }

  static async createStructure(
    user: AppUser,
    data: Omit<FeeStructure, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>
  ): Promise<FeeStructure> {
    FinancialPermissions.enforce(user, 'fees.manage', data.schoolId);

    const newStructure: FeeStructure = {
      ...data,
      id: `fs_${data.schoolId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: user.uid,
      updatedBy: user.uid,
    };

    MockDataStore.addFeeStructure(newStructure);
    await AuditService.logAction(user, 'FEE_STRUCTURE_CREATED', 'FeeStructure', newStructure.id, {
      name: newStructure.name,
      classId: newStructure.classId,
      academicYearId: newStructure.academicYearId,
    });

    return newStructure;
  }

  static async getComponents(user: AppUser, feeStructureId: string): Promise<FeeComponent[]> {
    const structure = MockDataStore.getFeeStructures().find((s) => s.id === feeStructureId);
    if (!structure) throw new Error('Fee structure not found.');
    FinancialPermissions.enforce(user, 'fees.read', structure.schoolId);

    return MockDataStore.getFeeComponents()
      .filter((c) => c.feeStructureId === feeStructureId && c.status === 'ACTIVE')
      .sort((a, b) => a.sequence - b.sequence);
  }

  static async createComponent(
    user: AppUser,
    data: Omit<FeeComponent, 'id'>
  ): Promise<FeeComponent> {
    FinancialPermissions.enforce(user, 'fees.manage', data.schoolId);

    // Validate positive charge amount
    if (data.amount < 0 || isNaN(data.amount)) {
      throw new Error('Fee component amount must be a positive number (zero or higher).');
    }

    const newComponent: FeeComponent = {
      ...data,
      id: `comp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'ACTIVE',
    };

    MockDataStore.addFeeComponent(newComponent);
    await AuditService.logAction(user, 'FEE_COMPONENT_CREATED', 'FeeComponent', newComponent.id, {
      name: newComponent.name,
      amount: newComponent.amount,
      frequency: newComponent.frequency,
      structureId: newComponent.feeStructureId,
    });

    return newComponent;
  }

  // --------------------------------------------------
  // Student Fee Assignment (Account)
  // --------------------------------------------------
  static async getStudentFeeAccount(
    user: AppUser,
    schoolId: string,
    studentId: string,
    academicYearId?: string
  ): Promise<StudentFeeAccount | undefined> {
    // If student or parent, enforce ownership
    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (student?.id !== studentId) {
        throw new Error('Unauthorized: You cannot access fee accounts of other students.');
      }
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const isChild = links.some((l) => l.studentId === studentId);
      if (!isChild) {
        throw new Error('Unauthorized: You can only access fee accounts of your linked children.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', schoolId);
    }

    return MockDataStore.getStudentFeeAccounts().find(
      (a) =>
        a.schoolId === schoolId &&
        a.studentId === studentId &&
        (!academicYearId || a.academicYearId === academicYearId)
    );
  }

  static async assignFeeStructureToStudent(
    user: AppUser,
    data: {
      schoolId: string;
      studentId: string;
      academicYearId: string;
      feeStructureId: string;
      optedComponents?: string[];
      customDiscountId?: string;
      scholarshipId?: string;
      customAdjustments?: number;
    }
  ): Promise<StudentFeeAccount> {
    FinancialPermissions.enforce(user, 'fees.manage', data.schoolId);

    const existing = MockDataStore.getStudentFeeAccounts().find(
      (a) =>
        a.schoolId === data.schoolId &&
        a.studentId === data.studentId &&
        a.academicYearId === data.academicYearId
    );

    if (existing) {
      existing.feeStructureId = data.feeStructureId;
      existing.optedComponents = data.optedComponents || existing.optedComponents;
      existing.customDiscountId = data.customDiscountId;
      existing.scholarshipId = data.scholarshipId;
      existing.customAdjustments = data.customAdjustments;
      existing.updatedAt = new Date().toISOString();
      MockDataStore.updateStudentFeeAccount(existing);
      return existing;
    }

    const newAccount: StudentFeeAccount = {
      id: `sfa_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: data.schoolId,
      studentId: data.studentId,
      academicYearId: data.academicYearId,
      feeStructureId: data.feeStructureId,
      optedComponents: data.optedComponents,
      customDiscountId: data.customDiscountId,
      scholarshipId: data.scholarshipId,
      customAdjustments: data.customAdjustments,
      status: 'ACTIVE',
      assignedAt: new Date().toISOString(),
      assignedBy: user.uid,
    };

    MockDataStore.addStudentFeeAccount(newAccount);
    await AuditService.logAction(user, 'STUDENT_FEE_ASSIGNED', 'StudentFeeAccount', newAccount.id, {
      studentId: newAccount.studentId,
      structureId: newAccount.feeStructureId,
      academicYearId: newAccount.academicYearId,
    });

    return newAccount;
  }

  // --------------------------------------------------
  // Scholarships & Discounts
  // --------------------------------------------------
  static async getScholarships(
    user: AppUser,
    schoolId: string,
    studentId?: string
  ): Promise<Scholarship[]> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);
    let list = MockDataStore.getScholarships().filter((s) => s.schoolId === schoolId);
    if (studentId) list = list.filter((s) => s.studentId === studentId);
    return list;
  }

  static async grantScholarship(
    user: AppUser,
    data: Omit<Scholarship, 'id' | 'createdAt' | 'updatedAt' | 'approvedBy'>
  ): Promise<Scholarship> {
    FinancialPermissions.enforce(user, 'fees.manage_scholarships', data.schoolId);

    const scholarship: Scholarship = {
      ...data,
      id: `sch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      approvedBy: user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addScholarship(scholarship);
    await AuditService.logAction(user, 'SCHOLARSHIP_GRANTED', 'Scholarship', scholarship.id, {
      studentId: scholarship.studentId,
      name: scholarship.name,
      value: scholarship.value,
      type: scholarship.type,
    });

    return scholarship;
  }

  static async getDiscounts(
    user: AppUser,
    schoolId: string,
    studentId?: string
  ): Promise<Discount[]> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);
    let list = MockDataStore.getDiscounts().filter((d) => d.schoolId === schoolId);
    if (studentId) list = list.filter((d) => d.studentId === studentId);
    return list;
  }

  static async grantDiscount(
    user: AppUser,
    data: Omit<Discount, 'id' | 'createdAt' | 'approvedBy'>
  ): Promise<Discount> {
    FinancialPermissions.enforce(user, 'fees.manage_discounts', data.schoolId);

    const discount: Discount = {
      ...data,
      id: `disc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      approvedBy: user.uid,
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addDiscount(discount);
    await AuditService.logAction(user, 'DISCOUNT_GRANTED', 'Discount', discount.id, {
      studentId: discount.studentId,
      value: discount.value,
      type: discount.type,
      reason: discount.reason,
    });

    return discount;
  }

  // --------------------------------------------------
  // Late Fee Policy
  // --------------------------------------------------
  static async getLateFeePolicy(
    user: AppUser,
    schoolId: string,
    academicYearId: string
  ): Promise<LateFeePolicy | undefined> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);
    return MockDataStore.getLateFeePolicies().find(
      (p) => p.schoolId === schoolId && p.academicYearId === academicYearId && p.isActive
    );
  }

  static async saveLateFeePolicy(
    user: AppUser,
    data: Omit<LateFeePolicy, 'id'>
  ): Promise<LateFeePolicy> {
    FinancialPermissions.enforce(user, 'fees.manage', data.schoolId);

    const existing = MockDataStore.getLateFeePolicies().find(
      (p) => p.schoolId === data.schoolId && p.academicYearId === data.academicYearId
    );

    if (existing) {
      existing.type = data.type;
      existing.value = data.value;
      existing.gracePeriodDays = data.gracePeriodDays;
      existing.maximumCap = data.maximumCap;
      existing.isActive = data.isActive;
      MockDataStore.updateLateFeePolicy(existing);
      await AuditService.logAction(user, 'LATE_FEE_POLICY_UPDATED', 'LateFeePolicy', existing.id, data);
      return existing;
    }

    const newPolicy: LateFeePolicy = {
      ...data,
      id: `pol_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };

    MockDataStore.addLateFeePolicy(newPolicy);
    await AuditService.logAction(user, 'LATE_FEE_POLICY_CREATED', 'LateFeePolicy', newPolicy.id, data);
    return newPolicy;
  }

  // --------------------------------------------------
  // Adjustments, Waivers & Reversals (Strict Audit & Ledger)
  // --------------------------------------------------
  static async applyAdjustmentOrWaiver(
    user: AppUser,
    params: {
      schoolId: string;
      studentId: string;
      invoiceId: string;
      type: FinancialAdjustmentType;
      amount: number;
      direction: LedgerDirection;
      reason: string;
    }
  ): Promise<FinancialAdjustment> {
    FinancialPermissions.enforce(user, 'fees.manage', params.schoolId);

    if (params.amount <= 0) {
      throw new Error('Adjustment amount must be greater than zero.');
    }
    if (!params.reason.trim()) {
      throw new Error('A mandatory audit reason is required for financial adjustments or waivers.');
    }

    const invoice = MockDataStore.getInvoices().find((i) => i.id === params.invoiceId);
    if (!invoice) throw new Error('Invoice not found.');

    const adjustment: FinancialAdjustment = {
      id: `adj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      invoiceId: params.invoiceId,
      type: params.type,
      amount: params.amount,
      direction: params.direction,
      reason: params.reason,
      authorizedBy: user.uid,
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addFinancialAdjustment(adjustment);

    // Append-only ledger record
    const ledgerEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      academicYearId: invoice.academicYearId,
      invoiceId: invoice.id,
      entryType: params.type === 'WAIVER' ? 'WAIVER' : 'ADJUSTMENT',
      amount: params.amount,
      direction: params.direction,
      description: `Official ${params.type}: ${params.reason}`,
      referenceId: adjustment.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(ledgerEntry);

    // Update invoice balance
    if (params.direction === 'CREDIT') {
      invoice.discountAmount = (invoice.discountAmount || 0) + params.amount;
      invoice.balanceAmount = Math.max(0, invoice.balanceAmount - params.amount);
    } else {
      invoice.subtotal += params.amount;
      invoice.totalAmount += params.amount;
      invoice.balanceAmount += params.amount;
    }
    invoice.updatedAt = new Date().toISOString();
    MockDataStore.updateInvoice(invoice);

    await AuditService.logAction(user, `FINANCIAL_${params.type}`, 'FinancialAdjustment', adjustment.id, {
      invoiceId: invoice.id,
      amount: params.amount,
      direction: params.direction,
      reason: params.reason,
    });

    return adjustment;
  }
}
