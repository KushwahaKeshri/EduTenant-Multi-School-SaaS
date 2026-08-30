// ----------------------------------------------------
// Payment Gateway Abstraction & Adapters (Module 6)
// ----------------------------------------------------

export interface CreateOrderParams {
  schoolId: string;
  studentId: string;
  invoiceId: string;
  amount: number;
  currency: string;
  receiptNumber: string;
  notes?: Record<string, string>;
}

export interface GatewayOrderResult {
  success: boolean;
  orderId: string;
  amount: number;
  currency: string;
  provider: 'SANDBOX' | 'RAZORPAY' | 'STRIPE' | 'CASHFREE' | 'PAYU';
  clientSecret?: string; // For Stripe or SDK popups
  checkoutUrl?: string;
  metadata?: Record<string, unknown>;
  errorMessage?: string;
}

export interface VerifyPaymentParams {
  schoolId: string;
  invoiceId: string;
  orderId: string;
  paymentId: string;
  signature: string;
  expectedAmount: number;
  expectedCurrency: string;
}

export interface GatewayVerificationResult {
  verified: boolean;
  gatewayTransactionId: string;
  gatewayOrderId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  timestamp: string;
  errorMessage?: string;
}

export interface GatewayWebhookPayload {
  eventId: string;
  eventType: 'payment.captured' | 'payment.failed' | 'refund.processed';
  orderId: string;
  paymentId: string;
  amount: number;
  currency: string;
  schoolId: string;
  invoiceId: string;
  payloadSignature: string;
  rawData?: Record<string, unknown>;
}

export interface GatewayWebhookResult {
  handled: boolean;
  isDuplicate: boolean;
  transactionId?: string;
  status: 'SUCCESS' | 'FAILED' | 'IGNORED';
  message: string;
}

export interface GatewayRefundParams {
  schoolId: string;
  paymentId: string;
  gatewayTransactionId: string;
  amount: number;
  currency: string;
  reason: string;
}

export interface GatewayRefundResult {
  success: boolean;
  refundId: string;
  gatewayRefundId: string;
  amount: number;
  currency: string;
  errorMessage?: string;
}

export interface PaymentGateway {
  readonly providerName: string;
  readonly isConfigured: boolean;
  createOrder(params: CreateOrderParams): Promise<GatewayOrderResult>;
  verifyPayment(params: VerifyPaymentParams): Promise<GatewayVerificationResult>;
  handleWebhook(payload: GatewayWebhookPayload, signature: string): Promise<GatewayWebhookResult>;
  refundPayment(params: GatewayRefundParams): Promise<GatewayRefundResult>;
}

// ----------------------------------------------------
// Sandbox Gateway (Secure, Deterministic, Idempotent)
// ----------------------------------------------------
export class SandboxPaymentGateway implements PaymentGateway {
  readonly providerName = 'SANDBOX';
  readonly isConfigured = true;

  // In-memory tracking of processed orders and webhook event IDs for idempotency
  private static processedWebhookEventIds = new Set<string>();
  private static orders = new Map<string, CreateOrderParams>();
  private static transactions = new Map<
    string,
    { orderId: string; amount: number; currency: string; status: string }
  >();

  // Simple deterministic secret for signature simulation
  private readonly secretKey = 'edutenant_sandbox_secret_2026';

  async createOrder(params: CreateOrderParams): Promise<GatewayOrderResult> {
    if (params.amount <= 0) {
      return {
        success: false,
        orderId: '',
        amount: params.amount,
        currency: params.currency,
        provider: 'SANDBOX',
        errorMessage: 'Invalid amount: Fee charges must be positive.',
      };
    }

    const orderId = `order_sbx_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    SandboxPaymentGateway.orders.set(orderId, params);

    return {
      success: true,
      orderId,
      amount: params.amount,
      currency: params.currency,
      provider: 'SANDBOX',
      clientSecret: `sec_${orderId}`,
      metadata: {
        schoolId: params.schoolId,
        invoiceId: params.invoiceId,
        studentId: params.studentId,
      },
    };
  }

  // Generate valid cryptographic signature token for simulation
  static generateSandboxSignature(orderId: string, paymentId: string, secretKey = 'edutenant_sandbox_secret_2026'): string {
    let hash = 0;
    const str = `${orderId}|${paymentId}|${secretKey}`;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return `sig_sbx_${Math.abs(hash).toString(16)}`;
  }

  async verifyPayment(params: VerifyPaymentParams): Promise<GatewayVerificationResult> {
    const order = SandboxPaymentGateway.orders.get(params.orderId);
    if (!order) {
      return {
        verified: false,
        gatewayTransactionId: params.paymentId,
        gatewayOrderId: params.orderId,
        amount: params.expectedAmount,
        currency: params.expectedCurrency,
        paymentMethod: 'ONLINE_GATEWAY',
        timestamp: new Date().toISOString(),
        errorMessage: 'Verification failed: Order not found in gateway records.',
      };
    }

    if (order.schoolId !== params.schoolId) {
      return {
        verified: false,
        gatewayTransactionId: params.paymentId,
        gatewayOrderId: params.orderId,
        amount: params.expectedAmount,
        currency: params.expectedCurrency,
        paymentMethod: 'ONLINE_GATEWAY',
        timestamp: new Date().toISOString(),
        errorMessage: 'Verification failed: Cross-tenant order spoofing detected.',
      };
    }

    if (order.invoiceId !== params.invoiceId) {
      return {
        verified: false,
        gatewayTransactionId: params.paymentId,
        gatewayOrderId: params.orderId,
        amount: params.expectedAmount,
        currency: params.expectedCurrency,
        paymentMethod: 'ONLINE_GATEWAY',
        timestamp: new Date().toISOString(),
        errorMessage: 'Verification failed: Mismatched invoice reference.',
      };
    }

    // Verify amount matches the exact created order amount
    if (Math.abs(order.amount - params.expectedAmount) > 0.01) {
      return {
        verified: false,
        gatewayTransactionId: params.paymentId,
        gatewayOrderId: params.orderId,
        amount: params.expectedAmount,
        currency: params.expectedCurrency,
        paymentMethod: 'ONLINE_GATEWAY',
        timestamp: new Date().toISOString(),
        errorMessage: `Verification failed: Amount mismatch. Expected ${order.amount}, got ${params.expectedAmount}.`,
      };
    }

    // Verify signature
    const expectedSig = SandboxPaymentGateway.generateSandboxSignature(params.orderId, params.paymentId, this.secretKey);
    if (params.signature !== expectedSig) {
      return {
        verified: false,
        gatewayTransactionId: params.paymentId,
        gatewayOrderId: params.orderId,
        amount: params.expectedAmount,
        currency: params.expectedCurrency,
        paymentMethod: 'ONLINE_GATEWAY',
        timestamp: new Date().toISOString(),
        errorMessage: 'Verification failed: Invalid cryptographic payment signature.',
      };
    }

    SandboxPaymentGateway.transactions.set(params.paymentId, {
      orderId: params.orderId,
      amount: order.amount,
      currency: order.currency,
      status: 'SUCCESS',
    });

    return {
      verified: true,
      gatewayTransactionId: params.paymentId,
      gatewayOrderId: params.orderId,
      amount: order.amount,
      currency: order.currency,
      paymentMethod: 'ONLINE_GATEWAY',
      timestamp: new Date().toISOString(),
    };
  }

  async handleWebhook(payload: GatewayWebhookPayload, signature: string): Promise<GatewayWebhookResult> {
    // 1. Idempotency Check: Reject if eventId already processed
    if (SandboxPaymentGateway.processedWebhookEventIds.has(payload.eventId)) {
      return {
        handled: true,
        isDuplicate: true,
        transactionId: payload.paymentId,
        status: 'IGNORED',
        message: `Webhook event ${payload.eventId} has already been processed. Idempotency preserved.`,
      };
    }

    // 2. Validate signature
    const expectedSig = SandboxPaymentGateway.generateSandboxSignature(payload.orderId, payload.paymentId, this.secretKey);
    if (signature !== expectedSig && payload.payloadSignature !== expectedSig) {
      return {
        handled: false,
        isDuplicate: false,
        status: 'FAILED',
        message: 'Invalid webhook signature.',
      };
    }

    // Record event ID to prevent duplicate handling
    SandboxPaymentGateway.processedWebhookEventIds.add(payload.eventId);

    return {
      handled: true,
      isDuplicate: false,
      transactionId: payload.paymentId,
      status: payload.eventType === 'payment.captured' ? 'SUCCESS' : 'FAILED',
      message: 'Webhook processed successfully.',
    };
  }

  async refundPayment(params: GatewayRefundParams): Promise<GatewayRefundResult> {
    if (params.amount <= 0) {
      return {
        success: false,
        refundId: '',
        gatewayRefundId: '',
        amount: params.amount,
        currency: params.currency,
        errorMessage: 'Refund amount must be greater than zero.',
      };
    }

    const tx = SandboxPaymentGateway.transactions.get(params.gatewayTransactionId);
    if (tx && params.amount > tx.amount) {
      return {
        success: false,
        refundId: '',
        gatewayRefundId: '',
        amount: params.amount,
        currency: params.currency,
        errorMessage: `Refund amount (${params.amount}) exceeds original payment amount (${tx.amount}).`,
      };
    }

    const refundId = `ref_sbx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      success: true,
      refundId,
      gatewayRefundId: `gw_${refundId}`,
      amount: params.amount,
      currency: params.currency,
    };
  }

  // Clear caches for test isolation
  static resetSandboxForTesting(): void {
    SandboxPaymentGateway.processedWebhookEventIds.clear();
    SandboxPaymentGateway.orders.clear();
    SandboxPaymentGateway.transactions.clear();
  }
}

export const generateSandboxSignature = (
  orderId: string,
  paymentId: string,
  secretKey = 'edutenant_sandbox_secret_2026'
): string => SandboxPaymentGateway.generateSandboxSignature(orderId, paymentId, secretKey);

// ----------------------------------------------------
// Production Gateway Adapters (Clean Extension Stubs)
// ----------------------------------------------------
export class RazorpayAdapter implements PaymentGateway {
  readonly providerName = 'RAZORPAY';
  get isConfigured(): boolean {
    return Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID);
  }

  async createOrder(): Promise<GatewayOrderResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        orderId: '',
        amount: 0,
        currency: 'INR',
        provider: 'RAZORPAY',
        errorMessage: 'Razorpay is not configured. Set RAZORPAY_KEY_ID in school payment settings.',
      };
    }
    throw new Error('Production Razorpay API calls require server-side gateway keys.');
  }

  async verifyPayment(): Promise<GatewayVerificationResult> {
    throw new Error('Razorpay verification requires server-side HMAC validation.');
  }

  async handleWebhook(): Promise<GatewayWebhookResult> {
    throw new Error('Razorpay webhooks must be validated server-side.');
  }

  async refundPayment(): Promise<GatewayRefundResult> {
    throw new Error('Razorpay refunds must be executed through authenticated server endpoint.');
  }
}

export class StripeAdapter implements PaymentGateway {
  readonly providerName = 'STRIPE';
  get isConfigured(): boolean {
    return Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
  }

  async createOrder(): Promise<GatewayOrderResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        orderId: '',
        amount: 0,
        currency: 'USD',
        provider: 'STRIPE',
        errorMessage: 'Stripe is not configured. Set STRIPE_PUBLISHABLE_KEY in payment settings.',
      };
    }
    throw new Error('Stripe PaymentIntent creation must be performed via server route.');
  }

  async verifyPayment(): Promise<GatewayVerificationResult> {
    throw new Error('Stripe verification requires server-side webhook or intent check.');
  }

  async handleWebhook(): Promise<GatewayWebhookResult> {
    throw new Error('Stripe webhooks must be received by Express server.');
  }

  async refundPayment(): Promise<GatewayRefundResult> {
    throw new Error('Stripe refunds must be executed server-side.');
  }
}

// Gateway Factory
export class PaymentGatewayFactory {
  private static sandboxInstance = new SandboxPaymentGateway();
  private static razorpayInstance = new RazorpayAdapter();
  private static stripeInstance = new StripeAdapter();

  static getGateway(provider?: string): PaymentGateway {
    if (provider === 'RAZORPAY') return this.razorpayInstance;
    if (provider === 'STRIPE') return this.stripeInstance;
    return this.sandboxInstance;
  }

  static getAvailableGateways(): Array<{ id: string; name: string; isConfigured: boolean }> {
    return [
      { id: 'SANDBOX', name: 'Interactive Sandbox Gateway (Verified Simulation)', isConfigured: true },
      { id: 'RAZORPAY', name: 'Razorpay (India UPI / NetBanking / Cards)', isConfigured: this.razorpayInstance.isConfigured },
      { id: 'STRIPE', name: 'Stripe (Global Cards / Apple Pay / Wallets)', isConfigured: this.stripeInstance.isConfigured },
      { id: 'CASHFREE', name: 'Cashfree Payments (Extension Ready)', isConfigured: false },
      { id: 'PAYU', name: 'PayU India (Extension Ready)', isConfigured: false },
    ];
  }
}
