// ----------------------------------------------------
// Production-Grade Payment & Receipt Service (Module 6)
// ----------------------------------------------------

import {
  AppUser,
  Invoice,
  PaymentTransaction,
  PaymentMethod,
  Receipt,
  RefundRecord,
  FeeLedgerEntry,
  ReceiptItemSnapshot,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';
import { FinancialPermissions } from './financialPermissions';
import {
  PaymentGatewayFactory,
  GatewayWebhookPayload,
  GatewayWebhookResult,
} from './paymentGateway';

export class PaymentService {
  // --------------------------------------------------
  // Online Payment Flow (Step 1: Initiate Order)
  // --------------------------------------------------
  static async initiateOnlinePayment(
    user: AppUser,
    params: {
      schoolId: string;
      studentId: string;
      invoiceId: string;
      amount: number;
      paymentMethod?: PaymentMethod;
    }
  ): Promise<{
    transaction: PaymentTransaction;
    orderId: string;
    clientSecret?: string;
    amount: number;
    currency: string;
    provider: string;
  }> {
    // Validate permission / ownership
    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (student?.id !== params.studentId) {
        throw new Error('Unauthorized: You can only pay your own student fees.');
      }
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const isChild = links.some((l) => l.studentId === params.studentId);
      if (!isChild) {
        throw new Error('Unauthorized: You can only pay fees for your linked children.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.record_payment', params.schoolId);
    }

    const invoice = MockDataStore.getInvoices().find((i) => i.id === params.invoiceId);
    if (!invoice) throw new Error('Invoice not found.');

    if (invoice.status === 'PAID') {
      throw new Error('This invoice has already been fully paid.');
    }
    if (invoice.status === 'VOID' || invoice.status === 'CANCELLED') {
      throw new Error(`Cannot pay an invoice with status '${invoice.status}'.`);
    }
    if (params.amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }
    if (params.amount > invoice.balanceAmount + 0.01) {
      throw new Error(
        `Payment amount (${invoice.currencySymbol}${params.amount}) exceeds outstanding balance (${invoice.currencySymbol}${invoice.balanceAmount}).`
      );
    }

    const gateway = PaymentGatewayFactory.getGateway('SANDBOX');
    const seq = MockDataStore.getPaymentTransactions().filter((p) => p.schoolId === params.schoolId).length + 1;
    const year = new Date().getFullYear();
    const paymentReference = `PAY-${year}-${String(seq).padStart(4, '0')}`;

    // Create Order with Gateway
    const orderResult = await gateway.createOrder({
      schoolId: params.schoolId,
      studentId: params.studentId,
      invoiceId: params.invoiceId,
      amount: params.amount,
      currency: invoice.currency,
      receiptNumber: `REC-${year}-${String(seq).padStart(4, '0')}`,
    });

    if (!orderResult.success) {
      throw new Error(orderResult.errorMessage || 'Failed to create payment gateway order.');
    }

    const transaction: PaymentTransaction = {
      id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      invoiceId: params.invoiceId,
      paymentReference,
      gatewayOrderId: orderResult.orderId,
      amount: params.amount,
      currency: invoice.currency,
      paymentMethod: params.paymentMethod || 'ONLINE_GATEWAY',
      status: 'INITIATED',
      initiatedAt: new Date().toISOString(),
      idempotencyKey: `idemp_${orderResult.orderId}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addPaymentTransaction(transaction);

    await AuditService.logAction(user, 'PAYMENT_INITIATED', 'PaymentTransaction', transaction.id, {
      invoiceId: invoice.id,
      amount: transaction.amount,
      gatewayOrderId: orderResult.orderId,
    });

    return {
      transaction,
      orderId: orderResult.orderId,
      clientSecret: orderResult.clientSecret,
      amount: params.amount,
      currency: invoice.currency,
      provider: orderResult.provider,
    };
  }

  // --------------------------------------------------
  // Online Payment Flow (Step 2: Verify & Process - NEVER TRUST FRONTEND ALONE)
  // --------------------------------------------------
  static async verifyAndProcessOnlinePayment(
    user: AppUser,
    params: {
      schoolId: string;
      invoiceId: string;
      transactionId: string;
      orderId: string;
      gatewayPaymentId: string;
      signature: string;
    }
  ): Promise<{ transaction: PaymentTransaction; receipt: Receipt }> {
    const transaction = MockDataStore.getPaymentTransactions().find((p) => p.id === params.transactionId);
    if (!transaction) {
      throw new Error('Payment transaction not found.');
    }

    // Idempotency: If already verified and marked SUCCESS, return existing receipt without duplicate crediting
    if (transaction.status === 'SUCCESS') {
      const existingReceipt = MockDataStore.getReceipts().find((r) => r.paymentId === transaction.id);
      if (existingReceipt) {
        return { transaction, receipt: existingReceipt };
      }
    }

    const invoice = MockDataStore.getInvoices().find((i) => i.id === params.invoiceId);
    if (!invoice) throw new Error('Invoice not found.');

    const gateway = PaymentGatewayFactory.getGateway('SANDBOX');

    // Strict server-side verification of signature, amount, and order ID
    const verification = await gateway.verifyPayment({
      schoolId: params.schoolId,
      invoiceId: params.invoiceId,
      orderId: params.orderId,
      paymentId: params.gatewayPaymentId,
      signature: params.signature,
      expectedAmount: transaction.amount,
      expectedCurrency: transaction.currency,
    });

    if (!verification.verified) {
      transaction.status = 'FAILED';
      transaction.failureReason = verification.errorMessage || 'Signature or order verification failed.';
      transaction.updatedAt = new Date().toISOString();
      MockDataStore.updatePaymentTransaction(transaction);

      await AuditService.logAction(user, 'PAYMENT_VERIFICATION_FAILED', 'PaymentTransaction', transaction.id, {
        reason: transaction.failureReason,
      });

      throw new Error(`Payment verification failed: ${transaction.failureReason}`);
    }

    // Mark Transaction SUCCESS
    transaction.status = 'SUCCESS';
    transaction.gatewayTransactionId = verification.gatewayTransactionId;
    transaction.verifiedAt = verification.timestamp;
    transaction.updatedAt = new Date().toISOString();
    MockDataStore.updatePaymentTransaction(transaction);

    // Update Invoice balance and status
    invoice.paidAmount += transaction.amount;
    invoice.balanceAmount = Math.max(0, Math.round((invoice.totalAmount - invoice.paidAmount) * 100) / 100);
    invoice.status = invoice.balanceAmount <= 0 ? 'PAID' : 'PARTIALLY_PAID';
    invoice.updatedAt = new Date().toISOString();
    MockDataStore.updateInvoice(invoice);

    // Authoritative Financial Ledger Entry (Append-Only)
    const ledgerEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: invoice.schoolId,
      studentId: invoice.studentId,
      academicYearId: invoice.academicYearId,
      invoiceId: invoice.id,
      paymentId: transaction.id,
      entryType: 'PAYMENT',
      amount: transaction.amount,
      direction: 'CREDIT',
      description: `Online Payment Verified (${transaction.paymentReference})`,
      referenceId: transaction.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(ledgerEntry);

    // Generate Immutable Official Receipt with snapshots
    const receipt = await this.generateReceiptRecord(user, invoice, transaction);

    await AuditService.logAction(user, 'PAYMENT_VERIFIED', 'PaymentTransaction', transaction.id, {
      amount: transaction.amount,
      receiptNumber: receipt.receiptNumber,
      invoiceNumber: invoice.invoiceNumber,
    });

    return { transaction, receipt };
  }

  // --------------------------------------------------
  // Webhook Handler with Strict Idempotency
  // --------------------------------------------------
  static async handleWebhook(
    payload: GatewayWebhookPayload,
    signature: string
  ): Promise<GatewayWebhookResult> {
    const gateway = PaymentGatewayFactory.getGateway('SANDBOX');
    const result = await gateway.handleWebhook(payload, signature);

    if (!result.handled || result.isDuplicate) {
      return result;
    }

    if (payload.eventType === 'payment.captured') {
      const transaction = MockDataStore.getPaymentTransactions().find(
        (p) => p.gatewayOrderId === payload.orderId || p.paymentReference === payload.paymentId
      );

      if (transaction && transaction.status !== 'SUCCESS') {
        transaction.status = 'SUCCESS';
        transaction.gatewayTransactionId = payload.paymentId;
        transaction.verifiedAt = new Date().toISOString();
        transaction.updatedAt = new Date().toISOString();
        MockDataStore.updatePaymentTransaction(transaction);

        const invoice = MockDataStore.getInvoices().find((i) => i.id === payload.invoiceId);
        if (invoice) {
          invoice.paidAmount += payload.amount;
          invoice.balanceAmount = Math.max(0, invoice.totalAmount - invoice.paidAmount);
          invoice.status = invoice.balanceAmount <= 0 ? 'PAID' : 'PARTIALLY_PAID';
          MockDataStore.updateInvoice(invoice);

          // Ledger Entry
          const ledgerEntry: FeeLedgerEntry = {
            id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            schoolId: invoice.schoolId,
            studentId: invoice.studentId,
            academicYearId: invoice.academicYearId,
            invoiceId: invoice.id,
            paymentId: transaction.id,
            entryType: 'PAYMENT',
            amount: payload.amount,
            direction: 'CREDIT',
            description: `Gateway Webhook Captured (${payload.paymentId})`,
            referenceId: payload.eventId,
            createdAt: new Date().toISOString(),
            createdBy: 'webhook_worker',
          };
          MockDataStore.addFeeLedgerEntry(ledgerEntry);
        }
      }
    }

    return result;
  }

  // --------------------------------------------------
  // Offline Payments (Cash / Cheque / Wire at Counter)
  // --------------------------------------------------
  static async recordOfflinePayment(
    user: AppUser,
    params: {
      schoolId: string;
      studentId: string;
      invoiceId: string;
      amount: number;
      paymentMethod: 'CASH' | 'CHEQUE' | 'BANK_TRANSFER' | 'OTHER';
      referenceNumber?: string;
      remarks?: string;
      receivedAt?: string;
    }
  ): Promise<{ transaction: PaymentTransaction; receipt: Receipt }> {
    // Only authorized staff (Accountant or School Admin) can record counter payments
    FinancialPermissions.enforce(user, 'fees.record_payment', params.schoolId);

    const invoice = MockDataStore.getInvoices().find((i) => i.id === params.invoiceId);
    if (!invoice) throw new Error('Invoice not found.');

    if (invoice.status === 'PAID') {
      throw new Error('This invoice is already fully paid.');
    }
    if (invoice.status === 'VOID' || invoice.status === 'CANCELLED') {
      throw new Error(`Cannot record payment on a ${invoice.status} invoice.`);
    }
    if (params.amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }
    if (params.amount > invoice.balanceAmount + 0.01) {
      throw new Error(
        `Amount (${invoice.currencySymbol}${params.amount}) exceeds outstanding balance (${invoice.currencySymbol}${invoice.balanceAmount}).`
      );
    }

    const seq = MockDataStore.getPaymentTransactions().filter((p) => p.schoolId === params.schoolId).length + 1;
    const year = new Date().getFullYear();
    const paymentReference = `PAY-OFF-${year}-${String(seq).padStart(4, '0')}`;

    const transaction: PaymentTransaction = {
      id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: params.studentId,
      invoiceId: params.invoiceId,
      paymentReference,
      amount: params.amount,
      currency: invoice.currency,
      paymentMethod: params.paymentMethod,
      status: 'SUCCESS',
      initiatedAt: params.receivedAt || new Date().toISOString(),
      verifiedAt: params.receivedAt || new Date().toISOString(),
      receivedBy: user.uid,
      chequeOrRefNumber: params.referenceNumber,
      offlineNotes: params.remarks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addPaymentTransaction(transaction);

    // Update invoice balance
    invoice.paidAmount += params.amount;
    invoice.balanceAmount = Math.max(0, Math.round((invoice.totalAmount - invoice.paidAmount) * 100) / 100);
    invoice.status = invoice.balanceAmount <= 0 ? 'PAID' : 'PARTIALLY_PAID';
    invoice.updatedAt = new Date().toISOString();
    MockDataStore.updateInvoice(invoice);

    // Ledger Entry (Authoritative)
    const ledgerEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: invoice.schoolId,
      studentId: invoice.studentId,
      academicYearId: invoice.academicYearId,
      invoiceId: invoice.id,
      paymentId: transaction.id,
      entryType: 'PAYMENT',
      amount: params.amount,
      direction: 'CREDIT',
      description: `Counter ${params.paymentMethod} Receipt (${transaction.paymentReference})`,
      referenceId: transaction.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(ledgerEntry);

    // Generate Official Immutable Receipt
    const receipt = await this.generateReceiptRecord(user, invoice, transaction);

    await AuditService.logAction(user, 'OFFLINE_PAYMENT_RECORDED', 'PaymentTransaction', transaction.id, {
      paymentReference: transaction.paymentReference,
      amount: transaction.amount,
      paymentMethod: transaction.paymentMethod,
      receiptNumber: receipt.receiptNumber,
    });

    return { transaction, receipt };
  }

  // --------------------------------------------------
  // Refunds Flow (Full or Partial, Ledger Reversal)
  // --------------------------------------------------
  static async processRefund(
    user: AppUser,
    params: {
      schoolId: string;
      paymentId: string;
      amount: number;
      reason: string;
      type: 'FULL_REFUND' | 'PARTIAL_REFUND';
    }
  ): Promise<RefundRecord> {
    FinancialPermissions.enforce(user, 'fees.process_refund', params.schoolId);

    const payment = MockDataStore.getPaymentTransactions().find((p) => p.id === params.paymentId);
    if (!payment) throw new Error('Original payment transaction not found.');
    if (payment.status !== 'SUCCESS' && payment.status !== 'PARTIALLY_REFUNDED') {
      throw new Error('Only successful payments can be refunded.');
    }

    if (params.amount <= 0) {
      throw new Error('Refund amount must be greater than zero.');
    }

    // Check prior refunds
    const existingRefunds = MockDataStore.getRefundRecords().filter(
      (r) => r.originalPaymentId === payment.id && r.status === 'COMPLETED'
    );
    const priorRefundTotal = existingRefunds.reduce((sum, r) => sum + r.amount, 0);

    if (params.amount + priorRefundTotal > payment.amount) {
      throw new Error(
        `Refund request (${payment.currency} ${params.amount}) exceeds refundable balance (${payment.currency} ${payment.amount - priorRefundTotal}).`
      );
    }

    const invoice = MockDataStore.getInvoices().find((i) => i.id === payment.invoiceId);
    if (!invoice) throw new Error('Linked invoice not found.');

    let gatewayRefundId: string | undefined;
    if (payment.paymentMethod === 'ONLINE_GATEWAY' && payment.gatewayTransactionId) {
      const gateway = PaymentGatewayFactory.getGateway('SANDBOX');
      const gwResult = await gateway.refundPayment({
        schoolId: params.schoolId,
        paymentId: payment.id,
        gatewayTransactionId: payment.gatewayTransactionId,
        amount: params.amount,
        currency: payment.currency,
        reason: params.reason,
      });
      if (!gwResult.success) {
        throw new Error(gwResult.errorMessage || 'Payment gateway declined the refund.');
      }
      gatewayRefundId = gwResult.gatewayRefundId;
    }

    const seq = MockDataStore.getRefundRecords().filter((r) => r.schoolId === params.schoolId).length + 1;
    const refundRecord: RefundRecord = {
      id: `ref_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: params.schoolId,
      studentId: payment.studentId,
      invoiceId: payment.invoiceId,
      originalPaymentId: payment.id,
      refundReference: `REF-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`,
      gatewayRefundId,
      amount: params.amount,
      type: params.type,
      reason: params.reason,
      approvedBy: user.uid,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };

    MockDataStore.addRefundRecord(refundRecord);

    // Update payment status
    const totalRefundedNow = priorRefundTotal + params.amount;
    payment.status = totalRefundedNow >= payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    payment.updatedAt = new Date().toISOString();
    MockDataStore.updatePaymentTransaction(payment);

    // Update invoice balance (Refund restores the payable balance)
    invoice.paidAmount = Math.max(0, invoice.paidAmount - params.amount);
    invoice.balanceAmount = Math.min(invoice.totalAmount, invoice.balanceAmount + params.amount);
    invoice.status = invoice.balanceAmount > 0 ? (invoice.paidAmount > 0 ? 'PARTIALLY_PAID' : 'ISSUED') : 'PAID';
    invoice.updatedAt = new Date().toISOString();
    MockDataStore.updateInvoice(invoice);

    // Authoritative Ledger Entry (Append-Only Reversal)
    const ledgerEntry: FeeLedgerEntry = {
      id: `ledg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: invoice.schoolId,
      studentId: invoice.studentId,
      academicYearId: invoice.academicYearId,
      invoiceId: invoice.id,
      paymentId: payment.id,
      entryType: 'REFUND',
      amount: params.amount,
      direction: 'DEBIT', // Restores debit (student balance increased or credit reversed)
      description: `Official Refund (${refundRecord.refundReference}): ${params.reason}`,
      referenceId: refundRecord.id,
      createdAt: new Date().toISOString(),
      createdBy: user.uid,
    };
    MockDataStore.addFeeLedgerEntry(ledgerEntry);

    await AuditService.logAction(user, 'REFUND_PROCESSED', 'RefundRecord', refundRecord.id, {
      refundReference: refundRecord.refundReference,
      amount: refundRecord.amount,
      reason: refundRecord.reason,
      paymentId: payment.id,
    });

    return refundRecord;
  }

  // --------------------------------------------------
  // Receipts Management & Immutable Snapshots
  // --------------------------------------------------
  static async getReceipts(
    user: AppUser,
    schoolId: string,
    filters?: { studentId?: string; invoiceId?: string; paymentId?: string }
  ): Promise<Receipt[]> {
    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (!student) return [];
      filters = { ...filters, studentId: student.id };
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const childIds = new Set(links.map((l) => l.studentId));
      if (filters?.studentId && !childIds.has(filters.studentId)) {
        throw new Error('Unauthorized: You cannot access receipts of other students.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', schoolId);
    }

    let list = MockDataStore.getReceipts().filter((r) => r.schoolId === schoolId);
    if (filters?.studentId) list = list.filter((r) => r.studentId === filters.studentId);
    if (filters?.invoiceId) list = list.filter((r) => r.invoiceId === filters.invoiceId);
    if (filters?.paymentId) list = list.filter((r) => r.paymentId === filters.paymentId);

    return list.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
  }

  static async getReceiptById(user: AppUser, receiptId: string): Promise<Receipt | undefined> {
    const receipt = MockDataStore.getReceipts().find((r) => r.id === receiptId);
    if (!receipt) return undefined;

    if (user.role === 'STUDENT') {
      const student = MockDataStore.getStudents().find((s) => s.userId === user.uid);
      if (student?.id !== receipt.studentId) {
        throw new Error('Unauthorized: You cannot access receipts of another student.');
      }
    } else if (user.role === 'PARENT') {
      const links = MockDataStore.getStudentParentRelations().filter((r) => r.parentId === user.uid);
      const isChild = links.some((l) => l.studentId === receipt.studentId);
      if (!isChild) {
        throw new Error('Unauthorized: You can only view receipts of your linked children.');
      }
    } else {
      FinancialPermissions.enforce(user, 'fees.read', receipt.schoolId);
    }

    return receipt;
  }

  /**
   * Helper: Builds immutable receipt record with permanent historical snapshots
   */
  private static async generateReceiptRecord(
    user: AppUser,
    invoice: Invoice,
    transaction: PaymentTransaction
  ): Promise<Receipt> {
    const school = MockDataStore.getSchools().find((s) => s.id === invoice.schoolId);
    const student = MockDataStore.getStudents().find((s) => s.id === invoice.studentId);
    const lineItems = MockDataStore.getInvoiceLineItems().filter((item) => item.invoiceId === invoice.id);

    const feeItemsSnapshot: ReceiptItemSnapshot[] =
      lineItems.length > 0
        ? lineItems.map((item) => ({
            categoryName: item.feeCategoryNameSnapshot,
            amount: item.totalAmount,
            description: item.description,
          }))
        : [{ categoryName: invoice.title, amount: transaction.amount }];

    const seq = MockDataStore.getReceipts().filter((r) => r.schoolId === invoice.schoolId).length + 1;
    const year = new Date().getFullYear();
    const receiptNumber = `REC-${year}-${String(seq).padStart(4, '0')}`;

    const receipt: Receipt = {
      id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: invoice.schoolId,
      studentId: invoice.studentId,
      invoiceId: invoice.id,
      paymentId: transaction.id,
      receiptNumber,
      receiptDate: new Date().toISOString().split('T')[0],
      amount: transaction.amount,
      currency: invoice.currency,
      currencySymbol: invoice.currencySymbol,
      paymentMethod: transaction.paymentMethod,
      transactionReference: transaction.paymentReference,
      // Permanent historical snapshots
      studentNameSnapshot: student?.fullName || invoice.studentNameSnapshot,
      admissionNumberSnapshot: student?.admissionNumber || invoice.admissionNumberSnapshot,
      classNameSnapshot: student?.className || invoice.classNameSnapshot,
      sectionNameSnapshot: student?.sectionName || invoice.sectionNameSnapshot,
      schoolNameSnapshot: school?.name || invoice.schoolNameSnapshot,
      schoolLogoUrlSnapshot: school?.logoUrl,
      schoolAddressSnapshot: school ? `${school.address}, ${school.city}, ${school.state} ${school.postalCode}` : undefined,
      schoolPhoneSnapshot: school?.phone,
      schoolEmailSnapshot: school?.email,
      feeItemsSnapshot,
      generatedAt: new Date().toISOString(),
      generatedBy: user.uid,
    };

    MockDataStore.addReceipt(receipt);
    return receipt;
  }
}
