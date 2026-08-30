// ----------------------------------------------------
// SaaS Commercial Subscription & Limits Engine (Module 10)
// Manages platform tiers, seat allocations, storage thresholds, and school lifecycle
// ----------------------------------------------------

import { AppUser, SaaSLimits, Subscription, School } from '../types';
import { MockDataStore } from './mockDataStore';

export interface SaaSPlanDefinition {
  id: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE' | 'FREE_TRIAL';
  name: string;
  monthlyPriceUSD: number;
  annualPriceUSD: number;
  limits: SaaSLimits;
}

export class SubscriptionService {
  private static plans: Record<string, SaaSPlanDefinition> = {
    FREE_TRIAL: {
      id: 'FREE_TRIAL',
      name: 'Trial Sandbox',
      monthlyPriceUSD: 0,
      annualPriceUSD: 0,
      limits: {
        maxStudents: 100,
        maxTeachers: 10,
        maxAdmins: 2,
        maxStorageMB: 1024, // 1GB
        maxPublicMediaItems: 25,
        features: {
          aiAnalytics: false,
          onlinePaymentGateway: false,
          smsNotifications: false,
          whatsappNotifications: false,
          customDomain: false,
          cmsWebsite: true,
          timetableGenerator: false,
        },
      },
    },
    STARTER: {
      id: 'STARTER',
      name: 'Starter Campus',
      monthlyPriceUSD: 99,
      annualPriceUSD: 990,
      limits: {
        maxStudents: 500,
        maxTeachers: 35,
        maxAdmins: 5,
        maxStorageMB: 10240, // 10GB
        maxPublicMediaItems: 100,
        features: {
          aiAnalytics: true,
          onlinePaymentGateway: true,
          smsNotifications: true,
          whatsappNotifications: false,
          customDomain: false,
          cmsWebsite: true,
          timetableGenerator: true,
        },
      },
    },
    PROFESSIONAL: {
      id: 'PROFESSIONAL',
      name: 'Professional Academy',
      monthlyPriceUSD: 199,
      annualPriceUSD: 1990,
      limits: {
        maxStudents: 2000,
        maxTeachers: 150,
        maxAdmins: 15,
        maxStorageMB: 51200, // 50GB
        maxPublicMediaItems: 500,
        features: {
          aiAnalytics: true,
          onlinePaymentGateway: true,
          smsNotifications: true,
          whatsappNotifications: true,
          customDomain: true,
          cmsWebsite: true,
          timetableGenerator: true,
        },
      },
    },
    ENTERPRISE: {
      id: 'ENTERPRISE',
      name: 'Enterprise Multi-Campus',
      monthlyPriceUSD: 499,
      annualPriceUSD: 4990,
      limits: {
        maxStudents: 10000,
        maxTeachers: 800,
        maxAdmins: 100,
        maxStorageMB: 204800, // 200GB
        maxPublicMediaItems: 2500,
        features: {
          aiAnalytics: true,
          onlinePaymentGateway: true,
          smsNotifications: true,
          whatsappNotifications: true,
          customDomain: true,
          cmsWebsite: true,
          timetableGenerator: true,
        },
      },
    },
  };

  /**
   * Retrieve SaaS plan details
   */
  static getPlan(planId: string): SaaSPlanDefinition {
    return this.plans[planId] || this.plans.STARTER;
  }

  /**
   * Get all available commercial plans
   */
  static getAllPlans(): SaaSPlanDefinition[] {
    return Object.values(this.plans);
  }

  /**
   * Enforce student capacity limits on admissions
   */
  static validateStudentCapacity(schoolId: string): { allowed: boolean; current: number; max: number; message?: string } {
    const school = MockDataStore.getSchools().find((s) => s.id === schoolId);
    const plan = this.getPlan(school?.subscriptionPlan || 'STARTER');
    const currentStudents = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId && s.status === 'ACTIVE').length;

    if (currentStudents >= plan.limits.maxStudents) {
      return {
        allowed: false,
        current: currentStudents,
        max: plan.limits.maxStudents,
        message: `Plan limit reached: ${currentStudents}/${plan.limits.maxStudents} active students enrolled. Upgrade to next tier.`,
      };
    }

    return {
      allowed: true,
      current: currentStudents,
      max: plan.limits.maxStudents,
    };
  }

  /**
   * Upgrade or modify school subscription
   */
  static updateSubscription(
    user: AppUser | null,
    schoolId: string,
    newPlanId: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE' | 'FREE_TRIAL',
    billingCycle: 'MONTHLY' | 'ANNUAL'
  ): Subscription {
    if (!user || user.role !== 'SUPER_ADMIN') {
      throw new Error('Unauthorized: Only Global SaaS Super Admin can update tenant subscription plans.');
    }

    const school = MockDataStore.getSchools().find((s) => s.id === schoolId);
    if (!school) throw new Error('School not found');

    const plan = this.getPlan(newPlanId);
    school.subscriptionPlan = newPlanId;
    school.studentCapacity = plan.limits.maxStudents;
    school.updatedAt = new Date().toISOString();

    const sub: Subscription = {
      id: `sub_${schoolId}_${Date.now()}`,
      schoolId,
      plan: newPlanId,
      status: 'ACTIVE',
      maxStudents: plan.limits.maxStudents,
      billingCycle,
      startDate: new Date().toISOString(),
      renewalDate: new Date(Date.now() + (billingCycle === 'ANNUAL' ? 365 : 30) * 86400000).toISOString(),
      amount: billingCycle === 'ANNUAL' ? plan.annualPriceUSD : plan.monthlyPriceUSD,
    };

    return sub;
  }
}
