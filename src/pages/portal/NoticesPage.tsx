import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { PortalService } from '../../services/portalService';
import { SchoolNotice, NoticeCategory } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import {
  Bell,
  Calendar,
  Download,
  FileText,
  Search,
  Tag,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const CATEGORIES: Array<{ key: 'ALL' | NoticeCategory; label: string }> = [
  { key: 'ALL', label: 'All Notices' },
  { key: 'ACADEMIC', label: 'Academic' },
  { key: 'EXAM', label: 'Examinations' },
  { key: 'FEE', label: 'Fees & Finance' },
  { key: 'HOLIDAY', label: 'Holidays' },
  { key: 'EVENT', label: 'Campus Events' },
  { key: 'GENERAL', label: 'General' },
];

export const NoticesPage: React.FC = () => {
  const { isParent, activeStudent } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [notices, setNotices] = useState<SchoolNotice[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | NoticeCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNotice, setActiveNotice] = useState<SchoolNotice | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadNotices = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const data = await PortalService.getNotices(schoolId, currentUser);
        setNotices(data);
      } catch (err) {
        console.error('Failed to load notices:', err);
      } finally {
        setLoading(false);
      }
    };
    loadNotices();
  }, [schoolId, currentUser]);

  const filteredNotices = notices.filter((n) => {
    const matchesCategory = selectedCategory === 'ALL' || n.category === selectedCategory;
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDownloadAttachment = (notice: SchoolNotice) => {
    showToast(`Downloading official circular: ${notice.attachmentName || 'Circular.pdf'}`, 'success');
  };

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      <PageHeader
        title="Institutional Notice Board & Circulars"
        description="Official school announcements, examination schedules, fee deadlines, and holiday notices published by school administration."
      />

      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search circulars, keywords or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading school notices...</div>
      ) : filteredNotices.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-slate-500 text-xs">
          No circulars or notices found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotices.map((notice) => {
            const isUrgent = notice.priority === 'URGENT';
            const isHigh = notice.priority === 'HIGH';

            return (
              <div
                key={notice.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase">
                      {notice.category}
                    </span>
                    <Badge variant={isUrgent ? 'red' : isHigh ? 'amber' : 'blue'}>
                      {notice.priority}
                    </Badge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {notice.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {notice.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(notice.publishedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>

                  <div className="flex items-center gap-2">
                    {notice.attachmentName && (
                      <button
                        onClick={() => handleDownloadAttachment(notice)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        title="Download Attachment"
                      >
                        <Download className="w-3 h-3" />
                        <span className="truncate max-w-[120px]">{notice.attachmentName}</span>
                      </button>
                    )}
                    <button
                      onClick={() => setActiveNotice(notice)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-semibold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Read Full</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Notice Detail Dialog */}
      {activeNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            {/* Header with official notice styling */}
            <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                    {activeNotice.category}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold">
                    Priority: {activeNotice.priority}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
                  {activeNotice.title}
                </h3>
                <p className="text-[11px] text-blue-100">
                  Published: {new Date(activeNotice.publishedAt).toLocaleString()} • Target: {activeNotice.targetAudience}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNotice(null)}
                className="text-white/80 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 whitespace-pre-wrap leading-relaxed text-sm">
                {activeNotice.description}
              </div>

              {activeNotice.attachmentName && (
                <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/40 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {activeNotice.attachmentName}
                      </div>
                      <div className="text-[11px] text-slate-500">Official Circular File • 520 KB</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownloadAttachment(activeNotice)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-500 text-[11px]">
                <span>Issued by Office of the Principal & Academic Dean</span>
                <span>Verified Circular Document</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
