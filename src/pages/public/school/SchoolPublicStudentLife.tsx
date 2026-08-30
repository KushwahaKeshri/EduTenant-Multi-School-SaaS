import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Play, Sparkles, Activity, Music, Compass, Award, CheckCircle2 } from 'lucide-react';
import { SchoolWebsiteConfig, School, SchoolVlog } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicStudentLife: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [vlogs, setVlogs] = useState<SchoolVlog[]>([]);
  const [selectedVlog, setSelectedVlog] = useState<SchoolVlog | null>(null);

  useEffect(() => {
    if (!school) return;
    const pubVlogs = WebsiteCmsService.getPublicVlogs(school.id);
    setVlogs(pubVlogs);
  }, [school]);

  const studentLifeItems = config.studentLifeItems || [];
  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100">
            <Activity className="w-3.5 h-3.5" />
            <span>Co-Curricular & Student Life</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Vibrant Student Experience & Clubs
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Beyond academic classrooms, our students lead 48+ student organizations, perform in orchestral concerts, and compete on championship athletic teams.
          </p>
        </div>

        {/* Clubs & Activities Grid */}
        {studentLifeItems.length > 0 && (
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="text-2xl font-bold text-slate-900">Student Guilds & Societies</h2>
              <p className="text-xs text-slate-500 mt-1">Student-led initiatives fostering innovation and teamwork.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {studentLifeItems.map((item) => (
                <div key={item.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                  {item.imageUrl && (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-purple-600 tracking-wider">
                        {item.category}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{item.title}</h3>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.description}</p>
                    </div>

                    {item.highlights && item.highlights.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-1">
                        {item.highlights.map((h, i) => (
                          <div key={i} className="flex items-center gap-2 text-[11px] text-slate-600">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Campus Vlogs Section */}
        <div className="space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900">Campus Video Dispatches & Vlogs</h2>
            <p className="text-xs text-slate-500 mt-1">Watch real students document their day-to-day academic and athletic journeys.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vlogs.map((vlog) => (
              <div
                key={vlog.id}
                onClick={() => setSelectedVlog(vlog)}
                className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-52 overflow-hidden bg-slate-950">
                  <img
                    src={vlog.thumbnail}
                    alt={vlog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                    {vlog.videoType}
                  </span>
                </div>

                <div className="p-6 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-purple-600">{vlog.category}</span>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2">{vlog.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{vlog.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Video Player Modal */}
        {selectedVlog && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-3xl max-w-3xl w-full p-6 text-white space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">{selectedVlog.title}</h3>
                <button
                  onClick={() => setSelectedVlog(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  Close
                </button>
              </div>

              <div className="aspect-video bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800">
                <p className="text-xs text-slate-400 p-4 text-center">
                  Video Stream Simulation ({selectedVlog.videoUrl})
                </p>
              </div>

              <p className="text-xs text-slate-300">{selectedVlog.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
