import {
  AppNotification,
  NotificationPreference,
  NotificationType,
  NotificationPriority,
  NotificationRecipientRole,
  AppUser,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export interface SendNotificationPayload {
  schoolId: string;
  recipientUserId: string;
  recipientRole: NotificationRecipientRole;
  type: NotificationType;
  title: string;
  body: string;
  entityType?: string;
  entityId?: string;
  priority?: NotificationPriority;
  link?: string;
  idempotencyKey?: string;
}

export class NotificationService {
  /**
   * Enforce tenant isolation for notification operations
   */
  private static enforceTenant(schoolId: string, user: AppUser): void {
    if (user.role === 'SUPER_ADMIN') return;
    if (user.schoolId !== schoolId) {
      throw new Error(`Tenant Isolation Violation: Access denied to school ${schoolId}`);
    }
  }

  /**
   * Get all notifications for a specific user within a tenant
   */
  static async getNotificationsForUser(
    schoolId: string,
    userId: string,
    user: AppUser
  ): Promise<AppNotification[]> {
    this.enforceTenant(schoolId, user);
    const notifications = MockDataStore.getAppNotifications();
    return notifications
      .filter((n) => n.schoolId === schoolId && (n.recipientUserId === userId || n.recipientRole === 'ALL'))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Get count of unread notifications for a user
   */
  static async getUnreadCount(schoolId: string, userId: string, user: AppUser): Promise<number> {
    const list = await this.getNotificationsForUser(schoolId, userId, user);
    return list.filter((n) => n.status === 'UNREAD').length;
  }

  /**
   * Mark a single notification as READ
   */
  static async markAsRead(schoolId: string, notificationId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    MockDataStore.markNotificationAsRead(notificationId);
  }

  /**
   * Mark all notifications for a user as READ
   */
  static async markAllAsRead(schoolId: string, userId: string, user: AppUser): Promise<void> {
    this.enforceTenant(schoolId, user);
    MockDataStore.markAllNotificationsAsRead(userId);
  }

  /**
   * Dispatch a notification to a specific recipient with idempotency and preference checks
   */
  static async sendNotification(
    actor: AppUser,
    payload: SendNotificationPayload
  ): Promise<AppNotification> {
    this.enforceTenant(payload.schoolId, actor);

    // 1. Idempotency Check
    if (payload.idempotencyKey) {
      const existing = MockDataStore.getAppNotifications().find(
        (n) => n.schoolId === payload.schoolId && n.idempotencyKey === payload.idempotencyKey
      );
      if (existing) {
        return existing;
      }
    }

    // 2. Fetch User Channel & Category Preferences
    const preference = MockDataStore.getNotificationPreferenceForUser(payload.schoolId, payload.recipientUserId);

    // Check if inApp is enabled (default is true)
    const inAppEnabled = preference.channels.inApp;

    // 3. Create Notification Object
    const notification: AppNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      schoolId: payload.schoolId,
      recipientUserId: payload.recipientUserId,
      recipientRole: payload.recipientRole,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      entityType: payload.entityType,
      entityId: payload.entityId,
      priority: payload.priority || 'MEDIUM',
      status: 'UNREAD',
      idempotencyKey: payload.idempotencyKey,
      link: payload.link,
      createdAt: new Date().toISOString(),
    };

    if (inAppEnabled) {
      MockDataStore.addAppNotification(notification);
    }

    // 4. Provider Dispatch Abstraction (Logs simulated delivery for external channels)
    if (preference.channels.email) {
      // In production, dispatch via SendGrid/SES/SMTP
      console.log(`[Notification Engine] [EMAIL SENT] to user=${payload.recipientUserId} title="${payload.title}"`);
    }
    if (preference.channels.sms) {
      // In production, dispatch via Twilio/MessageBird
      console.log(`[Notification Engine] [SMS SENT] to user=${payload.recipientUserId} title="${payload.title}"`);
    }
    if (preference.channels.whatsapp) {
      // In production, dispatch via WhatsApp Business API
      console.log(`[Notification Engine] [WHATSAPP SENT] to user=${payload.recipientUserId} title="${payload.title}"`);
    }
    if (preference.channels.push) {
      // In production, dispatch via Firebase Cloud Messaging
      console.log(`[Notification Engine] [PUSH SENT] to user=${payload.recipientUserId} title="${payload.title}"`);
    }

    return notification;
  }

  /**
   * Broadcast notification to students and parents of a class/section
   */
  static async broadcastToClass(
    actor: AppUser,
    schoolId: string,
    classId: string,
    sectionId: string,
    notificationData: {
      type: NotificationType;
      title: string;
      body: string;
      entityType?: string;
      entityId?: string;
      priority?: NotificationPriority;
      link?: string;
    }
  ): Promise<number> {
    this.enforceTenant(schoolId, actor);

    const students = MockDataStore.getStudents().filter(
      (s) => s.schoolId === schoolId && s.classId === classId && s.sectionId === sectionId
    );

    const links = MockDataStore.getParentStudentLinks().filter(
      (l) => l.schoolId === schoolId && l.status === 'VERIFIED'
    );

    let dispatchCount = 0;

    for (const student of students) {
      // Send to student
      if (student.userId) {
        await this.sendNotification(actor, {
          schoolId,
          recipientUserId: student.userId,
          recipientRole: 'STUDENT',
          ...notificationData,
          idempotencyKey: `broadcast_${classId}_${sectionId}_stu_${student.id}_${Date.now()}`,
        });
        dispatchCount++;
      }

      // Send to linked verified parents
      const parentLinks = links.filter((l) => l.studentId === student.id);
      for (const link of parentLinks) {
        if (!link.parentUserId) continue;
        await this.sendNotification(actor, {
          schoolId,
          recipientUserId: link.parentUserId,
          recipientRole: 'PARENT',
          ...notificationData,
          idempotencyKey: `broadcast_${classId}_${sectionId}_par_${link.parentUserId}_${student.id}_${Date.now()}`,
        });
        dispatchCount++;
      }
    }

    await AuditService.logAction(actor, 'NOTIFICATION_BROADCAST_CLASS', 'CLASS_SECTION', `${classId}_${sectionId}`, {
      classId,
      sectionId,
      title: notificationData.title,
      dispatchCount,
    });

    return dispatchCount;
  }

  /**
   * Get notification preferences for a user
   */
  static async getPreferences(schoolId: string, userId: string, user: AppUser): Promise<NotificationPreference> {
    this.enforceTenant(schoolId, user);
    return MockDataStore.getNotificationPreferenceForUser(schoolId, userId);
  }

  /**
   * Update notification preferences
   */
  static async updatePreferences(
    actor: AppUser,
    schoolId: string,
    preferences: NotificationPreference
  ): Promise<NotificationPreference> {
    this.enforceTenant(schoolId, actor);
    MockDataStore.updateNotificationPreference(preferences);

    await AuditService.logAction(actor, 'UPDATE_NOTIFICATION_PREFERENCES', 'NOTIFICATION_PREFERENCE', preferences.id, {
      userId: preferences.userId,
      channels: preferences.channels,
      categories: preferences.categories,
    });

    return preferences;
  }
}
