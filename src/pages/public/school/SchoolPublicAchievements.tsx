import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Award, Sparkles, Trophy, Star, ShieldCheck } from 'lucide-react';
import { SchoolWebsiteConfig, School, SchoolAchievement } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicAchievements: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [achievements, setAchievements] = useState<SchoolAchievement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    if (!school) return;
    const pubAchievements = WebsiteCmsService.getPublicAchievements(school.id);
    setAchievements(pubAchievements);
  }, [school]);

  const categories = ['ALL', ...Array.from(new Set(achievements.map((a) => a.category)))];

  const filteredAchievements = achievements.filter(
    (a) => selectedCategory === 'ALL' || a.category === selectedCategory
  );

  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>Wall of Laurels</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Honors & Achievements
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Honoring exceptional student distinctions across national STEM Olympiads, athletic tournaments, artistic exhibitions, and academic merit scholarships.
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

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredAchievements.map((ach) => (
            <div
              key={ach.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              {ach.image && (
                <div className="h-52 overflow-hidden relative">
                  <img
                    src={ach.image}
                    alt={ach.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-md">
                    {ach.category}
                  </span>
                </div>
              )}

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {ach.date}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">{ach.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{ach.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Institution Laurel</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs">
            No achievements listed in this category.
          </div>
        )}
      </div>
    </div>
  );
};
