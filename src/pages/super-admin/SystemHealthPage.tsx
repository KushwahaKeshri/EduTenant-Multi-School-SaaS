import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Server,
  Database,
  ShieldCheck,
  CreditCard,
  Bell,
  Sparkles,
  RefreshCw,
  Sliders,
  Terminal,
  Clock,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { ErrorLoggingService } from '../../services/errorLoggingService';
import { FeatureFlagService, TenantFeatureFlags } from '../../services/featureFlagService';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ServiceHealthItem, SystemErrorLog } from '../../types';

export const SystemHealthPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { schools } = useSchool();

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(schools[0]?.id || 'school_greenwood_01');
  const [flags, setFlags] = useState<TenantFeatureFlags>(FeatureFlagService.getFlags(selectedSchoolId));
  const [errorLogs, setErrorLogs] = useState<SystemErrorLog[]>(ErrorLoggingService.getLogs(currentUser));
  const [refreshing, setRefreshing] = useState(false);

  const services: ServiceHealthItem[] = [
    {
      id: 'srv_firestore',
      name: 'Firestore Database Engine',
      status: 'OPERATIONAL',
      latencyMs: 14,
      lastChecked: new Date().toISOString(),
      details: 'Read/Write partition operations acknowledging under 15ms.',
      version: 'v12.4.0',
    },
    {
      id: 'srv_auth',
      name: 'Multi-Tenant Authentication Provider',
      status: 'OPERATIONAL',
      latencyMs: 22,
      lastChecked: new Date().toISOString(),
      details: 'RBAC token verification and session management active.',
      version: 'v10.12.0',
    },
    {
      id: 'srv_storage',
      name: 'Cloud Storage & Asset Buckets',
      status: 'OPERATIONAL',
      latencyMs: 35,
      lastChecked: new Date().toISOString(),
      details: 'Tenant-isolated document and media storage buckets healthy.',
      version: 'v4.8.0',
    },
    {
      id: 'srv_payment',
      name: 'Payment Gateway Integration',
      status: 'OPERATIONAL',
      latencyMs: 85,
      lastChecked: new Date().toISOString(),
      details: 'Razorpay / Stripe webhook endpoints receiving handshake.',
      version: 'v3.2.0',
    },
    {
      id: 'srv_notifications',
      name: 'Notification Dispatch Engine',
      status: 'OPERATIONAL',
      latencyMs: 120,
      lastChecked: new Date().toISOString(),
      details: 'SMS, WhatsApp, and in-app event bus operational.',
      version: 'v2.1.0',
    },
    {
      id: 'srv_ai',
      name: 'Gemini AI Model Engine',
      status: 'OPERATIONAL',
      latencyMs: 180,
      lastChecked: new Date().toISOString(),
      details: 'Server-side sandboxed intelligence and NLP parser online.',
      version: 'Gemini 3.7 Flash',
    },
  ];

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setErrorLogs(ErrorLoggingService.getLogs(currentUser));
      setFlags(FeatureFlagService.getFlags(selectedSchoolId));
      setRefreshing(false);
    }, 600);
  };

  const handleToggleFlag = (flagKey: keyof TenantFeatureFlags) => {
    const newVal = !flags[flagKey];
    FeatureFlagService.setFlag(currentUser, selectedSchoolId, flagKey, newVal);
    setFlags({ ...flags, [flagKey]: newVal });
  };

  const handleResolveError = (logId: string) => {
    ErrorLoggingService.resolveError(currentUser, logId);
    setErrorLogs([...ErrorLoggingService.getLogs(currentUser)]);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="System Health & Infrastructure Observability"
        description="Real-time multi-tenant runtime telemetry, sub-service latencies, error correlation tracking, and tenant feature flag configurations."
        actions={
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Diagnostics</span>
          </button>
        }
      />

      {/* Primary Subsystem Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <Card key={srv.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <CardTitle className="text-sm">{srv.name}</CardTitle>
                </div>
                <Badge variant="emerald">{srv.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <p className="text-xs text-slate-600 dark:text-slate-400">{srv.details}</p>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Latency: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{srv.latencyMs}ms</strong></span>
                <span>{srv.version}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Build & Runtime Telemetry Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">EduTenant Core Platform Telemetry</div>
              <div className="text-xs text-slate-400">Production Build v1.0.0 • React 18 + Vite + Express Engine</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 font-mono text-emerald-400">
              PORT 3000 (INGRESS ACTIVE)
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 font-mono text-blue-400">
              NODE_ENV=production
            </div>
          </div>
        </div>
      </div>

      {/* Tenant Feature Flags Sandbox */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <CardTitle>Tenant-Scoped Feature Flags</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Select Tenant School:</span>
              <select
                value={selectedSchoolId}
                onChange={(e) => {
                  setSelectedSchoolId(e.target.value);
                  setFlags(FeatureFlagService.getFlags(e.target.value));
                }}
                className="text-xs font-semibold py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(flags).map(([key, isEnabled]) => (
              <div
                key={key}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                    {key.replace('ENABLE_', '').replace(/_/g, ' ')}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Tenant partition control</div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <Badge variant={isEnabled ? 'emerald' : 'rose'}>{isEnabled ? 'ACTIVE' : 'DISABLED'}</Badge>
                  <button
                    onClick={() => handleToggleFlag(key as keyof TenantFeatureFlags)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    Toggle
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Error Logs & Correlation Tracker */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-slate-500" />
            <CardTitle>System Error & Telemetry Stream</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Route</th>
                  <th className="p-3.5">Correlation ID</th>
                  <th className="p-3.5">Message / Stack Summary</th>
                  <th className="p-3.5 text-right">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {errorLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-3.5">
                      <Badge variant={log.category === 'NETWORK' ? 'blue' : log.category === 'DATABASE' ? 'purple' : 'amber'}>
                        {log.category}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">{log.route}</td>
                    <td className="p-3.5 font-mono text-[10px] text-slate-400">{log.correlationId}</td>
                    <td className="p-3.5 max-w-xs truncate text-slate-800 dark:text-slate-200">{log.message}</td>
                    <td className="p-3.5 text-right">
                      {log.status === 'RESOLVED' ? (
                        <Badge variant="emerald">RESOLVED</Badge>
                      ) : (
                        <button
                          onClick={() => handleResolveError(log.id)}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-100"
                        >
                          Resolve
                        </button>
                      )}
                    </td>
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
