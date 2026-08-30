import React, { useState, useEffect } from 'react';
import { Settings, Save, ShieldCheck, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AttendanceService } from '../../services/attendanceService';
import { AttendanceSettings } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent } from '../../components/ui/LayoutPrimitives';

export const SchoolSettingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error } = useToast();

  const [settings, setSettings] = useState<AttendanceSettings | null>(null);
  const [loading, setLoading] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadSettings = async () => {
      if (!currentUser) return;
      const res = await AttendanceService.getSettings(schoolId, currentUser);
      setSettings(res);
    };
    loadSettings();
  }, [schoolId, currentUser]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !settings) return;
    setLoading(true);
    try {
      await AttendanceService.saveSettings(schoolId, settings, currentUser);
      success('School settings and operational policies saved.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Settings & Operational Rules"
        description="Tenant configuration, attendance warning triggers, administrative correction approval gates, and notifications."
      />

      {settings && (
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Threshold & Compliance Controls</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Warning Threshold (%)
                  </label>
                  <input
                    type="number"
                    min="60"
                    max="100"
                    value={settings.warningThreshold}
                    onChange={(e) =>
                      setSettings({ ...settings, warningThreshold: parseInt(e.target.value) || 85 })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Triggers automated warning alerts on teacher and student portals.
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Critical Threshold (%)
                  </label>
                  <input
                    type="number"
                    min="40"
                    max="90"
                    value={settings.criticalThreshold}
                    onChange={(e) =>
                      setSettings({ ...settings, criticalThreshold: parseInt(e.target.value) || 75 })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Requires direct administrative intervention and guardian meeting.
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.requireAdminApprovalForCorrection}
                    onChange={(e) =>
                      setSettings({ ...settings, requireAdminApprovalForCorrection: e.target.checked })
                    }
                    className="rounded text-blue-600"
                  />
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    Require School Administrator Review for Faculty Attendance Adjustments
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoAlertParentsOnAbsence}
                    onChange={(e) =>
                      setSettings({ ...settings, autoAlertParentsOnAbsence: e.target.checked })
                    }
                    className="rounded text-blue-600"
                  />
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    Automated SMS Notification for Unexcused Student Absences
                  </span>
                </label>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? 'Saving...' : 'Save Institutional Settings'}</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
};
