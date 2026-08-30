import React, { useState, useEffect } from 'react';
import {
  Globe,
  Palette,
  Layout,
  Layers,
  Save,
  ExternalLink,
  Eye,
  Sliders,
  Sparkles,
  CheckCircle,
  Building,
  Flame,
  Calendar,
  Image as ImageIcon,
  MessageSquare,
  Award,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { SchoolWebsiteConfig, School } from '../../../types';
import { Link } from 'react-router-dom';

export const SchoolCmsDashboard: React.FC = () => {
  const { currentUser: user } = useAuth();
  const { success, error } = useToast();

  const [school, setSchool] = useState<School | null>(null);
  const [config, setConfig] = useState<SchoolWebsiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'BRANDING' | 'SECTIONS' | 'CONTENT' | 'ADMISSION' | 'CONTACT'>('BRANDING');

  useEffect(() => {
    if (!user || !user.schoolId) return;

    try {
      const sch = WebsiteCmsService.getSchoolById(user.schoolId);
      setSchool(sch);

      const cfg = WebsiteCmsService.getSchoolWebsiteConfig(user.schoolId);
      if (cfg) {
        setConfig(cfg);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load school CMS configuration');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleSave = () => {
    if (!user || !config) return;
    setSaving(true);
    try {
      WebsiteCmsService.updateSchoolWebsiteConfig(user, config.schoolId, config);
      success('Public website configuration published successfully!');
    } catch (err: any) {
      error(err.message || 'Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (field: 'primaryColor' | 'secondaryColor' | 'accentColor', color: string) => {
    if (!config) return;
    setConfig({ ...config, [field]: color });
  };

  const moveSection = (index: number, direction: 'UP' | 'DOWN') => {
    if (!config) return;
    const list = [...config.homepageSectionsOrder];
    const targetIdx = direction === 'UP' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    setConfig({ ...config, homepageSectionsOrder: list });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!config || !school) {
    return (
      <div className="p-8 text-center text-slate-500">
        School website configuration not initialized.
      </div>
    );
  }

  const publicUrl = `/school/${school.slug}`;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            <Globe className="w-4 h-4" />
            <span>Public School Website CMS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {school.name} Portal & CMS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Customize branding, configure content modules, and manage public admissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={publicUrl}
            target="_blank"
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-2 shadow-xs"
          >
            <Eye className="w-4 h-4 text-slate-500" />
            <span>Live Preview</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'BRANDING', label: 'Theme & Branding', icon: Palette },
          { key: 'SECTIONS', label: 'Homepage Sections', icon: Layout },
          { key: 'CONTENT', label: 'Hero & Mission', icon: Sparkles },
          { key: 'ADMISSION', label: 'Admissions Config', icon: Sliders },
          { key: 'CONTACT', label: 'Contact & Map', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Theme & Branding */}
      {activeTab === 'BRANDING' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-8">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Color Palette & Visual Identity</h2>
            <p className="text-xs text-slate-500">Define the theme colors applied dynamically to the public website.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-800">Primary Brand Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={config.primaryColor}
                  onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                  className="text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 bg-white w-full uppercase"
                />
              </div>
              <p className="text-[11px] text-slate-500">Headers, buttons, primary highlights</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-800">Secondary Accent</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.secondaryColor}
                  onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={config.secondaryColor}
                  onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                  className="text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 bg-white w-full uppercase"
                />
              </div>
              <p className="text-[11px] text-slate-500">Footer, contrasts, dark backgrounds</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-800">Highlight Accent</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300"
                />
                <input
                  type="text"
                  value={config.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 bg-white w-full uppercase"
                />
              </div>
              <p className="text-[11px] text-slate-500">Badges, gold stars, accolades</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Website Title</label>
              <input
                type="text"
                value={config.siteTitle}
                onChange={(e) => setConfig({ ...config, siteTitle: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Header Style Variant</label>
              <select
                value={config.headerStyle}
                onChange={(e: any) => setConfig({ ...config, headerStyle: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-white"
              >
                <option value="STICKY">Sticky Nav with Quick Action Buttons</option>
                <option value="CLASSIC">Classic Static Navigation Bar</option>
                <option value="MINIMAL">Minimal Center-Aligned Bar</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Homepage Section Order & Visibility */}
      {activeTab === 'SECTIONS' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Homepage Section Order & Visibility</h2>
            <p className="text-xs text-slate-500">Toggle sections on/off and reorder them with one-click arrows.</p>
          </div>

          <div className="space-y-3">
            {config.homepageSectionsOrder.map((sectionKey, idx) => (
              <div
                key={sectionKey}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 capitalize">
                      {sectionKey.replace('_', ' ')} Section
                    </h4>
                    <span className="text-[11px] text-slate-500">Key: {sectionKey}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => moveSection(idx, 'UP')}
                    disabled={idx === 0}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveSection(idx, 'DOWN')}
                    disabled={idx === config.homepageSectionsOrder.length - 1}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Content, Hero & Principal */}
      {activeTab === 'CONTENT' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Hero Banner & Leadership Messages</h2>
            <p className="text-xs text-slate-500">Configure welcome messages, headlines, and leadership quotes.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hero Main Title</label>
              <input
                type="text"
                value={config.heroTitle}
                onChange={(e) => setConfig({ ...config, heroTitle: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hero Subtitle</label>
              <input
                type="text"
                value={config.heroSubtitle}
                onChange={(e) => setConfig({ ...config, heroSubtitle: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Hero Banner Image URL</label>
            <input
              type="url"
              value={config.heroBannerUrl}
              onChange={(e) => setConfig({ ...config, heroBannerUrl: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Principal / Head of School Name</label>
              <input
                type="text"
                value={config.principalName || ''}
                onChange={(e) => setConfig({ ...config, principalName: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Principal Photo URL</label>
              <input
                type="url"
                value={config.principalPhotoUrl || ''}
                onChange={(e) => setConfig({ ...config, principalPhotoUrl: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Principal's Welcome Message</label>
            <textarea
              rows={3}
              value={config.principalMessage || ''}
              onChange={(e) => setConfig({ ...config, principalMessage: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Admissions Configuration */}
      {activeTab === 'ADMISSION' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Admission Process & Eligibility Controls</h2>
            <p className="text-xs text-slate-500">Configure academic session labels, eligibility criteria, and instructions.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Session Year</label>
              <input
                type="text"
                value={config.admissionConfig?.academicYear || '2026-2027'}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    admissionConfig: {
                      ...config.admissionConfig!,
                      academicYear: e.target.value,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age & Eligibility Summary</label>
              <input
                type="text"
                value={config.admissionConfig?.eligibility || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    admissionConfig: {
                      ...config.admissionConfig!,
                      eligibility: e.target.value,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Contact & Location */}
      {activeTab === 'CONTACT' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Public Contact & Campus Address</h2>
            <p className="text-xs text-slate-500">Information displayed on the public footer and contact directory.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Campus Physical Address</label>
              <input
                type="text"
                value={config.contactConfig?.address || school.address}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contactConfig: {
                      ...config.contactConfig!,
                      address: e.target.value,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary Phone</label>
              <input
                type="text"
                value={config.contactConfig?.phone || school.phone}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contactConfig: {
                      ...config.contactConfig!,
                      phone: e.target.value,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admissions / General Email</label>
              <input
                type="email"
                value={config.contactConfig?.email || school.email}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contactConfig: {
                      ...config.contactConfig!,
                      email: e.target.value,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
