import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Receipt } from '../../types';

interface ReceiptModalProps {
  receipt: Receipt | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Official Fee Receipt
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Receipt
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper */}
        <div id="printable-receipt" className="p-8 space-y-6 text-slate-900 dark:text-slate-100">
          {/* School Letterhead Snapshot */}
          <div className="border-b-2 border-slate-200 dark:border-slate-800 pb-5 flex items-start justify-between">
            <div>
              <h2 className="text-xl font-black tracking-tight text-blue-900 dark:text-blue-400 uppercase">
                {receipt.schoolNameSnapshot}
              </h2>
              {receipt.schoolAddressSnapshot && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                  {receipt.schoolAddressSnapshot}
                </p>
              )}
              <div className="flex gap-4 text-[11px] text-slate-500 mt-1">
                {receipt.schoolPhoneSnapshot && <span>Tel: {receipt.schoolPhoneSnapshot}</span>}
                {receipt.schoolEmailSnapshot && <span>Email: {receipt.schoolEmailSnapshot}</span>}
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider border border-emerald-200 dark:border-emerald-800/60">
                Payment Completed
              </span>
              <div className="mt-2 text-xs text-slate-500">
                Receipt Date: <strong className="text-slate-800 dark:text-slate-200">{receipt.receiptDate}</strong>
              </div>
              <div className="text-xs text-slate-500">
                Receipt No: <strong className="text-blue-600 dark:text-blue-400">{receipt.receiptNumber}</strong>
              </div>
            </div>
          </div>

          {/* Student & Payment Metadata Box */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Student Particulars</span>
              <div className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                {receipt.studentNameSnapshot}
              </div>
              <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                Admission No: <span className="font-semibold">{receipt.admissionNumberSnapshot}</span>
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                Class & Section: <span className="font-semibold">{receipt.classNameSnapshot} - {receipt.sectionNameSnapshot}</span>
              </div>
            </div>
            <div className="border-l border-slate-200 dark:border-slate-700/60 pl-4">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Transaction Details</span>
              <div className="mt-0.5 text-slate-700 dark:text-slate-300">
                Payment Mode: <strong className="text-slate-900 dark:text-white uppercase">{receipt.paymentMethod.replace('_', ' ')}</strong>
              </div>
              <div className="text-slate-600 dark:text-slate-300 truncate mt-0.5">
                Ref / Txn ID: <span className="font-mono">{receipt.transactionReference}</span>
              </div>
              <div className="text-slate-500 text-[11px] mt-0.5">
                Generated: {new Date(receipt.generatedAt).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-2 font-bold">#</th>
                  <th className="py-2 font-bold">Fee Description</th>
                  <th className="py-2 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {receipt.feeItemsSnapshot.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 text-slate-400 w-8">{idx + 1}</td>
                    <td className="py-2.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.categoryName}
                      </span>
                      {item.description && (
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                      )}
                    </td>
                    <td className="py-2.5 text-right font-medium text-slate-900 dark:text-white">
                      {receipt.currencySymbol}
                      {item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total Amount */}
          <div className="border-t-2 border-slate-900 dark:border-slate-700 pt-4 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Amount Paid
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Immutable Academic Ledger Verified
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {receipt.currencySymbol}
                {receipt.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-500 block uppercase">{receipt.currency}</span>
            </div>
          </div>

          {/* Footer & Signature Stamp */}
          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end text-xs text-slate-400">
            <div>
              <p className="text-[10px]">
                This is an official system-generated financial document.
              </p>
              <p className="text-[10px]">
                No physical signature required. Permanent snapshot ID: {receipt.id}
              </p>
            </div>
            <div className="text-center">
              <div className="w-32 border-b border-dashed border-slate-300 dark:border-slate-600 mb-1" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Accounts Officer
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
