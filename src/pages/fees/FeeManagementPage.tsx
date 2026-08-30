import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Download,
  Receipt as ReceiptIcon,
  ShieldCheck,
  Scale,
  RotateCcw,
  BookOpen,
  Calendar,
  Layers,
  ChevronRight,
  Eye,
  Trash2,
  ExternalLink,
  Percent,
} from 'lucide-react';
import {
  AppUser,
  School,
  Invoice,
  PaymentTransaction,
  Receipt,
  FeeCategory,
  FeeStructure,
  FeeComponent,
  LateFeePolicy,
  LateFeeType,
  Scholarship,
  Discount,
  FeeLedgerEntry,
  FinancialDashboardStats,
} from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { MockDataStore } from '../../services/mockDataStore';
import { FeeService } from '../../services/feeService';
import { InvoiceService } from '../../services/invoiceService';
import { PaymentService } from '../../services/paymentService';
import { FinancialReportService } from '../../services/financialReportService';
import { FeeCalculationService } from '../../services/feeCalculationService';
import { ReceiptModal } from '../../components/fees/ReceiptModal';
import { OnlinePaymentModal } from '../../components/fees/OnlinePaymentModal';
import { OfflinePaymentModal } from '../../components/fees/OfflinePaymentModal';
import { CreateInvoiceModal } from '../../components/fees/CreateInvoiceModal';
import { AdjustWaiverModal } from '../../components/fees/AdjustWaiverModal';
import { RefundModal } from '../../components/fees/RefundModal';
import { useToast } from '../../contexts/ToastContext';

type TabKey =
  | 'overview'
  | 'structures'
  | 'invoices'
  | 'payments'
  | 'ledger'
  | 'policies'
  | 'reports'
  | 'gateway_sandbox';

export const FeeManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const schoolId = activeSchool?.id || 'school_greenwood';
  const currencySymbol = activeSchool?.currencySymbol || '₹';
  const currency = activeSchool?.currency || 'INR';

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [stats, setStats] = useState<FinancialDashboardStats | null>(null);

  // Core Data Lists
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [structures, setStructures] = useState<FeeStructure[]>([]);
  const [lateFeePolicy, setLateFeePolicy] = useState<LateFeePolicy | undefined>();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);

  // Selected entities for Modals
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [invoiceForOnlinePay, setInvoiceForOnlinePay] = useState<Invoice | null>(null);
  const [invoiceForOfflinePay, setInvoiceForOfflinePay] = useState<Invoice | null>(null);
  const [invoiceForAdjustWaiver, setInvoiceForAdjustWaiver] = useState<Invoice | null>(null);
  const [paymentForRefund, setPaymentForRefund] = useState<PaymentTransaction | null>(null);
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false);

  // Invoices Filtering State
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>('ALL');

  // Ledger Tab State
  const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);
  const [selectedLedgerStudentId, setSelectedLedgerStudentId] = useState(students[0]?.id || '');
  const [studentLedgerReport, setStudentLedgerReport] = useState<any>(null);

  // Category & Structure Creation State
  const [newCatName, setNewCatName] = useState('');
  const [newCatCode, setNewCatCode] = useState('');
  const [newCatType, setNewCatType] = useState<any>('TUITION');
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  // Reports Tab State
  const [selectedReportId, setSelectedReportId] = useState<string>('daily');
  const [reportData, setReportData] = useState<any[]>([]);

  // Policy Editor State
  const [policyGraceDays, setPolicyGraceDays] = useState(7);
  const [policyType, setPolicyType] = useState<LateFeeType>('PER_DAY');
  const [policyValue, setPolicyValue] = useState(50);
  const [policyCap, setPolicyCap] = useState(1500);
  const [policyActive, setPolicyActive] = useState(true);

  // Refresh all data
  const loadFinancialData = async () => {
    if (!currentUser) return;
    try {
      const [
        fetchedStats,
        fetchedInvoices,
        fetchedPayments,
        fetchedReceipts,
        fetchedCategories,
        fetchedStructures,
        fetchedPolicy,
        fetchedDiscounts,
        fetchedScholarships,
      ] = await Promise.all([
        FinancialReportService.getDashboardStats(currentUser, schoolId),
        InvoiceService.getInvoices(currentUser, schoolId),
        MockDataStore.getPaymentTransactions().filter((p) => p.schoolId === schoolId),
        MockDataStore.getReceipts().filter((r) => r.schoolId === schoolId),
        FeeService.getCategories(currentUser, schoolId),
        FeeService.getStructures(currentUser, schoolId),
        FeeService.getLateFeePolicy(currentUser, schoolId, 'ay_2025_2026'),
        FeeService.getDiscounts(currentUser, schoolId),
        FeeService.getScholarships(currentUser, schoolId),
      ]);

      setStats(fetchedStats);
      setInvoices(fetchedInvoices);
      setPayments(fetchedPayments);
      setReceipts(fetchedReceipts);
      setCategories(fetchedCategories);
      setStructures(fetchedStructures);
      setLateFeePolicy(fetchedPolicy);
      if (fetchedPolicy) {
        setPolicyGraceDays(fetchedPolicy.gracePeriodDays);
        setPolicyType(fetchedPolicy.type);
        setPolicyValue(fetchedPolicy.value);
        setPolicyCap(fetchedPolicy.maximumCap || 1500);
        setPolicyActive(fetchedPolicy.isActive);
      }
      setDiscounts(fetchedDiscounts);
      setScholarships(fetchedScholarships);
    } catch (err: any) {
      console.error('Failed to load financial data:', err);
    }
  };

  useEffect(() => {
    loadFinancialData();
  }, [schoolId, currentUser]);

  // Load student ledger when selected
  useEffect(() => {
    if (selectedLedgerStudentId && currentUser) {
      FinancialReportService.getStudentLedgerReport(currentUser, schoolId, selectedLedgerStudentId)
        .then(setStudentLedgerReport)
        .catch(console.error);
    }
  }, [selectedLedgerStudentId, currentUser, schoolId]);

  // Load selected report
  useEffect(() => {
    if (!currentUser) return;
    const fetchReport = async () => {
      let data: any[] = [];
      switch (selectedReportId) {
        case 'daily':
          data = await FinancialReportService.getDailyCollectionReport(currentUser, schoolId);
          break;
        case 'monthly':
          data = await FinancialReportService.getMonthlyCollectionReport(currentUser, schoolId);
          break;
        case 'classwise':
          data = await FinancialReportService.getClassWiseCollectionReport(currentUser, schoolId);
          break;
        case 'categories':
          data = await FinancialReportService.getFeeCategoryReport(currentUser, schoolId);
          break;
        case 'dues':
          data = await FinancialReportService.getOutstandingDuesReport(currentUser, schoolId);
          break;
        case 'overdue':
          data = await FinancialReportService.getOverdueReport(currentUser, schoolId);
          break;
        case 'methods':
          data = await FinancialReportService.getPaymentMethodReport(currentUser, schoolId);
          break;
        case 'concessions':
          data = await FinancialReportService.getDiscountScholarshipReport(currentUser, schoolId);
          break;
        case 'refunds':
          data = await FinancialReportService.getRefundReport(currentUser, schoolId);
          break;
        case 'accountant':
          data = await FinancialReportService.getAccountantActivityReport(currentUser, schoolId);
          break;
      }
      setReportData(data);
    };
    fetchReport();
  }, [selectedReportId, currentUser, schoolId]);

  // Void Invoice Action
  const handleVoidInvoice = async (invoiceId: string) => {
    const reason = window.prompt('Enter mandatory reason for VOIDING this invoice (this will reverse any ledger debits):');
    if (!reason) return;

    try {
      if (!currentUser) return;
      await InvoiceService.voidInvoice(currentUser, invoiceId, reason);
      showToast('Invoice voided and ledger charge reversed!', 'success');
      loadFinancialData();
    } catch (err: any) {
      showToast(err.message || 'Failed to void invoice', 'error');
    }
  };

  // Create Category Action
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      await FeeService.createCategory(currentUser, {
        schoolId,
        name: newCatName,
        code: newCatCode.toUpperCase(),
        categoryType: newCatType,
        description: `${newCatName} fee head`,
        status: 'ACTIVE',
      });
      showToast(`Fee Category ${newCatName} created!`, 'success');
      setNewCatName('');
      setNewCatCode('');
      setShowCategoryForm(false);
      loadFinancialData();
    } catch (err: any) {
      showToast(err.message || 'Failed to create category', 'error');
    }
  };

  // Save Policy Action
  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      await FeeService.saveLateFeePolicy(currentUser, {
        schoolId,
        academicYearId: 'ay_2025_2026',
        type: policyType,
        value: policyValue,
        gracePeriodDays: policyGraceDays,
        maximumCap: policyCap,
        isActive: policyActive,
      });
      showToast('Late fee policy updated and active!', 'success');
      loadFinancialData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save policy', 'error');
    }
  };

  // CSV Export for Current Report
  const handleExportCsv = () => {
    if (reportData.length === 0) {
      showToast('No report data to export', 'error');
      return;
    }
    const headers = Object.keys(reportData[0]);
    const rows = reportData.map((item) => headers.map((h) => item[h]));
    FinancialReportService.exportToCsv(`EduTenant_${selectedReportId}_Report`, headers, rows);
    showToast('Report exported successfully!', 'success');
  };

  // Filtered Invoices
  const filteredInvoices = invoices.filter((i) => {
    const matchesSearch =
      i.invoiceNumber.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
      i.studentNameSnapshot.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
      i.title.toLowerCase().includes(invoiceSearch.toLowerCase());
    const matchesStatus = invoiceStatusFilter === 'ALL' || i.status === invoiceStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Module 6 Indicator */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
              Module 6 Production Architecture
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              Double-Entry Financial Ledger
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            School Financial & Billing Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage fee categories, student invoices, counter collections, online gateways, append-only ledgers, and audited refunds.
          </p>
        </div>

        {/* Global Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowCreateInvoiceModal(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Generate Invoice
          </button>
          <button
            onClick={() => setActiveTab('gateway_sandbox')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
            Gateway Sandbox
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold custom-scrollbar">
        {[
          { key: 'overview', label: 'Financial Overview & KPIs', icon: TrendingUp },
          { key: 'structures', label: 'Fee Structures & Categories', icon: Layers },
          { key: 'invoices', label: 'Invoices & Billing', icon: FileText },
          { key: 'payments', label: 'Payments & Receipts', icon: ReceiptIcon },
          { key: 'ledger', label: 'Student Financial Ledgers', icon: ShieldCheck },
          { key: 'policies', label: 'Late Fees & Concessions', icon: Percent },
          { key: 'reports', label: '11 Financial Reports & CSV', icon: Download },
          { key: 'gateway_sandbox', label: 'Online Payment Sandbox', icon: CreditCard },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as TabKey)}
              className={`px-3.5 py-2 rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: EXECUTIVE FINANCIAL OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Real Metrics KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Today's Collection
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {currencySymbol}
                {stats?.todayCollection.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                <CheckCircle2 className="w-3 h-3" /> Live Real-Time Gateway & Counter Total
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                This Month's Collection
              </span>
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
                {currencySymbol}
                {stats?.thisMonthCollection.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-1">
                Authoritative reconciled ledger credit
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Outstanding Dues
              </span>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {currencySymbol}
                {stats?.totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-1">
                {stats?.pendingInvoicesCount || 0} pending / partial invoices
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Overdue Amount
              </span>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
                {currencySymbol}
                {stats?.totalOverdueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
              </div>
              <span className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" /> {stats?.overdueInvoicesCount || 0} overdue invoices past due date
              </span>
            </div>
          </div>

          {/* Invoice Pipeline Breakdown Bar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-800 dark:text-slate-200">Invoice Collection Pipeline</span>
              <span className="text-slate-500">
                {stats?.totalInvoicesCount || 0} Invoices Issued in Active Term
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
                <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                  {stats?.paidInvoicesCount || 0}
                </div>
                <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                  Fully Paid
                </span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900">
                <div className="text-lg font-black text-blue-700 dark:text-blue-400">
                  {stats?.partiallyPaidInvoicesCount || 0}
                </div>
                <span className="text-[11px] text-blue-800 dark:text-blue-300 font-semibold">
                  Partially Paid
                </span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900">
                <div className="text-lg font-black text-amber-700 dark:text-amber-400">
                  {stats?.pendingInvoicesCount || 0}
                </div>
                <span className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                  Pending Dues
                </span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900">
                <div className="text-lg font-black text-rose-700 dark:text-rose-400">
                  {stats?.overdueInvoicesCount || 0}
                </div>
                <span className="text-[11px] text-rose-800 dark:text-rose-300 font-semibold">
                  Past Due / Overdue
                </span>
              </div>
            </div>
          </div>

          {/* Fee Category Distribution & Recent Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Revenue Distribution */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Revenue Collection by Fee Category
              </h3>
              <div className="space-y-3">
                {stats?.categoryBreakdown.map((cat) => {
                  const total = cat.collectedAmount + cat.outstandingAmount;
                  const pct = total > 0 ? Math.round((cat.collectedAmount / total) * 100) : 0;
                  return (
                    <div key={cat.categoryId} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold text-slate-800 dark:text-slate-200">
                        <span>{cat.categoryName}</span>
                        <span>
                          {currencySymbol}
                          {cat.collectedAmount.toLocaleString()} / {currencySymbol}
                          {total.toLocaleString()} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Receipts Stream */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recent Verified Receipts
                </h3>
                <button
                  onClick={() => setActiveTab('payments')}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View All ({receipts.length})
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {receipts.slice(0, 5).map((rec) => (
                  <div key={rec.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {rec.studentNameSnapshot}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {rec.receiptNumber} • {rec.paymentMethod.replace('_', ' ')} • {rec.receiptDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                        +{rec.currencySymbol}
                        {rec.amount.toLocaleString()}
                      </span>
                      <button
                        onClick={() => setSelectedReceipt(rec)}
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="View Official Receipt"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: FEE STRUCTURES & CATEGORIES */}
      {/* ========================================================================= */}
      {activeTab === 'structures' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Fee Categories & Heads
              </h2>
              <p className="text-xs text-slate-500">
                Define institutional fee heads (Tuition, Transport, Lab, Hostel, Library) with frequency and currency.
              </p>
            </div>
            <button
              onClick={() => setShowCategoryForm(!showCategoryForm)}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-semibold text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Fee Category
            </button>
          </div>

          {showCategoryForm && (
            <form onSubmit={handleCreateCategory} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science & Robotics Lab"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Unique Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ROBOTICS"
                  value={newCatCode}
                  onChange={(e) => setNewCatCode(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Category Type *
                </label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="TUITION">Tuition</option>
                  <option value="TRANSPORT">Transport</option>
                  <option value="HOSTEL">Hostel</option>
                  <option value="LAB">Laboratory</option>
                  <option value="SPORTS">Sports & Fitness</option>
                  <option value="LIBRARY">Library</option>
                  <option value="EXAMINATION">Examination</option>
                  <option value="ANNUAL">Annual Fee</option>
                  <option value="MISCELLANEOUS">Miscellaneous</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Save Category
                </button>
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(false)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex justify-between items-start"
              >
                <div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {c.code}
                  </span>
                  <div className="font-bold text-slate-900 dark:text-white text-sm mt-1.5">
                    {c.name}
                  </div>
                  <span className="text-[11px] text-slate-500 capitalize">
                    {c.categoryType.toLowerCase()} category
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600">
                  {c.status}
                </span>
              </div>
            ))}
          </div>

          {/* Class-wise Fee Structures */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Class Fee Structures (Academic Year 2025-2026)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {structures.map((s) => {
                const comps = MockDataStore.getFeeComponents().filter((c) => c.feeStructureId === s.id);
                return (
                  <div
                    key={s.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">{s.name}</h3>
                        <span className="text-[11px] text-slate-500">
                          Applicable to: {s.applicableTo} students
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-600">
                        {comps.length} Components
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      {comps.map((comp) => (
                        <div key={comp.id} className="py-2 flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {comp.name}
                            </span>
                            <span className="text-[10px] text-slate-400 block capitalize">
                              {comp.frequency.toLowerCase().replace('_', ' ')} • {comp.isMandatory ? 'Mandatory' : 'Optional'}
                            </span>
                          </div>
                          <span className="font-bold font-mono text-slate-900 dark:text-white">
                            {currencySymbol}
                            {comp.amount.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-bold">Annual Gross Structure Total:</span>
                      <span className="text-base font-black text-blue-600 dark:text-blue-400 font-mono">
                        {currencySymbol}
                        {comps.reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: INVOICES & BILLING REGISTRY */}
      {/* ========================================================================= */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search invoice number, student name, or title..."
                value={invoiceSearch}
                onChange={(e) => setInvoiceSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={invoiceStatusFilter}
                onChange={(e) => setInvoiceStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                <option value="ALL">All Statuses</option>
                <option value="ISSUED">Issued (Pending)</option>
                <option value="PARTIALLY_PAID">Partially Paid</option>
                <option value="PAID">Fully Paid</option>
                <option value="OVERDUE">Overdue</option>
                <option value="VOID">Void</option>
              </select>
            </div>
          </div>

          {/* Invoices Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                    <th className="py-3 px-4 font-bold">Invoice #</th>
                    <th className="py-3 px-4 font-bold">Student & Class</th>
                    <th className="py-3 px-4 font-bold">Issue / Due Date</th>
                    <th className="py-3 px-4 font-bold text-right">Total Billed</th>
                    <th className="py-3 px-4 font-bold text-right">Paid</th>
                    <th className="py-3 px-4 font-bold text-right">Outstanding</th>
                    <th className="py-3 px-4 font-bold text-center">Status</th>
                    <th className="py-3 px-4 font-bold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredInvoices.map((inv) => {
                    const isOverdue = inv.status === 'OVERDUE';
                    const isVoid = inv.status === 'VOID';
                    const isPaid = inv.status === 'PAID';

                    return (
                      <tr key={inv.id} className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/50 ${isVoid ? 'opacity-50' : ''}`}>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-800 dark:text-slate-200 block">
                            {inv.studentNameSnapshot}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {inv.admissionNumberSnapshot} • {inv.classNameSnapshot} - {inv.sectionNameSnapshot}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-slate-700 dark:text-slate-300 block">{inv.issueDate}</span>
                          <span className={`text-[11px] font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>
                            Due: {inv.dueDate}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold">
                          {inv.currencySymbol}
                          {inv.totalAmount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                          {inv.currencySymbol}
                          {inv.paidAmount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-blue-600 dark:text-blue-400">
                          {inv.currencySymbol}
                          {inv.balanceAmount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wider ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                                : isOverdue
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                                : inv.status === 'PARTIALLY_PAID'
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400'
                                : isVoid
                                ? 'bg-slate-100 text-slate-500 line-through dark:bg-slate-800'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                            }`}
                          >
                            {inv.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {!isPaid && !isVoid && (
                              <>
                                <button
                                  onClick={() => setInvoiceForOfflinePay(inv)}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px] hover:bg-emerald-100 flex items-center gap-1"
                                  title="Record Cash / Cheque Counter Payment"
                                >
                                  <DollarSign className="w-3.5 h-3.5" /> Pay
                                </button>
                                <button
                                  onClick={() => setInvoiceForOnlinePay(inv)}
                                  className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold text-[11px] hover:bg-blue-100 flex items-center gap-1"
                                  title="Open Online Gateway Checkout"
                                >
                                  <CreditCard className="w-3.5 h-3.5" /> Online
                                </button>
                                <button
                                  onClick={() => setInvoiceForAdjustWaiver(inv)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Authorize Fee Waiver / Financial Adjustment"
                                >
                                  <Scale className="w-3.5 h-3.5" />
                                </button>
                                {inv.paidAmount === 0 && (
                                  <button
                                    onClick={() => handleVoidInvoice(inv.id)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    title="Void Invoice & Reverse Ledger Debit"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}

                            {isPaid && (
                              <button
                                onClick={() => {
                                  const r = receipts.find((rec) => rec.invoiceId === inv.id);
                                  if (r) setSelectedReceipt(r);
                                  else showToast('Receipt is on file in ledger', 'info');
                                }}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 flex items-center gap-1 font-semibold text-[11px]"
                              >
                                <ReceiptIcon className="w-3.5 h-3.5" /> View Receipt
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PAYMENTS & RECEIPTS */}
      {/* ========================================================================= */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Payment Transactions & Verified Receipts
              </h2>
              <p className="text-xs text-slate-500">
                Immutable financial log of all online and counter transactions with receipt snapshot reconstruction.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                    <th className="py-3 px-4 font-bold">Ref / Txn ID</th>
                    <th className="py-3 px-4 font-bold">Method</th>
                    <th className="py-3 px-4 font-bold">Date & Time</th>
                    <th className="py-3 px-4 font-bold text-right">Amount</th>
                    <th className="py-3 px-4 font-bold text-center">Status</th>
                    <th className="py-3 px-4 font-bold text-center">Receipt / Refund</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {payments.map((p) => {
                    const receipt = receipts.find((r) => r.paymentId === p.id);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900 dark:text-white block">
                            {p.paymentReference}
                          </span>
                          {p.gatewayTransactionId && (
                            <span className="text-[10px] font-mono text-slate-400 truncate block max-w-xs">
                              GW: {p.gatewayTransactionId}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 uppercase">
                            {p.paymentMethod.replace('_', ' ')}
                          </span>
                          {p.chequeOrRefNumber && (
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Ref: {p.chequeOrRefNumber}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(p.initiatedAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                          +{currencySymbol}
                          {p.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wider ${
                              p.status === 'SUCCESS'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                                : p.status === 'REFUNDED'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400 line-through'
                                : p.status === 'PARTIALLY_REFUNDED'
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {p.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            {receipt && (
                              <button
                                onClick={() => setSelectedReceipt(receipt)}
                                className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold text-[11px] flex items-center gap-1"
                              >
                                <ReceiptIcon className="w-3.5 h-3.5" />
                                {receipt.receiptNumber}
                              </button>
                            )}
                            {p.status === 'SUCCESS' && (
                              <button
                                onClick={() => setPaymentForRefund(p)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Process Refund with Ledger Debit"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: STUDENT FINANCIAL LEDGERS */}
      {/* ========================================================================= */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Select Student for Financial Ledger Reconstruction
              </h2>
              <p className="text-xs text-slate-500">
                Authoritative double-entry audit trail. Balance is computed directly from append-only ledger entries.
              </p>
            </div>
            <select
              value={selectedLedgerStudentId}
              onChange={(e) => setSelectedLedgerStudentId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white w-full sm:w-72"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.admissionNumber} — {s.className})
                </option>
              ))}
            </select>
          </div>

          {studentLedgerReport && (
            <div className="space-y-4">
              {/* Reconciliation Mathematical Summary Card */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-blue-50/60 dark:bg-blue-950/30 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/60 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Gross Debits (Charges & Late Fees)</span>
                  <div className="text-base font-black text-slate-900 dark:text-white font-mono mt-0.5">
                    {currencySymbol}
                    {(studentLedgerReport.summary.totalCharges + studentLedgerReport.summary.totalLateFees).toLocaleString()}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Total Credits (Payments)</span>
                  <div className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                    -{currencySymbol}
                    {studentLedgerReport.summary.totalPayments.toLocaleString()}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Discounts / Waivers Applied</span>
                  <div className="text-base font-black text-blue-600 dark:text-blue-400 font-mono mt-0.5">
                    -{currencySymbol}
                    {(studentLedgerReport.summary.totalDiscounts + studentLedgerReport.summary.totalWaivers).toLocaleString()}
                  </div>
                </div>
                <div className="border-l border-blue-200 dark:border-blue-800 pl-3">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Net Authoritative Balance</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
                    {currencySymbol}
                    {studentLedgerReport.summary.authoritativeBalance.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Append-Only Ledger Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                      <th className="py-3 px-4 font-bold">Timestamp</th>
                      <th className="py-3 px-4 font-bold">Entry Type</th>
                      <th className="py-3 px-4 font-bold">Description</th>
                      <th className="py-3 px-4 font-bold text-right">Debit (+)</th>
                      <th className="py-3 px-4 font-bold text-right">Credit (-)</th>
                      <th className="py-3 px-4 font-bold text-right">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {studentLedgerReport.entries.map((entry: any) => {
                      const isDebit = entry.direction === 'DEBIT';
                      return (
                        <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                          <td className="py-2.5 px-4 text-slate-500 font-mono text-[11px]">
                            {new Date(entry.createdAt).toLocaleDateString()} {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {entry.entryType}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                            {entry.description}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-600">
                            {isDebit ? `${currencySymbol}${entry.amount.toLocaleString()}` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600">
                            {!isDebit ? `${currencySymbol}${entry.amount.toLocaleString()}` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-black text-slate-900 dark:text-white">
                            {currencySymbol}
                            {entry.runningBalance.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: LATE FEES & CONCESSIONS */}
      {/* ========================================================================= */}
      {activeTab === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Late Fee Policy Form */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Automated Late Fee Policy
              </h2>
              <p className="text-xs text-slate-500">
                Define automatic overdue fines. Invoices past due date will accumulate penalties up to the designated cap.
              </p>
            </div>

            <form onSubmit={handleSavePolicy} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Grace Period (Days After Due Date)
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={policyGraceDays}
                  onChange={(e) => setPolicyGraceDays(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Calculation Model
                  </label>
                  <select
                    value={policyType}
                    onChange={(e) => setPolicyType(e.target.value as LateFeeType)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                  >
                    <option value="PER_DAY">Daily Accrual (Fixed Amount Per Day)</option>
                    <option value="PERCENTAGE">Percentage Overdue Rate (%)</option>
                    <option value="FIXED_AMOUNT">One-Time Fixed Fine</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Rate Value ({policyType === 'PERCENTAGE' ? '%' : currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={policyValue}
                    onChange={(e) => setPolicyValue(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Maximum Late Fee Cap ({currencySymbol})
                </label>
                <input
                  type="number"
                  min="0"
                  value={policyCap}
                  onChange={(e) => setPolicyCap(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="polActive"
                  checked={policyActive}
                  onChange={(e) => setPolicyActive(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="polActive" className="font-semibold text-slate-800 dark:text-slate-200">
                  Enforce this late fee policy across all active invoices
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
              >
                Save & Apply Policy
              </button>
            </form>
          </div>

          {/* Discounts & Scholarships List */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Approved Scholarships & Concessions
            </h2>
            <div className="space-y-3">
              {scholarships.map((sch) => {
                const stu = students.find((s) => s.id === sch.studentId);
                return (
                  <div
                    key={sch.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        {sch.name}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Beneficiary: {stu?.fullName} ({stu?.admissionNumber})
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{sch.reason}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
                      {sch.type === 'PERCENTAGE' ? `${sch.value}% Waiver` : `${currencySymbol}${sch.value} Off`}
                    </span>
                  </div>
                );
              })}

              {discounts.map((disc) => {
                const stu = students.find((s) => s.id === disc.studentId);
                return (
                  <div
                    key={disc.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        {disc.type} Concession
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Student: {stu?.fullName} ({stu?.admissionNumber})
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{disc.reason}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 font-bold">
                      {currencySymbol}{disc.value} Discount
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: 11 FINANCIAL REPORTS & CSV EXPORT */}
      {/* ========================================================================= */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                School Bursar Financial Intelligence (11 Production Reports)
              </h2>
              <p className="text-xs text-slate-500">
                Audited accounting extracts with tenant-isolated CSV export capabilities.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedReportId}
                onChange={(e) => setSelectedReportId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white flex-1 sm:w-64"
              >
                <option value="daily">1. Daily Collection Report</option>
                <option value="monthly">2. Monthly Collection Report</option>
                <option value="classwise">3. Class-wise Collection Report</option>
                <option value="categories">4. Fee Category Report</option>
                <option value="dues">5. Outstanding Dues Report</option>
                <option value="overdue">6. Overdue / Late Report</option>
                <option value="methods">7. Payment Instrument Breakdown</option>
                <option value="concessions">8. Discount & Scholarship Report</option>
                <option value="refunds">9. Authorized Refund Report</option>
                <option value="accountant">10. Accountant Audit Trail Report</option>
              </select>
              <button
                onClick={handleExportCsv}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Report Data Preview Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/40">
                    {reportData.length > 0 ? (
                      Object.keys(reportData[0]).map((col) => (
                        <th key={col} className="py-3 px-4 font-bold">
                          {col.replace(/([A-Z])/g, ' $1').toUpperCase()}
                        </th>
                      ))
                    ) : (
                      <th className="py-3 px-4">No records found for report</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {reportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      {Object.keys(row).map((col) => (
                        <td key={col} className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                          {typeof row[col] === 'number' ? row[col].toLocaleString() : String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: GATEWAY SANDBOX & VERIFICATION TESTER */}
      {/* ========================================================================= */}
      {activeTab === 'gateway_sandbox' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Payment Gateway & Security Sandbox
              </h2>
              <p className="text-xs text-slate-500">
                Interactive simulator to verify razorpay/stripe server verification, idempotency replay, and fraud detection.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                1. Test Online Checkout Flow
              </h3>
              <p className="text-xs text-slate-500">
                Launches the customer checkout modal on an open invoice, performs cryptographic HMAC signature generation, server verification, and receipt snapshot creation.
              </p>
              <button
                onClick={() => {
                  const openInvoice = invoices.find((i) => i.balanceAmount > 0 && i.status !== 'VOID') || invoices[0];
                  if (openInvoice) setInvoiceForOnlinePay(openInvoice);
                }}
                className="mt-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Launch Sandbox Payment Modal
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                2. Verify Webhook Idempotency
              </h3>
              <p className="text-xs text-slate-500">
                Simulates duplicate webhook callbacks from Razorpay/Stripe to verify that duplicate ledger credits and duplicate receipts are strictly rejected.
              </p>
              <button
                onClick={async () => {
                  const openInvoice = invoices.find((i) => i.balanceAmount > 0) || invoices[0];
                  const testPayload = {
                    eventId: `evt_${Date.now()}`,
                    eventType: 'payment.captured' as const,
                    orderId: 'order_test_sim',
                    paymentId: `pay_sim_${Date.now()}`,
                    amount: 5000,
                    currency: 'INR',
                    schoolId,
                    invoiceId: openInvoice.id,
                    payloadSignature: 'valid_sig',
                    timestamp: new Date().toISOString(),
                  };
                  const res1 = await PaymentService.handleWebhook(testPayload, 'valid_sig');
                  const res2 = await PaymentService.handleWebhook(testPayload, 'valid_sig');
                  showToast(
                    `Webhook Idempotency: Event 1 handled=${res1.handled}, Event 2 isDuplicate=${res2.isDuplicate}`,
                    'success'
                  );
                }}
                className="mt-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Run Idempotency Verification Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedReceipt && (
        <ReceiptModal
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {invoiceForOnlinePay && currentUser && (
        <OnlinePaymentModal
          user={currentUser}
          invoice={invoiceForOnlinePay}
          onClose={() => setInvoiceForOnlinePay(null)}
          onPaymentSuccess={(rec) => {
            setSelectedReceipt(rec);
            loadFinancialData();
          }}
        />
      )}

      {invoiceForOfflinePay && currentUser && (
        <OfflinePaymentModal
          user={currentUser}
          invoice={invoiceForOfflinePay}
          onClose={() => setInvoiceForOfflinePay(null)}
          onPaymentRecorded={(rec) => {
            setSelectedReceipt(rec);
            loadFinancialData();
          }}
        />
      )}

      {invoiceForAdjustWaiver && currentUser && (
        <AdjustWaiverModal
          user={currentUser}
          invoice={invoiceForAdjustWaiver}
          onClose={() => setInvoiceForAdjustWaiver(null)}
          onAdjustmentApplied={loadFinancialData}
        />
      )}

      {paymentForRefund && currentUser && (
        <RefundModal
          user={currentUser}
          payment={paymentForRefund}
          onClose={() => setPaymentForRefund(null)}
          onRefundProcessed={loadFinancialData}
        />
      )}

      {showCreateInvoiceModal && currentUser && (
        <CreateInvoiceModal
          user={currentUser}
          schoolId={schoolId}
          onClose={() => setShowCreateInvoiceModal(false)}
          onInvoiceCreated={loadFinancialData}
        />
      )}
    </div>
  );
};
