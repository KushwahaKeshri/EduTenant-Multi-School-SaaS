import React, { useState } from 'react';
import { X, Plus, Trash2, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { AppUser, FeeCategory, Student, AcademicYear } from '../../types';
import { MockDataStore } from '../../services/mockDataStore';
import { InvoiceService } from '../../services/invoiceService';
import { useToast } from '../../contexts/ToastContext';

interface CreateInvoiceModalProps {
  user: AppUser;
  schoolId: string;
  onClose: () => void;
  onInvoiceCreated: () => void;
}

interface ItemDraft {
  feeCategoryId: string;
  description: string;
  quantity: number;
  unitAmount: number;
  discountAmount: number;
  taxAmount: number;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  user,
  schoolId,
  onClose,
  onInvoiceCreated,
}) => {
  const { showToast } = useToast();
  const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
  const categories = MockDataStore.getFeeCategories().filter((c) => c.schoolId === schoolId);
  const academicYears = MockDataStore.getAcademicYears().filter((y) => y.schoolId === schoolId);

  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [academicYearId, setAcademicYearId] = useState(academicYears[0]?.id || '');
  const [title, setTitle] = useState('Term Fee Invoice');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('Please remit fee before due date to avoid late fee penalties.');

  const [items, setItems] = useState<ItemDraft[]>([
    {
      feeCategoryId: categories[0]?.id || '',
      description: 'Term 1 Tuition Fee',
      quantity: 1,
      unitAmount: 25000,
      discountAmount: 0,
      taxAmount: 0,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        feeCategoryId: categories[0]?.id || '',
        description: '',
        quantity: 1,
        unitAmount: 0,
        discountAmount: 0,
        taxAmount: 0,
      },
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, updates: Partial<ItemDraft>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...updates } : item))
    );
  };

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitAmount, 0);
  const totalDiscount = items.reduce((sum, item) => sum + (item.discountAmount || 0), 0);
  const totalTax = items.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
  const netTotal = Math.max(0, subtotal - totalDiscount + totalTax);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg(null);

      if (!studentId) throw new Error('Please select a student.');
      if (!title.trim()) throw new Error('Please enter an invoice title.');
      if (items.length === 0) throw new Error('Add at least one fee line item.');

      for (const item of items) {
        if (!item.feeCategoryId) throw new Error('All line items must have a valid fee category.');
        if (item.unitAmount < 0) throw new Error('Item amount cannot be negative.');
      }

      await InvoiceService.createInvoice(user, {
        schoolId,
        studentId,
        academicYearId,
        title,
        dueDate,
        notes,
        items,
      });

      showToast('Invoice issued & ledger charged successfully!', 'success');
      onInvoiceCreated();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create invoice.');
      showToast(err.message || 'Invoice generation error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Generate Student Fee Invoice
              </h3>
              <span className="text-[10px] text-slate-500 block">
                Immutable Ledger-Backed Bill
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
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Student & Academic Context */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Student *
              </label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.admissionNumber} — {s.className})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Academic Session *
              </label>
              <select
                value={academicYearId}
                onChange={(e) => setAcademicYearId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {academicYears.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name} {y.isCurrent ? '(Active Session)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Invoice Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q2 Tuition & Lab Fee"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Line Items Builder */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                Invoice Line Items
              </label>
              <button
                type="button"
                onClick={addItem}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Component
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        Fee Category
                      </span>
                      <select
                        value={item.feeCategoryId}
                        onChange={(e) => updateItem(index, { feeCategoryId: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        Item Description / Notes
                      </span>
                      <input
                        type="text"
                        value={item.description}
                        placeholder="e.g. Grade 10 Physics Lab & Consumables"
                        onChange={(e) => updateItem(index, { description: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">Qty</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">Unit Rate</span>
                      <input
                        type="number"
                        min="0"
                        value={item.unitAmount}
                        onChange={(e) => updateItem(index, { unitAmount: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs font-bold"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">Discount</span>
                      <input
                        type="number"
                        min="0"
                        value={item.discountAmount}
                        onChange={(e) => updateItem(index, { discountAmount: Number(e.target.value) })}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
                      />
                    </div>
                    <div className="flex items-end justify-between pt-4">
                      <div className="text-right flex-1 pr-2">
                        <span className="text-[10px] text-slate-400 block">Total</span>
                        <span className="font-bold font-mono text-slate-900 dark:text-white">
                          {(item.quantity * item.unitAmount - item.discountAmount + item.taxAmount).toLocaleString()}
                        </span>
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subtotal & Net Amount Summary */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 text-xs space-y-1.5">
            <div className="flex justify-between text-slate-500">
              <span>Gross Subtotal:</span>
              <span className="font-mono font-semibold">{subtotal.toLocaleString()}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discounts & Concessions:</span>
                <span className="font-mono font-semibold">-{totalDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
              <span>Net Payable Total:</span>
              <span className="text-blue-600 dark:text-blue-400 text-base">
                ₹{netTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Invoice Terms & Instructions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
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
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Issue Invoice & Charge Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
