// ----------------------------------------------------
// Production-Grade Invoice Service (Module 6)
// ----------------------------------------------------

import {
  AppUser,
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  FeeLedgerEntry,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { FinancialPermissions } from './financialPermissions';
import { FeeCalculationService } from './feeCalculationService';

export class InvoiceService {
  /**
   * Fetch invoices with strict tenant isolation and role permissions
   */
  static async getInvoices(
    user: AppUser,
    schoolId: string,
    filters?: {
      studentId?: string;
      academicYearId?: string;
      status?: InvoiceStatus;
      classId?: string;
      searchQuery?: string;
    }
  ): Promise<Invoice[]> {
    // Role & Ownership checks
    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (!student) return [];
      filters = { ...filters, studentId: student.id };
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const childIds = new Set(links.map((l) => l.studentId));
      if (filters?.studentId && !childIds.has(filters.studentId)) {
        throw new Error('Unauthorized: You cannot access invoices for students outside your guardianship.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', schoolId);
    }

    let invoices = MockDataStore.getInvoices().filter((i) => i.schoolId === schoolId);

    // Apply late fees evaluation dynamically for pending/overdue invoices
    const activePolicy = MockDataStore.getLateFeePolicies().find(
      (p) => p.schoolId === schoolId && p.isActive
    );

    const now = new Date();
    for (const inv of invoices) {
      if (inv.status !== 'PAID' && inv.status !== 'VOID' && inv.status !== 'CANCELLED') {
        const dueDate = new Date(inv.dueDate);
        if (now > dueDate) {
          const lateFee = FeeCalculationService.calculateLateFee(inv, activePolicy);
          if (lateFee > 0 && inv.lateFeeAmount !== lateFee) {
            inv.lateFeeAmount = lateFee;
            inv.totalAmount = inv.subtotal - inv.discountAmount + inv.taxAmount + lateFee;
            inv.balanceAmount = Math.max(0, inv.totalAmount - inv.paidAmount);
            inv.status = 'OVERDUE';
            inv.updatedAt = new Date().toISOString();
          } else if (inv.status !== 'PARTIALLY_PAID') {
            inv.status = 'OVERDUE';
          }
        }
      }
    }

    if (filters?.studentId) {
      invoices = invoices.filter((i) => i.studentId === filters.studentId);
    }
    if (filters?.academicYearId) {
      invoices = invoices.filter((i) => i.academicYearId === filters.academicYearId);
    }
    if (filters?.status) {
      invoices = invoices.filter((i) => i.status === filters.status);
    }
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      invoices = invoices.filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(q) ||
          i.studentNameSnapshot.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q)
      );
    }

    return invoices.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async getInvoiceById(user: AppUser, invoiceId: string): Promise<Invoice | undefined> {
    const invoice = MockDataStore.getInvoices().find((i) => i.id === invoiceId);
    if (!invoice) return undefined;

    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (student?.id !== invoice.studentId) {
        throw new Error('Unauthorized: You cannot access invoices belonging to another student.');
      }
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const isChild = links.some((l) => l.studentId === invoice.studentId);
      if (!isChild) {
        throw new Error('Unauthorized: You cannot access invoices for non-ward students.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', invoice.schoolId);
    }

    return invoice;
  }

  static async getInvoiceLineItems(user: AppUser, invoiceId: string): Promise<InvoiceLineItem[]> {
    const invoice = await this.getInvoiceById(user, invoiceId);
    if (!invoice) throw new Error('Invoice not found.');
    return MockDataStore.getInvoiceLineItems().filter((item) => item.invoiceId === invoiceId);
  }

  /**
   * Generate Invoice for a student with immutable snapshots
   */
  static async createInvoice(
    user: AppUser,
    params: {
      schoolId: string;
      studentId: string;
      academicYearId: string;
      title: string;
      dueDate: string;
      notes?: string;
      items: Array<{
        feeCategoryId: string;
        description: string;
        quantity: number;
        unitAmount: number;
        discountAmount?: number;
        taxAmount?: number;
      }>;
    }
  ): Promise<Invoice> {
    FinancialPermissions.enforce(user, 'fees.create_invoice', params.schoolId);

    const school = MockDataStore.getSchools().find((s) => s.id === params.schoolId);
    const student = MockDataStore.getStudents().find((s) => s.id === params.studentId);
    if (!school || !student) {
      throw new Error('Invalid school or student identifier.');
    }

    // Generate unique sequential invoice number within the school
    const existingSchoolInvoices = MockDataStore.getInvoices().filter((i) => i.schoolId === params.schoolId);
    const seq = existingSchoolInvoices.length + 1;
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(seq).padStart(4, '0')}`;

    const invoiceId = `inv_${params.schoolId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // Build line items with historical category name snapshots
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    const lineItems: InvoiceLineItem[] = [];

    for (const item of params.items) {
      const category = MockDataStore.getFeeCategories().find((c) => c.id === item.feeCategoryId);
      const categoryNameSnapshot = category?.name || 'General Academic Fee';

      const itemTotal =
        item.quantity * item.unitAmount - (item.discountAmount || 0) + (item.taxAmount || 0);

      subtotal += item.quantity * item.unitAmount;
      totalDiscount += item.discountAmount || 0;
      totalTax += item.taxAmount || 0;

      lineItems.push({
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        schoolId: params.schoolId,
        invoiceId,
        studentId: params.studentId,
        feeCategoryId: item.feeCategoryId,
        feeCategoryNameSnapshot: categoryNameSnapshot,
        description: item.description,
        quantity: item.quantity,
        unitAmount: item.unitAmount,
        discountAmount: item.discountAmount || 0,
        taxAmount: item.taxAmount || 0,
        totalAmount: itemTotal,
      });
    }

    const totalAmount = Math.max(0, subtotal - totalDiscount + totalTax);

    const invoice: Invoice = {
      id: invoiceId,
      schoolId: params.schoolId,
      studentId: params.studentId,
      academicYearId: params.academicYearId,
      invoiceNumber,
      title: params.title,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: params.dueDate,
      status: 'ISSUED',
      subtotal,
      discountAmount: totalDiscount,
      lateFeeAmount: 0,
      taxAmount: totalTax,
      totalAmount,
      paidAmount: 0,
      balanceAmount: totalAmount,
      currency: school.currency || 'INR',
      currencySymbol: school.currencySymbol || '₹',
      // Immutable historical snapshots
      studentNameSnapshot: student.fullName || `${student.firstName} ${student.lastName}`.trim(),
      admissionNumberSnapshot: student.admissionNumber,
      classNameSnapshot: student.className || 'General Class',
      sectionNameSnapshot: student.sectionName || 'Section A',
      schoolNameSnapshot: school.name,
      notes: params.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Commit invoice and line items
    MockDataStore.addInvoice(invoice);
    MockDataStore.addInvoiceLineItemsBatch(lineItems);

    // Record authoritative CHARGE entry in financial ledger
    const ledgerEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      academicYearId: params.academicYearId,
      invoiceId: invoice.id,
      entryType: 'CHARGE',
      amount: totalAmount,
      direction: 'DEBIT',
      description: `${params.title} (${invoiceNumber})`,
      referenceId: invoice.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(ledgerEntry);

    await AuditService.logAction(user, 'INVOICE_ISSUED', 'Invoice', invoice.id, {
      invoiceNumber: invoice.invoiceNumber,
      studentId: invoice.studentId,
      totalAmount: invoice.totalAmount,
      dueDate: invoice.dueDate,
    });

    return invoice;
  }

  /**
   * Void invoice workflow with mandatory reason and ledger reversal
   */
  static async voidInvoice(
    user: AppUser,
    invoiceId: string,
    reason: string
  ): Promise<Invoice> {
    const invoice = MockDataStore.getInvoices().find((i) => i.id === invoiceId);
    if (!invoice) throw new Error('Invoice not found.');
    FinancialPermissions.enforce(user, 'fees.manage', invoice.schoolId);

    if (invoice.status === 'VOID') {
      throw new Error('Invoice is already void.');
    }
    if (invoice.paidAmount > 0) {
      throw new Error(
        `Cannot void invoice with collected payments (${invoice.currencySymbol}${invoice.paidAmount}). Refund payments first or create a credit adjustment.`
      );
    }
    if (!reason.trim()) {
      throw new Error('A mandatory reason is required to void an official invoice.');
    }

    MockDataStore.voidInvoice(invoiceId, reason, user.uid);

    // Ledger Reversal: Credit the remaining balance to cancel the charge
    const reversalEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: invoice.schoolId,
      studentId: invoice.studentId,
      academicYearId: invoice.academicYearId,
      invoiceId: invoice.id,
      entryType: 'REVERSAL',
      amount: invoice.totalAmount,
      direction: 'CREDIT',
      description: `Invoice Void Reversal (${invoice.invoiceNumber}): ${reason}`,
      referenceId: invoice.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(reversalEntry);

    await AuditService.logAction(user, 'INVOICE_VOIDED', 'Invoice', invoice.id, {
      invoiceNumber: invoice.invoiceNumber,
      reason,
      voidedBy: user.uid,
    });

    return invoice;
  }
}
