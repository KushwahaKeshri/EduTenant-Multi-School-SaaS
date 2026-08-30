import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Receipt as ReceiptIcon,
  Calendar,
  FileText,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { usePortal } from '../../contexts/PortalContext';
import { MockDataStore } from '../../services/mockDataStore';
import { InvoiceService } from '../../services/invoiceService';
import { FinancialReportService } from '../../services/financialReportService';
import { Invoice, Receipt } from '../../types';
import { ReceiptModal } from '../../components/fees/ReceiptModal';
import { OnlinePaymentModal } from '../../components/fees/OnlinePaymentModal';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';

export const StudentFeesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { activeStudent } = usePortal();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [invoiceToPay, setInvoiceToPay] = useState<Invoice | null>(null);
  const [ledgerReport, setLedgerReport] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'invoices' | 'receipts' | 'statement'>('invoices');

  const student = activeStudent || MockDataStore.getStudents().find((s) => s.userId === currentUser?.uid) || MockDataStore.getStudents()[0];
  const schoolId = student?.schoolId || activeSchool?.id || 'school_greenwood';
  const currencySymbol = activeSchool?.currencySymbol || '$';

  const loadData = async () => {
    if (!currentUser || !student) return;
    try {
      const invs = await InvoiceService.getInvoices(currentUser, schoolId, { studentId: student.id });
      const recs = MockDataStore.getReceipts().filter((r) => r.studentId === student.id);
      const report = await FinancialReportService.getStudentLedgerReport(currentUser, schoolId, student.id);

      setInvoices(invs);
      setReceipts(recs);
      setLedgerReport(report);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser, student?.id, schoolId]);

  const totalOutstanding = invoices.reduce((sum, i) => (i.status !== 'VOID' ? sum + i.balanceAmount : sum), 0);
  const totalPaid = invoices.reduce((sum, i) => sum + i.paidAmount, 0);

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      {/* Header */}
      <div>
        <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
          Student Financial Center
        </span>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
          My Academic Fees & Payments
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review academic fee dues, download verifiable receipts, and securely settle balances online.
        </p>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Current Outstanding Balance
          </span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 font-mono">
            {currencySymbol}
            {totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {totalOutstanding > 0 ? 'Pending payment settlement' : 'All session dues cleared'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Fees Paid
          </span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {currencySymbol}
            {totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3 h-3" /> Reconciled with school accounts ledger
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Student Profile Snapshot
          </span>
          <div className="text-base font-bold text-slate-900 dark:text-white mt-1 truncate">
            {student?.fullName}
          </div>
          <span className="text-[11px] text-slate-500 block">
            Roll: {student?.rollNumber} • Adm: {student?.admissionNumber} • {student?.className}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
            activeTab === 'invoices'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Invoices ({invoices.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('receipts')}
          className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
            activeTab === 'receipts'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ReceiptIcon className="w-3.5 h-3.5" />
          <span>Receipts ({receipts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('statement')}
          className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
            activeTab === 'statement'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Academic Ledger Statement</span>
        </button>
      </div>

      {/* TAB 1: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {invoices.map((inv) => {
            const isOverdue = inv.status === 'OVERDUE';
            const isPaid = inv.status === 'PAID';
            return (
              <div
                key={inv.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {inv.invoiceNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                            : isOverdue
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400'
                        }`}
                      >
                        {inv.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">{inv.title}</h3>
                    <div className="flex gap-4 text-xs text-slate-500 mt-1">
                      <span>Issue Date: {inv.issueDate}</span>
                      <span className={isOverdue ? 'text-rose-600 font-semibold' : ''}>
                        Due Date: {inv.dueDate}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">
                        Balance Due
                      </span>
                      <span className="text-xl font-black font-mono text-blue-600 dark:text-blue-400">
                        {inv.currencySymbol}
                        {inv.balanceAmount.toLocaleString()}
                      </span>
                    </div>

                    {!isPaid && (
                      <button
                        onClick={() => setInvoiceToPay(inv)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Pay Online Now
                      </button>
                    )}
                  </div>
                </div>

                {/* Breakdown Summary */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Subtotal</span>
                    <span className="font-semibold font-mono">
                      {inv.currencySymbol}{inv.subtotal.toLocaleString()}
                    </span>
                  </div>
                  {inv.discountAmount > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 block">Concession / Discount</span>
                      <span className="font-semibold font-mono text-emerald-600">
                        -{inv.currencySymbol}{inv.discountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {inv.lateFeeAmount > 0 && (
                    <div>
                      <span className="text-[10px] text-slate-400 block">Late Fee Penalty</span>
                      <span className="font-semibold font-mono text-rose-600">
                        +{inv.currencySymbol}{inv.lateFeeAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] text-slate-400 block">Total Paid So Far</span>
                    <span className="font-semibold font-mono text-emerald-600">
                      {inv.currencySymbol}{inv.paidAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: RECEIPTS */}
      {activeTab === 'receipts' && (
        <div className="space-y-3">
          {receipts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
              No payments recorded yet. Complete an invoice payment to receive your official immutable receipt.
            </div>
          ) : (
            receipts.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex justify-between items-center text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      {rec.receiptNumber}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{rec.receiptDate}</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                    Paid via <strong className="uppercase">{rec.paymentMethod.replace('_', ' ')}</strong> (Ref: {rec.transactionReference})
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-emerald-600 text-sm">
                    {rec.currencySymbol}{rec.amount.toLocaleString()}
                  </span>
                  <button
                    onClick={() => setSelectedReceipt(rec)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> View / Print
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: STATEMENT */}
      {activeTab === 'statement' && ledgerReport && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                <th className="py-3 px-4 font-bold">Date</th>
                <th className="py-3 px-4 font-bold">Transaction</th>
                <th className="py-3 px-4 font-bold text-right">Debit (+)</th>
                <th className="py-3 px-4 font-bold text-right">Credit (-)</th>
                <th className="py-3 px-4 font-bold text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {ledgerReport.entries.map((e: any) => (
                <tr key={e.id}>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                    {new Date(e.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {e.description}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-600">
                    {e.direction === 'DEBIT' ? `${currencySymbol}${e.amount.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600">
                    {e.direction === 'CREDIT' ? `${currencySymbol}${e.amount.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-black text-slate-900 dark:text-white">
                    {currencySymbol}{e.runningBalance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {selectedReceipt && (
        <ReceiptModal receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}

      {invoiceToPay && currentUser && (
        <OnlinePaymentModal
          user={currentUser}
          invoice={invoiceToPay}
          onClose={() => setInvoiceToPay(null)}
          onPaymentSuccess={(rec) => {
            setSelectedReceipt(rec);
            loadData();
          }}
        />
      )}
    </div>
  );
};
