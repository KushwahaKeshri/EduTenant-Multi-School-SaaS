// ----------------------------------------------------
// Financial Reporting & CSV Analytics Service (Module 6)
// ----------------------------------------------------

import {
  AppUser,
  FinancialDashboardStats,
  FeeLedgerEntry,
  Invoice,
  PaymentTransaction,
  Receipt,
  RefundRecord,
  Discount,
  Scholarship,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { FinancialPermissions } from './financialPermissions';
import { FeeCalculationService } from './feeCalculationService';

export class FinancialReportService {
  /**
   * Real-time metrics for School Admin & Accountant Finance Hub
   */
  static async getDashboardStats(
    user: AppUser,
    schoolId: string,
    filters?: {
      academicYearId?: string;
      classId?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<FinancialDashboardStats> {
    FinancialPermissions.enforce(user, 'fees.read', schoolId);

    let invoices = MockDataStore.getInvoices().filter((i) => i.schoolId === schoolId && i.status !== 'VOID');
    let payments = MockDataStore.getPaymentTransactions().filter(
      (p) => p.schoolId === schoolId && (p.status === 'SUCCESS' || p.status === 'PARTIALLY_REFUNDED')
    );

    if (filters?.academicYearId) {
      invoices = invoices.filter((i) => i.academicYearId === filters.academicYearId);
    }
    if (filters?.startDate) {
      const start = new Date(filters.startDate).getTime();
      payments = payments.filter((p) => new Date(p.initiatedAt).getTime() >= start);
    }
    if (filters?.endDate) {
      const end = new Date(filters.endDate).getTime();
      payments = payments.filter((p) => new Date(p.initiatedAt).getTime() <= end);
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const thisMonthPrefix = todayStr.substring(0, 7); // YYYY-MM

    let todayCollection = 0;
    let thisMonthCollection = 0;

    for (const p of payments) {
      const pDate = p.initiatedAt.split('T')[0];
      if (pDate === todayStr) {
        todayCollection += p.amount;
      }
      if (pDate.startsWith(thisMonthPrefix)) {
        thisMonthCollection += p.amount;
      }
    }

    let totalOutstanding = 0;
    let totalOverdueAmount = 0;
    let paidInvoicesCount = 0;
    let pendingInvoicesCount = 0;
    let partiallyPaidInvoicesCount = 0;
    let overdueInvoicesCount = 0;

    for (const inv of invoices) {
      totalOutstanding += inv.balanceAmount;
      if (inv.status === 'PAID') paidInvoicesCount++;
      else if (inv.status === 'PARTIALLY_PAID') partiallyPaidInvoicesCount++;
      else if (inv.status === 'OVERDUE') {
        overdueInvoicesCount++;
        totalOverdueAmount += inv.balanceAmount;
      } else if (inv.status === 'ISSUED' || inv.status === 'DRAFT') {
        pendingInvoicesCount++;
      }
    }

    // Category breakdown
    const categories = MockDataStore.getFeeCategories().filter((c) => c.schoolId === schoolId);
    const lineItems = MockDataStore.getInvoiceLineItems().filter((item) => item.schoolId === schoolId);

    const categoryMap = new Map<
      string,
      { categoryId: string; categoryName: string; collectedAmount: number; outstandingAmount: number }
    >();

    for (const cat of categories) {
      categoryMap.set(cat.id, {
        categoryId: cat.id,
        categoryName: cat.name,
        collectedAmount: 0,
        outstandingAmount: 0,
      });
    }

    for (const item of lineItems) {
      const entry = categoryMap.get(item.feeCategoryId);
      if (entry) {
        // Approximate pro-rated collection for categories
        const inv = invoices.find((i) => i.id === item.invoiceId);
        if (inv) {
          const paidRatio = inv.totalAmount > 0 ? inv.paidAmount / inv.totalAmount : 0;
          entry.collectedAmount += Math.round(item.totalAmount * paidRatio * 100) / 100;
          entry.outstandingAmount += Math.round(item.totalAmount * (1 - paidRatio) * 100) / 100;
        }
      }
    }

    return {
      todayCollection: Math.round(todayCollection * 100) / 100,
      thisMonthCollection: Math.round(thisMonthCollection * 100) / 100,
      totalOutstanding: Math.round(totalOutstanding * 100) / 100,
      totalOverdueAmount: Math.round(totalOverdueAmount * 100) / 100,
      totalInvoicesCount: invoices.length,
      paidInvoicesCount,
      pendingInvoicesCount,
      partiallyPaidInvoicesCount,
      overdueInvoicesCount,
      categoryBreakdown: Array.from(categoryMap.values()),
    };
  }

  // --------------------------------------------------
  // 11 Core Financial Reports
  // --------------------------------------------------

  // 1. Daily Collection Report
  static async getDailyCollectionReport(user: AppUser, schoolId: string, dateStr?: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const targetDate = dateStr || new Date().toISOString().split('T')[0];

    const payments = MockDataStore.getPaymentTransactions().filter(
      (p) =>
        p.schoolId === schoolId &&
        (p.status === 'SUCCESS' || p.status === 'PARTIALLY_REFUNDED') &&
        p.initiatedAt.startsWith(targetDate)
    );

    const receipts = MockDataStore.getReceipts().filter((r) => r.schoolId === schoolId);

    return payments.map((p) => {
      const receipt = receipts.find((r) => r.paymentId === p.id);
      return {
        paymentReference: p.paymentReference,
        receiptNumber: receipt?.receiptNumber || 'N/A',
        studentName: receipt?.studentNameSnapshot || 'Student',
        admissionNo: receipt?.admissionNumberSnapshot || 'N/A',
        classSection: receipt ? `${receipt.classNameSnapshot} - ${receipt.sectionNameSnapshot}` : 'N/A',
        amount: p.amount,
        currency: p.currency,
        paymentMethod: p.paymentMethod,
        timestamp: p.initiatedAt,
        receivedBy: p.receivedBy || 'System Gateway',
      };
    });
  }

  // 2. Monthly Collection Report
  static async getMonthlyCollectionReport(user: AppUser, schoolId: string, monthPrefix?: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const targetMonth = monthPrefix || new Date().toISOString().substring(0, 7); // YYYY-MM

    const payments = MockDataStore.getPaymentTransactions().filter(
      (p) =>
        p.schoolId === schoolId &&
        (p.status === 'SUCCESS' || p.status === 'PARTIALLY_REFUNDED') &&
        p.initiatedAt.startsWith(targetMonth)
    );

    const dayMap = new Map<string, { date: string; totalAmount: number; count: number; methods: Record<string, number> }>();

    for (const p of payments) {
      const date = p.initiatedAt.split('T')[0];
      if (!dayMap.has(date)) {
        dayMap.set(date, { date, totalAmount: 0, count: 0, methods: {} });
      }
      const item = dayMap.get(date)!;
      item.totalAmount += p.amount;
      item.count += 1;
      item.methods[p.paymentMethod] = (item.methods[p.paymentMethod] || 0) + p.amount;
    }

    return Array.from(dayMap.values()).sort((a, b) => b.date.localeCompare(a.date));
  }

  // 3. Student Ledger Report (Authoritative Reconstruction)
  static async getStudentLedgerReport(user: AppUser, schoolId: string, studentId: string) {
    // If student or parent, enforce ownership
    if (user.role === 'STUDENT') {
      const stu = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (stu?.id !== studentId) throw new Error('Unauthorized: Student ledger restricted.');
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      if (!links.some((l) => l.studentId === studentId)) {
        throw new Error('Unauthorized: Ward ledger restricted.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', schoolId);
    }

    const student = MockDataStore.getStudents().find((s) => s.id === studentId && s.schoolId === schoolId);
    if (!student) throw new Error('Student not found.');

    const entries = MockDataStore.getFeeLedgerEntries()
      .filter((e) => e.schoolId === schoolId && e.studentId === studentId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const reconciliation = FeeCalculationService.calculateBalanceFromLedger(entries);

    let runningBalance = 0;
    const ledgerWithRunningBalance = entries.map((entry) => {
      if (entry.entryType === 'CHARGE' || entry.entryType === 'LATE_FEE') {
        runningBalance += entry.amount;
      } else if (entry.entryType === 'PAYMENT' || entry.entryType === 'DISCOUNT' || entry.entryType === 'SCHOLARSHIP' || entry.entryType === 'WAIVER') {
        runningBalance -= entry.amount;
      } else if (entry.entryType === 'REFUND') {
        runningBalance += entry.amount;
      } else if (entry.entryType === 'ADJUSTMENT' || entry.entryType === 'REVERSAL') {
        if (entry.direction === 'DEBIT') runningBalance += entry.amount;
        else runningBalance -= entry.amount;
      }

      return {
        ...entry,
        runningBalance: Math.round(runningBalance * 100) / 100,
      };
    });

    return {
      student,
      entries: ledgerWithRunningBalance,
      summary: reconciliation,
    };
  }

  // 4. Class-wise Collection Report
  static async getClassWiseCollectionReport(user: AppUser, schoolId: string, academicYearId?: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);
    const invoices = MockDataStore.getInvoices().filter(
      (i) => i.schoolId === schoolId && i.status !== 'VOID' && (!academicYearId || i.academicYearId === academicYearId)
    );
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    return classes.map((c) => {
      const classStudents = new Set(students.filter((s) => s.classId === c.id).map((s) => s.id));
      const classInvoices = invoices.filter((i) => classStudents.has(i.studentId));

      const totalBilled = classInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
      const totalCollected = classInvoices.reduce((sum, i) => sum + i.paidAmount, 0);
      const totalOutstanding = classInvoices.reduce((sum, i) => sum + i.balanceAmount, 0);

      return {
        classId: c.id,
        className: c.name,
        code: c.code,
        studentCount: classStudents.size,
        invoicesCount: classInvoices.length,
        totalBilled: Math.round(totalBilled * 100) / 100,
        totalCollected: Math.round(totalCollected * 100) / 100,
        totalOutstanding: Math.round(totalOutstanding * 100) / 100,
        collectionPercentage: totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 1000) / 10 : 0,
      };
    });
  }

  // 5. Fee Category Report
  static async getFeeCategoryReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const categories = MockDataStore.getFeeCategories().filter((c) => c.schoolId === schoolId);
    const lineItems = MockDataStore.getInvoiceLineItems().filter((item) => item.schoolId === schoolId);

    return categories.map((cat) => {
      const items = lineItems.filter((item) => item.feeCategoryId === cat.id);
      const billedTotal = items.reduce((sum, item) => sum + item.totalAmount, 0);
      return {
        categoryId: cat.id,
        name: cat.name,
        code: cat.code,
        categoryType: cat.categoryType,
        totalBilled: Math.round(billedTotal * 100) / 100,
        usageCount: items.length,
        status: cat.status,
      };
    });
  }

  // 6. Outstanding Dues Report
  static async getOutstandingDuesReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const invoices = MockDataStore.getInvoices().filter(
      (i) => i.schoolId === schoolId && i.balanceAmount > 0 && i.status !== 'VOID'
    );

    return invoices.map((i) => ({
      invoiceNumber: i.invoiceNumber,
      title: i.title,
      studentName: i.studentNameSnapshot,
      admissionNo: i.admissionNumberSnapshot,
      classSection: `${i.classNameSnapshot} - ${i.sectionNameSnapshot}`,
      dueDate: i.dueDate,
      totalAmount: i.totalAmount,
      paidAmount: i.paidAmount,
      balanceAmount: i.balanceAmount,
      status: i.status,
    }));
  }

  // 7. Overdue Report
  static async getOverdueReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const invoices = MockDataStore.getInvoices().filter(
      (i) => i.schoolId === schoolId && i.status === 'OVERDUE' && i.balanceAmount > 0
    );

    const now = new Date().getTime();
    return invoices.map((i) => {
      const dueTime = new Date(i.dueDate).getTime();
      const overdueDays = Math.max(1, Math.ceil((now - dueTime) / (1000 * 60 * 60 * 24)));
      return {
        invoiceNumber: i.invoiceNumber,
        studentName: i.studentNameSnapshot,
        admissionNo: i.admissionNumberSnapshot,
        classSection: `${i.classNameSnapshot} - ${i.sectionNameSnapshot}`,
        dueDate: i.dueDate,
        overdueDays,
        balanceAmount: i.balanceAmount,
        lateFeeAmount: i.lateFeeAmount,
        totalWithLateFee: i.balanceAmount,
      };
    });
  }

  // 8. Payment Method Report
  static async getPaymentMethodReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const payments = MockDataStore.getPaymentTransactions().filter(
      (p) => p.schoolId === schoolId && p.status === 'SUCCESS'
    );

    const methodMap = new Map<string, { method: string; count: number; totalAmount: number }>();

    for (const p of payments) {
      if (!methodMap.has(p.paymentMethod)) {
        methodMap.set(p.paymentMethod, { method: p.paymentMethod, count: 0, totalAmount: 0 });
      }
      const item = methodMap.get(p.paymentMethod)!;
      item.count += 1;
      item.totalAmount += p.amount;
    }

    return Array.from(methodMap.values());
  }

  // 9. Discount & Scholarship Report
  static async getDiscountScholarshipReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const discounts = MockDataStore.getDiscounts().filter((d) => d.schoolId === schoolId);
    const scholarships = MockDataStore.getScholarships().filter((s) => s.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    const discountRows = discounts.map((d) => {
      const student = students.find((s) => s.id === d.studentId);
      return {
        type: 'DISCOUNT',
        benefitName: `${d.type} Discount`,
        studentName: student?.fullName || 'Student',
        admissionNo: student?.admissionNumber || 'N/A',
        value: d.value,
        reason: d.reason,
        approvedBy: d.approvedBy,
        date: d.createdAt,
      };
    });

    const scholarshipRows = scholarships.map((s) => {
      const student = students.find((st) => st.id === s.studentId);
      return {
        type: 'SCHOLARSHIP',
        benefitName: s.name,
        studentName: student?.fullName || 'Student',
        admissionNo: student?.admissionNumber || 'N/A',
        value: s.value,
        reason: s.reason,
        approvedBy: s.approvedBy,
        date: s.createdAt,
      };
    });

    return [...discountRows, ...scholarshipRows];
  }

  // 10. Refund Report
  static async getRefundReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const refunds = MockDataStore.getRefundRecords().filter((r) => r.schoolId === schoolId);
    const payments = MockDataStore.getPaymentTransactions().filter((p) => p.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    return refunds.map((r) => {
      const student = students.find((s) => s.id === r.studentId);
      const payment = payments.find((p) => p.id === r.originalPaymentId);
      return {
        refundReference: r.refundReference,
        studentName: student?.fullName || 'Student',
        admissionNo: student?.admissionNumber || 'N/A',
        originalPaymentReference: payment?.paymentReference || 'N/A',
        amount: r.amount,
        type: r.type,
        reason: r.reason,
        approvedBy: r.approvedBy,
        status: r.status,
        date: r.createdAt,
      };
    });
  }

  // 11. Accountant Activity Report
  static async getAccountantActivityReport(user: AppUser, schoolId: string) {
    FinancialPermissions.enforce(user, 'fees.view_reports', schoolId);
    const logs = MockDataStore.getAuditLogs().filter(
      (l) => l.schoolId === schoolId && (l.userRole === 'ACCOUNTANT' || l.action.startsWith('PAYMENT_') || l.action.startsWith('INVOICE_') || l.action.startsWith('OFFLINE_'))
    );

    return logs.map((l) => ({
      timestamp: l.timestamp,
      userEmail: l.userEmail,
      userRole: l.userRole,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      details: typeof l.details === 'object' ? JSON.stringify(l.details) : String(l.details || ''),
    }));
  }

  // --------------------------------------------------
  // CSV Export Utility (Strict Tenant Isolation)
  // --------------------------------------------------
  static exportToCsv(
    reportTitle: string,
    headers: string[],
    rows: Array<Array<string | number | boolean | null | undefined>>
  ): void {
    const sanitizeCell = (val: string | number | boolean | null | undefined): string => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const headerLine = headers.map(sanitizeCell).join(',');
    const dataLines = rows.map((row) => row.map(sanitizeCell).join(','));
    const csvContent = [headerLine, ...dataLines].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const cleanFilename = reportTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
    link.setAttribute('download', `${cleanFilename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
