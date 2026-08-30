import React, { useState } from 'react';
import { X, DollarSign, Receipt as ReceiptIcon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { AppUser, Invoice, Receipt } from '../../types';
import { PaymentService } from '../../services/paymentService';
import { useToast } from '../../contexts/ToastContext';

interface OfflinePaymentModalProps {
  user: AppUser;
  invoice: Invoice;
  onClose: () => void;
  onPaymentRecorded: (receipt: Receipt) => void;
}

export const OfflinePaymentModal: React.FC<OfflinePaymentModalProps> = ({
  user,
  invoice,
  onClose,
  onPaymentRecorded,
}) => {
  const { showToast } = useToast();
  const [amount, setAmount] = useState<number>(invoice.balanceAmount);
  const [method, setMethod] = useState<'CASH' | 'CHEQUE' | 'BANK_TRANSFER' | 'OTHER'>('CASH');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [remarks, setRemarks] = useState('Collected at School Bursar Counter');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg(null);

      if (amount <= 0) {
        throw new Error('Payment amount must be greater than zero.');
      }
      if (amount > invoice.balanceAmount + 0.01) {
        throw new Error(
          `Amount (${invoice.currencySymbol}${amount}) exceeds outstanding balance of ${invoice.currencySymbol}${invoice.balanceAmount}.`
        );
      }

      const result = await PaymentService.recordOfflinePayment(user, {
        schoolId: invoice.schoolId,
        studentId: invoice.studentId,
        invoiceId: invoice.id,
        amount: Math.round(amount * 100) / 100,
        paymentMethod: method,
        referenceNumber: referenceNumber.trim() || undefined,
        remarks: remarks.trim() || undefined,
      });

      showToast(`Counter receipt #${result.receipt.receiptNumber} recorded!`, 'success');
      onPaymentRecorded(result.receipt);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record payment.');
      showToast(err.message || 'Payment recording failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Record Counter Fee Payment
              </h3>
              <span className="text-[10px] text-slate-500 block">
                Cash / Cheque / Bank Transfer
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Student & Invoice Context */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Student:</span>
              <span className="font-bold text-slate-900 dark:text-white">{invoice.studentNameSnapshot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice:</span>
              <span className="font-semibold">{invoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Outstanding:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {invoice.currencySymbol}
                {invoice.balanceAmount.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Collected Amount ({invoice.currency}) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 font-bold text-slate-400">
                {invoice.currencySymbol}
              </span>
              <input
                type="number"
                min="1"
                max={invoice.balanceAmount}
                step="1"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Method */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Payment Instrument *
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="CASH">Cash at Counter</option>
              <option value="CHEQUE">Bank Cheque / Demand Draft</option>
              <option value="BANK_TRANSFER">Direct Wire / NEFT / RTGS</option>
              <option value="OTHER">POS Counter Terminal / Other</option>
            </select>
          </div>

          {/* Reference No */}
          {(method === 'CHEQUE' || method === 'BANK_TRANSFER' || method === 'OTHER') && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Cheque / UTR / Reference Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CHQ-992140 or UTR-20260828-984"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200"
              />
            </div>
          )}

          {/* Remarks */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Bursar Remarks / Notes
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ReceiptIcon className="w-4 h-4" />}
              Generate Official Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
