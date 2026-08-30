import React from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { GraduationCap, Award, Compass, Heart, Shield, Users, CheckCircle, Quote } from 'lucide-react';
import { SchoolWebsiteConfig, School } from '../../../types';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicAbout: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();

  const primaryStyle = { backgroundColor: config.primaryColor };
  const primaryTextStyle = { color: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Hero Breadcrumb Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Compass className="w-3.5 h-3.5" />
            <span>Our Heritage & Philosophy</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            About {config.siteTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {config.aboutSummary || config.description}
          </p>
        </div>

        {/* Mission, Vision, and Values Bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Mission */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold" style={primaryStyle}>
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {config.mission ||
                'To cultivate intellectually curious, socially responsible, and globally minded lifelong learners who contribute positively to society.'}
            </p>
          </div>

          {/* Vision */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Our Vision</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {config.vision ||
                'To stand as a beacon of academic rigor, progressive pedagogy, and character-driven global leadership.'}
            </p>
          </div>
        </div>

        {/* Core Values */}
        {config.values && config.values.length > 0 && (
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xs space-y-8">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="text-2xl font-bold text-slate-900">Core Values That Guide Us</h2>
              <p className="text-xs text-slate-500 mt-1">The foundational pillars governing student life, scholarship, and community.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {config.values.map((val) => (
                <div key={val.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={primaryStyle}>
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{val.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{val.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History & Inception */}
        {config.history && (
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 rounded-3xl text-white p-8 sm:p-12 shadow-xl border border-slate-800">
            <div className="max-w-3xl space-y-4">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Our History & Growth</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Three Decades of Educational Pioneering</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{config.history}</p>
            </div>
          </div>
        )}

        {/* Leadership & Principal Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Principal Card */}
          {config.principalMessage && (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-6 items-start">
              {config.principalPhotoUrl && (
                <img
                  src={config.principalPhotoUrl}
                  alt={config.principalName || 'Principal'}
                  className="w-28 h-28 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">School Leadership</span>
                <h3 className="text-base font-bold text-slate-900">{config.principalName}</h3>
                <p className="text-xs text-slate-500 font-medium">{config.principalTitle || 'Principal & Head of School'}</p>
                <p className="text-xs text-slate-600 italic pt-2 border-t border-slate-100">
                  "{config.principalMessage}"
                </p>
              </div>
            </div>
          )}

          {/* Management / Board Card */}
          {config.managementMessage && (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-6 items-start">
              {config.managementPhotoUrl && (
                <img
                  src={config.managementPhotoUrl}
                  alt="Management"
                  className="w-28 h-28 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Board of Trustees</span>
                <h3 className="text-base font-bold text-slate-900">Governance & Academic Oversight</h3>
                <p className="text-xs text-slate-500 font-medium">Board of Governors</p>
                <p className="text-xs text-slate-600 italic pt-2 border-t border-slate-100">
                  "{config.managementMessage}"
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
