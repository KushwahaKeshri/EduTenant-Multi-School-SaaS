import React, { useState } from 'react';
import {
  X,
  CreditCard,
  QrCode,
  Building,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import { AppUser, Invoice, PaymentMethod, Receipt } from '../../types';
import { PaymentService } from '../../services/paymentService';
import { generateSandboxSignature } from '../../services/paymentGateway';
import { useToast } from '../../contexts/ToastContext';

interface OnlinePaymentModalProps {
  user: AppUser;
  invoice: Invoice;
  onClose: () => void;
  onPaymentSuccess: (receipt: Receipt) => void;
}

export const OnlinePaymentModal: React.FC<OnlinePaymentModalProps> = ({
  user,
  invoice,
  onClose,
  onPaymentSuccess,
}) => {
  const { showToast } = useToast();
  const [amount, setAmount] = useState<number>(invoice.balanceAmount);
  const [method, setMethod] = useState<PaymentMethod>('ONLINE_GATEWAY');
  const [selectedSubMethod, setSelectedSubMethod] = useState<'CARD' | 'UPI' | 'NET_BANKING'>('UPI');
  const [upiId, setUpiId] = useState('student@oksbi');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'INPUT' | 'PROCESSING' | 'SUCCESS'>('INPUT');
  const [generatedReceipt, setGeneratedReceipt] = useState<Receipt | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePayNow = async (forceTamperedSignature = false) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      setStep('PROCESSING');

      if (amount <= 0) {
        throw new Error('Payment amount must be greater than zero.');
      }
      if (amount > invoice.balanceAmount + 0.01) {
        throw new Error(`Amount exceeds maximum outstanding balance of ${invoice.currencySymbol}${invoice.balanceAmount}.`);
      }

      // Step 1: Initiate order through Payment Service
      const initResult = await PaymentService.initiateOnlinePayment(user, {
        schoolId: invoice.schoolId,
        studentId: invoice.studentId,
        invoiceId: invoice.id,
        amount: Math.round(amount * 100) / 100,
        paymentMethod: method,
      });

      // Step 2: Gateway response simulation with valid or tampered HMAC signature
      const gatewayPaymentId = `pay_gw_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      let signature = generateSandboxSignature(initResult.orderId, gatewayPaymentId);
      if (forceTamperedSignature) {
        signature = 'tampered_fake_signature_hash_invalid';
      }

      // Simulate network gateway roundtrip
      await new Promise((r) => setTimeout(r, 900));

      // Step 3: Server-side cryptographic verification and ledger credit
      const verifyResult = await PaymentService.verifyAndProcessOnlinePayment(user, {
        schoolId: invoice.schoolId,
        invoiceId: invoice.id,
        transactionId: initResult.transaction.id,
        orderId: initResult.orderId,
        gatewayPaymentId,
        signature,
      });

      setGeneratedReceipt(verifyResult.receipt);
      setStep('SUCCESS');
      showToast('Payment verified successfully & receipt issued!', 'success');
      onPaymentSuccess(verifyResult.receipt);
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment verification failed.');
      setStep('INPUT');
      showToast(err.message || 'Payment failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Secure Fee Payment Gateway
              </h3>
              <span className="text-[10px] text-slate-500 block">
                Razorpay / Stripe PCI-DSS Sandbox
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {step === 'PROCESSING' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              <div className="font-bold text-slate-900 dark:text-white text-base">
                Verifying Transaction With Payment Gateway
              </div>
              <p className="text-xs text-slate-500 max-w-xs">
                Executing 10-step server verification: HMAC signature check, tenant isolation, ledger entry, and receipt snapshot generation...
              </p>
            </div>
          )}

          {step === 'SUCCESS' && generatedReceipt && (
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">
                  Payment Verified & Completed!
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Official Receipt #{generatedReceipt.receiptNumber} issued permanently to your student account ledger.
                </p>
              </div>
              <div className="w-full bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-left text-xs space-y-1.5 border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student:</span>
                  <span className="font-bold">{generatedReceipt.studentNameSnapshot}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid:</span>
                  <span className="font-bold text-emerald-600">
                    {generatedReceipt.currencySymbol}
                    {generatedReceipt.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction Ref:</span>
                  <span className="font-mono">{generatedReceipt.transactionReference}</span>
                </div>
              </div>
              <div className="flex gap-2 w-full pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {step === 'INPUT' && (
            <>
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Invoice Summary Pill */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Invoice Reference</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {invoice.invoiceNumber} — {invoice.title}
                  </div>
                  <div className="text-slate-500 text-[11px]">Due: {invoice.dueDate}</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Current Balance Due</span>
                  <div className="font-black text-blue-600 dark:text-blue-400 text-base">
                    {invoice.currencySymbol}
                    {invoice.balanceAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Payment Amount ({invoice.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-slate-400 text-sm">
                    {invoice.currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max={invoice.balanceAmount}
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-2 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setAmount(invoice.balanceAmount)}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Pay Full Balance ({invoice.currencySymbol}{invoice.balanceAmount})
                  </button>
                  {invoice.balanceAmount > 5000 && (
                    <button
                      type="button"
                      onClick={() => setAmount(Math.round(invoice.balanceAmount / 2))}
                      className="text-[11px] font-semibold text-slate-500 hover:underline"
                    >
                      Pay 50% Installment ({invoice.currencySymbol}{Math.round(invoice.balanceAmount / 2)})
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSubMethod('UPI')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs ${
                      selectedSubMethod === 'UPI'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>UPI / QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSubMethod('CARD')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs ${
                      selectedSubMethod === 'CARD'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Card (Debit/Credit)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSubMethod('NET_BANKING')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs ${
                      selectedSubMethod === 'NET_BANKING'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    <span>Net Banking</span>
                  </button>
                </div>

                {/* Submethod inputs */}
                <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
                  {selectedSubMethod === 'UPI' && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px] text-slate-500">
                        <span>Virtual Payment Address (VPA)</span>
                        <span className="font-semibold text-emerald-600">Zero Gateway Surcharge</span>
                      </div>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="username@bank"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  )}

                  {selectedSubMethod === 'CARD' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="Card Number"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                        />
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="CVV"
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                        />
                      </div>
                    </div>
                  )}

                  {selectedSubMethod === 'NET_BANKING' && (
                    <div className="space-y-1.5">
                      <label className="text-[11px] text-slate-500 block">Select Authorized Bank</label>
                      <select className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 font-semibold">
                        <option>State Bank of India (Corporate / Retail)</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => handlePayNow(false)}
                  disabled={loading || amount <= 0}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Pay {invoice.currencySymbol}
                  {amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} Securely
                </button>

                {/* Resilience Testing button */}
                <button
                  type="button"
                  onClick={() => handlePayNow(true)}
                  disabled={loading}
                  className="w-full text-[10px] text-rose-600 hover:underline text-center block pt-1"
                >
                  [Security Test] Simulate Tampered Signature (Test Server-Side Fraud Rejection)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
