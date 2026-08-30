import React, { useState } from 'react';
import { X, RotateCcw, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { AppUser, PaymentTransaction } from '../../types';
import { PaymentService } from '../../services/paymentService';
import { useToast } from '../../contexts/ToastContext';

interface RefundModalProps {
  user: AppUser;
  payment: PaymentTransaction;
  onClose: () => void;
  onRefundProcessed: () => void;
}

export const RefundModal: React.FC<RefundModalProps> = ({
  user,
  payment,
  onClose,
  onRefundProcessed,
}) => {
  const { showToast } = useToast();
  const [type, setType] = useState<'FULL_REFUND' | 'PARTIAL_REFUND'>('FULL_REFUND');
  const [amount, setAmount] = useState<number>(payment.amount);
  const [reason, setReason] = useState('Duplicate payment / Admission withdrawal adjustment');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg(null);

      if (amount <= 0) throw new Error('Refund amount must be greater than zero.');
      if (amount > payment.amount) {
        throw new Error(`Refund amount cannot exceed original payment amount of ${payment.currency} ${payment.amount}.`);
      }
      if (!reason.trim()) throw new Error('A mandatory audit reason is required to authorize a financial refund.');

      const refund = await PaymentService.processRefund(user, {
        schoolId: payment.schoolId,
        paymentId: payment.id,
        amount: Math.round(amount * 100) / 100,
        reason: reason.trim(),
        type,
      });

      showToast(`Refund #${refund.refundReference} processed and ledger updated!`, 'success');
      onRefundProcessed();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to process refund.');
      showToast(err.message || 'Refund processing error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Process Fee Refund
              </h3>
              <span className="text-[10px] text-slate-500 block">
                Immutable Ledger Debit Reversal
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
              <span className="text-slate-500">Payment Reference:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{payment.paymentReference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Channel / Method:</span>
              <span className="font-semibold uppercase">{payment.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Original Amount:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {payment.currency} {payment.amount.toLocaleString()}
              </span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Refund Scope *
            </label>
            <select
              value={type}
              onChange={(e) => {
                const val = e.target.value as any;
                setType(val);
                if (val === 'FULL_REFUND') setAmount(payment.amount);
              }}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
            >
              <option value="FULL_REFUND">Full Refund (100% Reverse)</option>
              <option value="PARTIAL_REFUND">Partial Refund</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Refund Amount ({payment.currency}) *
            </label>
            <input
              type="number"
              min="1"
              max={payment.amount}
              step="1"
              required
              disabled={type === 'FULL_REFUND'}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold font-mono text-rose-600 disabled:opacity-75"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Mandatory Audit Reason *
            </label>
            <textarea
              rows={3}
              required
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
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
              Authorize & Issue Refund
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
