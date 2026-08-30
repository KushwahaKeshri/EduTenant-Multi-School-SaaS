import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, MapPin, Sparkles, Filter } from 'lucide-react';
import { SchoolWebsiteConfig, School, SchoolEvent } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicEvents: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    if (!school) return;
    const pubEvents = WebsiteCmsService.getPublicEvents(school.id);
    setEvents(pubEvents);
  }, [school]);

  const categories = ['ALL', ...Array.from(new Set(events.map((e) => e.category)))];

  const filteredEvents = events.filter(
    (e) => selectedCategory === 'ALL' || e.category === selectedCategory
  );

  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Academic & Cultural Dates</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Events & Calendars
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Stay informed about open houses, symposiums, Model UN assemblies, sports meets, and parent-teacher milestones.
          </p>
        </div>

        {/* Filter Categories */}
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

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => {
            const dateObj = new Date(evt.eventDate);
            return (
              <div
                key={evt.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {evt.coverImage && (
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={evt.coverImage}
                      alt={evt.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                      {evt.category}
                    </span>
                  </div>
                )}

                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold uppercase">
                          {dateObj.toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-lg font-black leading-none">{dateObj.getDate()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-blue-600">{evt.category}</span>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{evt.title}</h3>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{evt.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{evt.startTime} {evt.endTime ? `– ${evt.endTime}` : ''}</span>
                    </div>
                    {evt.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{evt.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs">
            No events scheduled under this category.
          </div>
        )}
      </div>
    </div>
  );
};
