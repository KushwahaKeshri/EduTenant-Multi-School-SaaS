import React, { useMemo } from 'react';
import {
  Building2,
  Users,
  DollarSign,
  HardDrive,
  ShieldCheck,
  TrendingUp,
  Activity,
  Award,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ReportingService } from '../../services/reportingService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { SuperAdminPlatformMetrics } from '../../types';
import { useNavigate } from 'react-router-dom';

export const PlatformAnalyticsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const metrics: SuperAdminPlatformMetrics = useMemo(() => {
    return ReportingService.getSuperAdminPlatformMetrics(currentUser);
  }, [currentUser]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Global SaaS Platform Analytics & Telemetry"
        description="Cross-tenant macro telemetry, commercial subscription distribution, infrastructure usage, and platform operational health."
        actions={
          <button
            onClick={() => navigate('/super-admin/system-health')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-semibold shadow-xs hover:bg-slate-800 transition-all"
          >
            <Activity className="w-4 h-4 text-emerald-500" />
            <span>Infrastructure Health Monitor</span>
          </button>
        }
      />

      {/* Platform Macro Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Active Tenant Schools"
          value={`${metrics.activeSchools} / ${metrics.totalSchools}`}
          subtitle={`${metrics.suspendedSchools} suspended • ${metrics.trialSchools} trials`}
          icon={<Building2 className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Total Student Seats"
          value={metrics.totalStudentsManaged.toLocaleString()}
          subtitle={`Across ${metrics.totalTeachersRegistered} faculty members`}
          icon={<Users className="w-5 h-5" />}
          variant="emerald"
        />
        <StatCard
          title="Platform SaaS MRR"
          value={`$${metrics.totalPlatformRevenueMRR.toLocaleString()}`}
          subtitle="Monthly recurring revenue"
          icon={<DollarSign className="w-5 h-5" />}
          variant="purple"
        />
        <StatCard
          title="Platform Uptime"
          value={`${metrics.systemHealthScore}%`}
          subtitle={`Error rate: ${metrics.errorRateLast24h}% (last 24h)`}
          icon={<ShieldCheck className="w-5 h-5" />}
          variant="amber"
        />
      </div>

      {/* Subscription Plan Distribution & Privacy Hardening Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>SaaS Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(metrics.planDistribution).map(([plan, count]) => {
              const pct = metrics.totalSchools > 0 ? Math.round((count / metrics.totalSchools) * 100) : 0;
              return (
                <div key={plan} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{plan.replace('_', ' ')}</span>
                    <span className="text-slate-500 font-semibold">{count} schools ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        plan === 'ENTERPRISE'
                          ? 'bg-purple-600'
                          : plan === 'PROFESSIONAL'
                          ? 'bg-blue-600'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Tenant Privacy Isolation Statement */}
        <Card className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-950 text-white border-0 shadow-lg">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold tracking-tight">Zero-Knowledge Tenant Isolation Guarantee</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              EduTenant multi-school architecture enforces absolute cryptographic and logical partition isolation. Super Admin
              telemetry accesses strictly aggregated macro statistics (seat usage, storage MB, uptime, and subscription health).
              Confidential student identities, parent contacts, academic marksheets, and internal financial ledgers remain
              strictly confidential to respective school administrators.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Row-Level Security Active
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                Append-Only Audit Trails
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Strict Storage Bucket Scoping
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Multi-Tenant Resource Utilization Table */}
      <Card>
        <CardHeader actions={
          <button
            onClick={() => navigate('/super-admin/tenants')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Manage Tenants</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }>
          <CardTitle>Institutional Tenant Partition Matrix</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Tenant School</th>
                  <th className="p-4">Plan Tier</th>
                  <th className="p-4">Partition Status</th>
                  <th className="p-4">Student Volume</th>
                  <th className="p-4">Faculty Count</th>
                  <th className="p-4">Storage Usage</th>
                  <th className="p-4 text-right">Last Synchronized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {metrics.tenants.map((t) => (
                  <tr key={t.schoolId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">/{t.slug}</div>
                    </td>
                    <td className="p-4">
                      <Badge variant={t.plan === 'ENTERPRISE' ? 'purple' : t.plan === 'PROFESSIONAL' ? 'blue' : 'emerald'}>
                        {t.plan}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={t.status === 'ACTIVE' ? 'emerald' : 'rose'}>
                        {t.status}
                      </Badge>
                    </td>
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{t.studentCount} Students</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{t.teacherCount} Teachers</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{t.storageUsedMB} MB</td>
                    <td className="p-4 text-right text-slate-400 text-[10px]">Just now</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
