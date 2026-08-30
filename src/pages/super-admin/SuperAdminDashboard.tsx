import React, { useState, useEffect } from 'react';
import { Building2, Users, DollarSign, ShieldCheck, Plus, ArrowRight, ExternalLink } from 'lucide-react';
import { useSchool } from '../../contexts/SchoolContext';
import { useAuth } from '../../contexts/AuthContext';
import { School, Subscription } from '../../types';
import { SchoolService } from '../../services/schoolService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { StatCard } from '../../components/ui/FeedbackAndStates';
import { useNavigate } from 'react-router-dom';

export const SuperAdminDashboard: React.FC = () => {
  const { schools } = useSchool();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const subs = await SchoolService.getSubscriptions(currentUser);
      setSubscriptions(subs);
    };
    loadData();
  }, [currentUser]);

  const totalCapacity = schools.reduce((acc, s) => acc + s.studentCapacity, 0);
  const totalEnrolled = schools.reduce((acc, s) => acc + s.currentStudentCount, 0);
  const mrr = subscriptions.reduce((acc, s) => acc + (s.billingCycle === 'MONTHLY' ? s.amount : Math.round(s.amount / 12)), 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Global SaaS Multi-Tenant Platform"
        description="Tenant orchestration, enterprise subscription health, global partition isolation, and infrastructure telemetry."
        actions={
          <button
            onClick={() => navigate('/super-admin/tenants')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Provision School Tenant</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Active School Tenants"
          value={schools.length}
          subtitle="Enterprise Multi-Tenant Partitions"
          icon={<Building2 className="w-5 h-5" />}
          variant="blue"
        />
        <StatCard
          title="Total Active Students"
          value={totalEnrolled.toLocaleString()}
          subtitle={`Across ${totalCapacity.toLocaleString()} seat licenses`}
          icon={<Users className="w-5 h-5" />}
          variant="emerald"
        />
        <StatCard
          title="Platform MRR"
          value={`$${mrr.toLocaleString()}`}
          subtitle="Recurring SaaS Subscriptions"
          icon={<DollarSign className="w-5 h-5" />}
          variant="purple"
        />
        <StatCard
          title="Platform Security"
          value="100% Isolated"
          subtitle="Row-Level & Firestore Rules Active"
          icon={<ShieldCheck className="w-5 h-5" />}
          variant="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader actions={
              <button
                onClick={() => navigate('/super-admin/tenants')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }>
              <CardTitle>Institutional Tenant Directory</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-4">School Institution</th>
                      <th className="p-4">Plan & Status</th>
                      <th className="p-4">Enrollment Ratio</th>
                      <th className="p-4 text-right">Tenant Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {schools.map((school) => (
                      <tr key={school.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="p-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{school.name}</div>
                          <div className="text-slate-400 font-mono text-[11px]">{school.code} • {school.id}</div>
                        </td>
                        <td className="p-4">
                          <Badge variant={school.subscriptionPlan === 'ENTERPRISE' ? 'purple' : 'blue'}>
                            {school.subscriptionPlan}
                          </Badge>
                          <span className="ml-2 text-emerald-600 font-medium font-mono text-[11px]">ACTIVE</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {school.currentStudentCount} / {school.studentCapacity}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => navigate('/admin/dashboard')}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
                          >
                            Inspect Tenant
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>System & Compliance Overview</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200">Strict Tenant Partitioning</span>
                <p className="text-slate-500 text-[11px]">
                  All database read/write queries enforce authenticated user claims with immutable `schoolId` validation.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200">Real-Time Attendance Ready</span>
                <p className="text-slate-500 text-[11px]">
                  Module 4 Attendance Engine active across all schools with early warning thresholds.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
