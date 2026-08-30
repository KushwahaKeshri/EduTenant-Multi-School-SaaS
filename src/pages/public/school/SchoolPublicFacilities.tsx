import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building, Sparkles, Image as ImageIcon, ChevronRight } from 'lucide-react';
import { SchoolWebsiteConfig, School, Facility } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicFacilities: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);

  useEffect(() => {
    if (!school) return;
    const list = WebsiteCmsService.getPublicFacilities(school.id);
    setFacilities(list);
  }, [school]);

  const categories = ['ALL', ...Array.from(new Set(facilities.map((f) => f.category)))];

  const filteredFacilities = facilities.filter((f) =>
    selectedCategory === 'ALL' ? true : f.category === selectedCategory
  );

  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Building className="w-3.5 h-3.5" />
            <span>Campus Infrastructure</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Facilities & Learning Spaces
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our campus features state-of-the-art laboratory research suites, championship athletic complexes, digital acoustic auditoriums, and resource-rich libraries.
          </p>
        </div>

        {/* Category Filters */}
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

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFacilities.map((fac) => (
            <div
              key={fac.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group cursor-pointer"
              onClick={() => setSelectedFacility(fac)}
            >
              <div className="h-56 overflow-hidden relative">
                <img
                  src={fac.imageUrls[0] || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80'}
                  alt={fac.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                  {fac.category}
                </span>
                {fac.imageUrls.length > 1 && (
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/90 text-slate-900 flex items-center gap-1 shadow-sm">
                    <ImageIcon className="w-3 h-3" />
                    <span>+{fac.imageUrls.length - 1} photos</span>
                  </span>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {fac.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {fac.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                  <span>View Photos & Specs</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal for detailed facility photos */}
        {selectedFacility && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">
                    {selectedFacility.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{selectedFacility.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedFacility(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedFacility.imageUrls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`${selectedFacility.name} photo ${idx + 1}`}
                    className="w-full h-48 object-cover rounded-2xl border border-slate-200"
                  />
                ))}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{selectedFacility.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
