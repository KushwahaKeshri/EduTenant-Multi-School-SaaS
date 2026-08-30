import React, { useState } from 'react';
import { X, Scale, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { AppUser, Invoice, FinancialAdjustmentType, LedgerDirection } from '../../types';
import { FeeService } from '../../services/feeService';
import { useToast } from '../../contexts/ToastContext';

interface AdjustWaiverModalProps {
  user: AppUser;
  invoice: Invoice;
  onClose: () => void;
  onAdjustmentApplied: () => void;
}

export const AdjustWaiverModal: React.FC<AdjustWaiverModalProps> = ({
  user,
  invoice,
  onClose,
  onAdjustmentApplied,
}) => {
  const { showToast } = useToast();
  const [type, setType] = useState<FinancialAdjustmentType>('WAIVER');
  const [direction, setDirection] = useState<LedgerDirection>('CREDIT');
  const [amount, setAmount] = useState<number>(Math.min(2000, invoice.balanceAmount || 1000));
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg(null);

      if (amount <= 0) throw new Error('Adjustment amount must be greater than zero.');
      if (!reason.trim()) throw new Error('A mandatory justification reason is required for all adjustments.');

      await FeeService.applyAdjustmentOrWaiver(user, {
        schoolId: invoice.schoolId,
        studentId: invoice.studentId,
        invoiceId: invoice.id,
        type,
        amount: Math.round(amount * 100) / 100,
        direction,
        reason: reason.trim(),
      });

      showToast(`Financial ${type} recorded with permanent audit log!`, 'success');
      onAdjustmentApplied();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to apply adjustment.');
      showToast(err.message || 'Adjustment error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Authorize Financial Adjustment / Waiver
              </h3>
              <span className="text-[10px] text-slate-500 block">
                Audited Append-Only Ledger Entry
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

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
              <span className="text-slate-500">Current Outstanding Balance:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {invoice.currencySymbol}
                {invoice.balanceAmount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Adjustment Type *
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const val = e.target.value as FinancialAdjustmentType;
                  setType(val);
                  if (val === 'WAIVER') setDirection('CREDIT');
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                <option value="WAIVER">Fee Waiver</option>
                <option value="ADJUSTMENT">Financial Adjustment</option>
                <option value="REVERSAL">Correction Reversal</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ledger Direction *
              </label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as LedgerDirection)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                <option value="CREDIT">CREDIT (Reduces Dues / Concession)</option>
                <option value="DEBIT">DEBIT (Increases Dues / Additional Charge)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Amount ({invoice.currency}) *
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold font-mono text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mandatory Audit Reason / Resolution *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Approved by Principal due to sibling hardship, or correction of misapplied laboratory charge"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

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
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Authorize Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
