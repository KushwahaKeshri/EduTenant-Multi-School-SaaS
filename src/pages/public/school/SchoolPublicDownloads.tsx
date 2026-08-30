import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download, FileText, Calendar, DollarSign, Shield, BookOpen, Sparkles } from 'lucide-react';
import { SchoolWebsiteConfig, School, SchoolDownload } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { useToast } from '../../../contexts/ToastContext';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicDownloads: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const { success } = useToast();
  const [downloads, setDownloads] = useState<SchoolDownload[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    if (!school) return;
    const items = WebsiteCmsService.getPublicDownloads(school.id);
    setDownloads(items);
  }, [school]);

  const categories = ['ALL', ...Array.from(new Set(downloads.map((d) => d.category)))];

  const filtered = downloads.filter(
    (d) => selectedCategory === 'ALL' || d.category === selectedCategory
  );

  const handleDownload = (item: SchoolDownload) => {
    // In production, triggers download or window.open
    success(`Downloading ${item.title} (${item.fileSize || 'PDF'})...`);
  };

  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Download className="w-3.5 h-3.5" />
            <span>Document Repository</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Official Downloads & Forms
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Access official academic handbooks, printable admission application forms, fee schedule sheets, and institutional calendars.
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              style={selectedCategory === cat ? primaryStyle : undefined}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Download Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 px-2.5 py-1 rounded-lg bg-blue-50">
                    {item.category}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {(item.fileType || 'PDF').toUpperCase()} • {item.fileSize || '2.4 MB'}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Official PDF Document
                </span>
                <button
                  onClick={() => handleDownload(item)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs">
            No downloadable documents found in this category.
          </div>
        )}
      </div>
    </div>
  );
};
