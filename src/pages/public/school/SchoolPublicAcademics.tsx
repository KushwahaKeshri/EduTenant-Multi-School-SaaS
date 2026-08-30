import React from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { BookOpen, Layers, Award, Calendar, CheckCircle2, ChevronRight, Download } from 'lucide-react';
import { SchoolWebsiteConfig, School } from '../../../types';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicAcademics: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const basePath = `/school/${school.slug}`;
  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic Curriculum</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Academic Excellence & Programs
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our instructional roadmap combines deep conceptual rigor, multidisciplinary research, and personalized mentorship to prepare scholars for leading global universities.
          </p>
        </div>

        {/* Divisions Breakdown */}
        <div className="space-y-8">
          {/* Primary Division */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Foundation Stage</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Primary School (Grades 1 – 5)</h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Focuses on foundational literacy, mathematical reasoning, computational fluency, visual arts, and emotional intelligence.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-blue-600">
                <CheckCircle2 className="w-4 h-4" />
                <span>Small Pod Learning (12:1 Ratio)</span>
              </div>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Language & Phonics</h4>
                <p className="text-[11px] text-slate-500 mt-1">Guided reading libraries, phonetics mastery, and creative storytelling.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Hands-on STEM</h4>
                <p className="text-[11px] text-slate-500 mt-1">Introductory robotics, sensory science experiments, and basic coding.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Arts & Movement</h4>
                <p className="text-[11px] text-slate-500 mt-1">Instrumental music, swimming fundamentals, and physical coordination.</p>
              </div>
            </div>
          </div>

          {/* Middle Division */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Preparatory Stage</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Middle School (Grades 6 – 8)</h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Encourages analytical inquiry, scientific lab method, Model UN debate rhetoric, and multidisciplinary project exhibitions.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                <span>Lab Science & Coding Modules</span>
              </div>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Advanced Mathematics</h4>
                <p className="text-[11px] text-slate-500 mt-1">Pre-Algebra, Euclidean Geometry, and algorithmic logic structures.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Natural Sciences</h4>
                <p className="text-[11px] text-slate-500 mt-1">Physics, Chemistry, and Biology in specialized wet/dry lab suites.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Global Languages</h4>
                <p className="text-[11px] text-slate-500 mt-1">Electives in French, Spanish, German, Mandarin, and Sanskrit.</p>
              </div>
            </div>
          </div>

          {/* Senior High */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Secondary & Pre-University</span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">High School (Grades 9 – 12)</h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Rigorous preparation with Advanced Placement (AP) courses, board examinations, capstone research dissertations, and university placement advising.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-amber-600">
                <CheckCircle2 className="w-4 h-4" />
                <span>AP Capstone & College Counseling</span>
              </div>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">AP Capstone Seminar</h4>
                <p className="text-[11px] text-slate-500 mt-1">Peer-reviewed dissertations and interdisciplinary research defense.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">College Admissions Advisory</h4>
                <p className="text-[11px] text-slate-500 mt-1">Tailored portfolio building, essay review, and standardized testing prep.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Leadership Capstone</h4>
                <p className="text-[11px] text-slate-500 mt-1">Student council, civic internships, and entrepreneurship incubator.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Curriculum CTA */}
        <div className="bg-slate-900 rounded-3xl text-white p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-4">
          <h3 className="text-xl sm:text-2xl font-bold">Download Full Academic Prospectus</h3>
          <p className="text-xs text-slate-300">
            Access detailed course descriptions, grading scales, examination patterns, and university placement records.
          </p>
          <div className="pt-2 flex justify-center gap-4">
            <Link
              to={`${basePath}/downloads`}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Academic Guide (PDF)</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
