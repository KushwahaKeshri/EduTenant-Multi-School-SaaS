import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Users, GraduationCap, Award, BookOpen, Search, ShieldCheck } from 'lucide-react';
import { SchoolWebsiteConfig, School } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicFaculty: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (!school) return;
    const load = async () => {
      const publicFaculty = await WebsiteCmsService.getPublicFaculty(school.id);
      setFacultyList(publicFaculty);
    };
    load();
  }, [school]);

  const departments = ['ALL', ...Array.from(new Set(facultyList.map((f) => f.department).filter(Boolean)))];

  const filteredFaculty = facultyList.filter((teacher) => {
    const name = teacher.fullName || `${teacher.firstName} ${teacher.lastName}` || '';
    const matchesDept = selectedDept === 'ALL' || teacher.department === selectedDept;
    const matchesSearch =
      searchQuery === '' ||
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (teacher.specialization && teacher.specialization.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.department && teacher.department.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDept && matchesSearch;
  });

  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Users className="w-3.5 h-3.5" />
            <span>Distinguished Educators</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Our Faculty & Mentors
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our teachers bring extensive academic credentials, doctoral research experience, and a profound commitment to mentorship and character development.
          </p>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Department Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedDept === dept
                    ? 'text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                style={selectedDept === dept ? primaryStyle : undefined}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search faculty by name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
            />
          </div>
        </div>

        {/* Faculty Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFaculty.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-all space-y-4">
              <div className="flex items-start gap-4">
                <img
                  src={
                    f.photoUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
                  }
                  alt={f.displayName}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 truncate">{f.displayName}</h3>
                  <p className="text-xs font-semibold text-blue-600">{f.designation || 'Faculty Member'}</p>
                  <p className="text-[11px] text-slate-500">{f.department || 'Academic Department'}</p>
                </div>
              </div>

              {f.publicBio && (
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 italic">
                  "{f.publicBio}"
                </p>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                {f.qualification && (
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-700">{f.qualification}</span>
                  </div>
                )}
                {f.specialization && (
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Specialization: {f.specialization}</span>
                  </div>
                )}
                {f.experienceYears && (
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{f.experienceYears} Years Academic Experience</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredFaculty.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-xs">
            No faculty members found matching your search criteria.
          </div>
        )}
      </div>
    </div>
  );
};
