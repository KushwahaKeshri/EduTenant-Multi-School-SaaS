import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Users, CalendarCheck, ArrowRight, Building2, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { switchRole } = useAuth();

  const handleEnterAs = async (role: any) => {
    await switchRole(role, 'school_greenwood_01');
    if (role === 'SUPER_ADMIN') navigate('/super-admin/dashboard');
    else if (role === 'SCHOOL_ADMIN') navigate('/admin/dashboard');
    else if (role === 'ACCOUNTANT') navigate('/admin/fees');
    else if (role === 'TEACHER') navigate('/teacher/dashboard');
    else if (role === 'STUDENT') navigate('/student/dashboard');
    else if (role === 'PARENT') navigate('/parent/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between border-b border-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white block">EduTenant SaaS</span>
            <span className="text-xs text-blue-400 font-medium">Multi-School Academic Cloud</span>
          </div>
        </div>

        <button
          onClick={() => handleEnterAs('SCHOOL_ADMIN')}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-xs"
        >
          Launch Admin Portal
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-16 text-center space-y-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-800 text-blue-300 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-blue-400" />
          <span>Module 9 Active: Multi-Tenant Public School Websites & CMS Studio</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Enterprise Multi-Tenant School Platform & Public CMS
          </h1>

          <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A single unified SaaS codebase serving hundreds of individual school public websites, customized dynamic branding, full admissions workflows, and authenticated multi-role portals.
          </p>
        </div>

        {/* Public Multi-Tenant Websites Showcase */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 text-left space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                Multi-Tenant Website Engine (Module 9)
              </span>
              <h2 className="text-lg font-bold text-white">Live Public School Websites (Same Codebase, Unique Branding)</h2>
            </div>
            <span className="text-xs text-slate-400">Click to preview in separate branded theme</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* School 1 */}
            <a
              href="/school/greenwood-public-school"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-slate-900 border border-blue-500/30 hover:border-blue-500 hover:bg-slate-850 transition-all group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-900/60 text-blue-300 border border-blue-700/50">
                    Navy & Gold Theme
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-sm text-white">Greenwood Public School</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Nurturing intellectual curiosity, AP capstone curriculum, and championship athletics.
                </p>
              </div>
              <div className="text-[11px] font-mono text-blue-400">/school/greenwood-public-school ↗</div>
            </a>

            {/* School 2 */}
            <a
              href="/school/oakridge-international-academy"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 hover:border-emerald-500 hover:bg-slate-850 transition-all group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-700/50">
                    Emerald & Gold Theme
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-sm text-white">Oakridge International</h3>
                <p className="text-xs text-slate-400 mt-1">
                  IB World School, bilingual diplomas, and global university placements.
                </p>
              </div>
              <div className="text-[11px] font-mono text-emerald-400">/school/oakridge-international-academy ↗</div>
            </a>

            {/* School 3 */}
            <a
              href="/school/sunrise-modern-high-school"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 hover:border-amber-500 hover:bg-slate-850 transition-all group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-900/60 text-amber-300 border border-amber-700/50">
                    Crimson & Amber Theme
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-sm text-white">Sunrise Modern High</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Pioneering STEM innovations, robotics labs, and experiential arts pod.
                </p>
              </div>
              <div className="text-[11px] font-mono text-amber-400">/school/sunrise-modern-high-school ↗</div>
            </a>
          </div>
        </div>

        {/* Persona Selectors */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
            Or Enter Authenticated Applet Personas
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div
              onClick={() => handleEnterAs('SCHOOL_ADMIN')}
              className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/80 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-blue-950 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Building2 className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400" />
              </div>
              <h3 className="font-bold text-sm text-white">School Administrator</h3>
              <p className="text-xs text-slate-400 mt-1">
                Full institutional control: admissions, roll call supervision, exams, and institutional policies.
              </p>
            </div>

            <div
              onClick={() => handleEnterAs('ACCOUNTANT')}
              className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400" />
              </div>
              <h3 className="font-bold text-sm text-white">Bursar / Accountant</h3>
              <p className="text-xs text-slate-400 mt-1">
                Module 6 financial hub: fee categories, invoices, counter payments, double-entry ledger, and 11 reports.
              </p>
            </div>

            <div
              onClick={() => handleEnterAs('TEACHER')}
              className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/80 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-amber-950 text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <UserCheck className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-amber-400" />
              </div>
              <h3 className="font-bold text-sm text-white">Faculty Instructor</h3>
              <p className="text-xs text-slate-400 mt-1">
                Classroom roll call sheet, period-wise tracking, grading marks entry, and report card generation.
              </p>
            </div>

            <div
              onClick={() => handleEnterAs('STUDENT')}
              className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-800/80 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-purple-950 text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400" />
              </div>
              <h3 className="font-bold text-sm text-white">Enrolled Student</h3>
              <p className="text-xs text-slate-400 mt-1">
                Personal academic records, online fee checkout with instant receipts, attendance, and report cards.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-900">
        EduTenant SaaS • Multi-Tenant Enterprise Architecture • Modules 1–4 Verified
      </footer>
    </div>
  );
};
