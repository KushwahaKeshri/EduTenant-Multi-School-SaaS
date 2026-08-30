// ----------------------------------------------------
// Centralized Fee Calculation Service (Module 6)
// ----------------------------------------------------

import {
  FeeLedgerEntry,
  Invoice,
  LateFeePolicy,
  School,
  Installment,
} from '../types';

export interface ReconciledBalance {
  totalCharges: number;
  totalDiscounts: number;
  totalScholarships: number;
  totalLateFees: number;
  totalPayments: number;
  totalWaivers: number;
  totalAdjustmentsDebit: number;
  totalAdjustmentsCredit: number;
  totalRefunds: number;
  outstandingBalance: number;
}

export class FeeCalculationService {
  /**
   * Authoritative balance calculation derived directly from ledger entries.
   *
   * Formula:
   * Total Charges
   * - Discounts
   * - Scholarships
   * + Late Fees
   * - Payments
   * - Approved Waivers
   * +/- Adjustments
   * + Refunds (refund restores debit / reverses credit)
   * = Outstanding Balance
   */
  static calculateBalanceFromLedger(entries: FeeLedgerEntry[]): ReconciledBalance {
    let totalCharges = 0;
    let totalDiscounts = 0;
    let totalScholarships = 0;
    let totalLateFees = 0;
    let totalPayments = 0;
    let totalWaivers = 0;
    let totalAdjustmentsDebit = 0;
    let totalAdjustmentsCredit = 0;
    let totalRefunds = 0;

    for (const entry of entries) {
      const amt = Number(entry.amount) || 0;
      switch (entry.entryType) {
        case 'CHARGE':
          totalCharges += amt;
          break;
        case 'DISCOUNT':
          totalDiscounts += amt;
          break;
        case 'SCHOLARSHIP':
          totalScholarships += amt;
          break;
        case 'LATE_FEE':
          totalLateFees += amt;
          break;
        case 'PAYMENT':
          totalPayments += amt;
          break;
        case 'WAIVER':
          totalWaivers += amt;
          break;
        case 'ADJUSTMENT':
        case 'REVERSAL':
          if (entry.direction === 'DEBIT') {
            totalAdjustmentsDebit += amt;
          } else {
            totalAdjustmentsCredit += amt;
          }
          break;
        case 'REFUND':
          // A refund reverses a previous payment credit, thereby increasing outstanding balance
          totalRefunds += amt;
          break;
      }
    }

    const outstandingBalance =
      totalCharges -
      totalDiscounts -
      totalScholarships +
      totalLateFees -
      totalPayments -
      totalWaivers +
      totalAdjustmentsDebit -
      totalAdjustmentsCredit +
      totalRefunds;

    return {
      totalCharges,
      totalDiscounts,
      totalScholarships,
      totalLateFees,
      totalPayments,
      totalWaivers,
      totalAdjustmentsDebit,
      totalAdjustmentsCredit,
      totalRefunds,
      outstandingBalance: Math.max(0, Math.round(outstandingBalance * 100) / 100),
    };
  }

  /**
   * Calculate late fee applicable to an invoice based on active policy
   */
  static calculateLateFee(
    invoice: Invoice,
    policy?: LateFeePolicy | null,
    currentDateStr?: string
  ): number {
    if (!policy || !policy.isActive || invoice.balanceAmount <= 0) {
      return 0;
    }

    const today = currentDateStr ? new Date(currentDateStr) : new Date();
    const dueDate = new Date(invoice.dueDate);

    // Add grace period days
    const graceDate = new Date(dueDate);
    graceDate.setDate(graceDate.getDate() + (policy.gracePeriodDays || 0));

    // If still within grace period, no late fee
    if (today <= graceDate) {
      return 0;
    }

    const diffTime = today.getTime() - graceDate.getTime();
    const overdueDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    let calculatedFee = 0;
    if (policy.type === 'PER_DAY') {
      calculatedFee = overdueDays * policy.value;
    } else if (policy.type === 'FIXED_AMOUNT') {
      calculatedFee = policy.value;
    } else if (policy.type === 'PERCENTAGE') {
      calculatedFee = (invoice.balanceAmount * policy.value) / 100;
    }

    if (policy.maximumCap && policy.maximumCap > 0 && calculatedFee > policy.maximumCap) {
      calculatedFee = policy.maximumCap;
    }

    return Math.round(calculatedFee * 100) / 100;
  }

  /**
   * Generate installment plan for an invoice
   */
  static generateInstallments(
    invoiceId: string,
    totalAmount: number,
    installmentsCount: number,
    firstDueDateStr: string
  ): Installment[] {
    if (installmentsCount <= 1) {
      return [
        {
          id: `inst_${invoiceId}_1`,
          invoiceId,
          installmentNumber: 1,
          dueDate: firstDueDateStr,
          amount: totalAmount,
          paidAmount: 0,
          status: 'PENDING',
        },
      ];
    }

    const baseAmount = Math.floor((totalAmount / installmentsCount) * 100) / 100;
    const remainder = Math.round((totalAmount - baseAmount * installmentsCount) * 100) / 100;

    const startDate = new Date(firstDueDateStr);
    const installments: Installment[] = [];

    for (let i = 0; i < installmentsCount; i++) {
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i * (12 / installmentsCount));

      // Add remainder to the last installment
      const amount = i === installmentsCount - 1 ? baseAmount + remainder : baseAmount;

      installments.push({
        id: `inst_${invoiceId}_${i + 1}`,
        invoiceId,
        installmentNumber: i + 1,
        dueDate: dueDate.toISOString().split('T')[0],
        amount: Math.round(amount * 100) / 100,
        paidAmount: 0,
        status: 'PENDING',
      });
    }

    return installments;
  }

  /**
   * Standard currency formatter that respects school currency configurations
   */
  static formatCurrency(
    amount: number | undefined | null,
    schoolOrCurrency?: Partial<School> | string,
    overrideSymbol?: string
  ): string {
    const val = Number(amount) || 0;
    let symbol = overrideSymbol || '₹';
    let decimals = 2;

    if (typeof schoolOrCurrency === 'string') {
      if (schoolOrCurrency === 'USD') symbol = '$';
      else if (schoolOrCurrency === 'EUR') symbol = '€';
      else if (schoolOrCurrency === 'GBP') symbol = '£';
      else if (schoolOrCurrency === 'INR') symbol = '₹';
    } else if (schoolOrCurrency) {
      if (schoolOrCurrency.currencySymbol) {
        symbol = schoolOrCurrency.currencySymbol;
      } else if (schoolOrCurrency.currency === 'USD') {
        symbol = '$';
      } else if (schoolOrCurrency.currency === 'EUR') {
        symbol = '€';
      } else if (schoolOrCurrency.currency === 'GBP') {
        symbol = '£';
      } else if (schoolOrCurrency.currency === 'INR') {
        symbol = '₹';
      }
      if (schoolOrCurrency.decimalPlaces !== undefined) {
        decimals = schoolOrCurrency.decimalPlaces;
      }
    }

    const formattedNumber = val.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    return `${symbol}${formattedNumber}`;
  }
}
