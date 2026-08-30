import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import { NotificationCategory, PortalNotification, NotificationPreference } from '../../types';
import { NotificationService } from '../../services/notificationService';
import {
  Bell,
  CheckCircle2,
  CalendarCheck,
  Award,
  DollarSign,
  FileText,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCheck,
  Sliders,
  Mail,
  MessageSquare,
  Smartphone,
  ShieldCheck,
  Volume2,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    isParent,
    activeStudent,
  } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'FEED' | 'PREFERENCES'>('FEED');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | NotificationCategory>('ALL');

  // Preferences state
  const [preferences, setPreferences] = useState<NotificationPreference | null>(null);
  const [savingPref, setSavingPref] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';
  const userId = currentUser?.uid || 'u_student_001';

  useEffect(() => {
    const loadPreferences = async () => {
      if (!currentUser) return;
      try {
        const pref = await NotificationService.getPreferences(schoolId, userId, currentUser);
        setPreferences(pref);
      } catch (err) {
        console.error('Failed to load preferences:', err);
      }
    };
    loadPreferences();
  }, [schoolId, userId, currentUser]);

  const handleSavePreferences = async (updated: NotificationPreference) => {
    if (!currentUser) return;
    setSavingPref(true);
    try {
      await NotificationService.updatePreferences(currentUser, schoolId, updated);
      setPreferences(updated);
      showToast('Notification channel preferences updated successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update preferences', 'error');
    } finally {
      setSavingPref(false);
    }
  };

  const getCategoryIcon = (category: NotificationCategory) => {
    switch (category) {
      case 'ATTENDANCE':
        return <CalendarCheck className="w-4 h-4 text-emerald-500" />;
      case 'EXAM':
        return <Award className="w-4 h-4 text-purple-500" />;
      case 'FEE':
        return <DollarSign className="w-4 h-4 text-blue-500" />;
      case 'ASSIGNMENT':
        return <FileText className="w-4 h-4 text-indigo-500" />;
      default:
        return <Bell className="w-4 h-4 text-amber-500" />;
    }
  };

  const filtered = notifications.filter((n) => {
    if (categoryFilter === 'ALL') return true;
    return n.category === categoryFilter;
  });

  const handleNotificationClick = async (notif: PortalNotification) => {
    if (!notif.isRead) {
      await markNotificationRead(notif.id);
    }
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      <PageHeader
        title="Alerts, Bulletins & Notification Center"
        description="Tenant-isolated operational communication hub with channel delivery preferences (In-App, Email, SMS, WhatsApp, Push)."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setActiveTab('FEED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'FEED'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Notification Feed
              </button>
              <button
                onClick={() => setActiveTab('PREFERENCES')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'PREFERENCES'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Channel Preferences
              </button>
            </div>

            {activeTab === 'FEED' && unreadNotificationCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-xs font-semibold transition-all cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All as Read</span>
              </button>
            )}
          </div>
        }
      />

      {activeTab === 'FEED' ? (
        <>
          {/* Category filter pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {(['ALL', 'ATTENDANCE', 'EXAM', 'FEE', 'NOTICE', 'ASSIGNMENT'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {cat === 'ALL' ? 'All Alerts' : cat.charAt(0) + cat.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-slate-500 text-xs">
              No notifications found in this category.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((notif) => {
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                      notif.isRead
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/80 shadow-xs'
                    }`}
                  >
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                      {getCategoryIcon(notif.category)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {notif.category}
                          </span>
                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-blue-600" title="Unread Alert" />
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(notif.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {notif.title}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {notif.message}
                      </p>

                      {notif.link && (
                        <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                          <span>Take Action</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* CHANNEL PREFERENCES TAB */
        <div className="space-y-6 max-w-3xl">
          {preferences ? (
            <>
              {/* Delivery Channels */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <Sliders className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Delivery Channel Subscriptions
                    </h3>
                    <p className="text-xs text-slate-500">
                      Choose which communication mediums receive immediate dispatch for school events.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-blue-600" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">In-App Alerts</span>
                        <span className="text-slate-500">Real-time alerts inside EduTenant portal dashboard</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.channels.inApp}
                      onChange={(e) => {
                        const updated = {
                          ...preferences,
                          channels: { ...preferences.channels, inApp: e.target.checked },
                        };
                        handleSavePreferences(updated);
                      }}
                      className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-purple-600" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Email Dispatch</span>
                        <span className="text-slate-500">Daily digests and critical administrative circulars</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.channels.email}
                      onChange={(e) => {
                        const updated = {
                          ...preferences,
                          channels: { ...preferences.channels, email: e.target.checked },
                        };
                        handleSavePreferences(updated);
                      }}
                      className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">SMS Text Alerts</span>
                        <span className="text-slate-500">Urgent attendance absences and safety announcements</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.channels.sms}
                      onChange={(e) => {
                        const updated = {
                          ...preferences,
                          channels: { ...preferences.channels, sms: e.target.checked },
                        };
                        handleSavePreferences(updated);
                      }}
                      className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-4 h-4 text-emerald-500" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">WhatsApp Business Alerts</span>
                        <span className="text-slate-500">Official fee payment receipts and homework updates</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.channels.whatsapp}
                      onChange={(e) => {
                        const updated = {
                          ...preferences,
                          channels: { ...preferences.channels, whatsapp: e.target.checked },
                        };
                        handleSavePreferences(updated);
                      }}
                      className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <Volume2 className="w-4 h-4 text-amber-500" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">Mobile Push Notifications</span>
                        <span className="text-slate-500">Instant lockscreen notifications on mobile applet</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={preferences.channels.push}
                      onChange={(e) => {
                        const updated = {
                          ...preferences,
                          channels: { ...preferences.channels, push: e.target.checked },
                        };
                        handleSavePreferences(updated);
                      }}
                      className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Event Categories */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Event Category Filters
                    </h3>
                    <p className="text-xs text-slate-500">
                      Enable or mute specific notification triggers.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(preferences.categories).map(([catKey, isEnabled]) => (
                    <label
                      key={catKey}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                        {catKey} Updates
                      </span>
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => {
                          const updated = {
                            ...preferences,
                            categories: { ...preferences.categories, [catKey]: e.target.checked },
                          };
                          handleSavePreferences(updated);
                        }}
                        className="w-4 h-4 rounded-md border-slate-300 text-blue-600"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-slate-400">Loading preferences...</div>
          )}
        </div>
      )}
    </div>
  );
};
