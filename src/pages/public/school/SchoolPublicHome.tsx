import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Users,
  Award,
  Calendar,
  ChevronRight,
  Play,
  CheckCircle2,
  HelpCircle,
  Mail,
  Send,
  Building,
  GraduationCap,
  Quote,
  Star,
  Download,
  Flame,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { SchoolWebsiteConfig, School, Facility, SchoolNews, SchoolEvent, SchoolAchievement, SchoolVlog, SchoolFaq, PublicInquiry } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { useToast } from '../../../contexts/ToastContext';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicHome: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const { success, error } = useToast();

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [news, setNews] = useState<SchoolNews[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [achievements, setAchievements] = useState<SchoolAchievement[]>([]);
  const [vlogs, setVlogs] = useState<SchoolVlog[]>([]);
  const [faqs, setFaqs] = useState<SchoolFaq[]>([]);

  // Hero Slider Active Index
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const slides = config.heroSlides && config.heroSlides.length > 0 ? config.heroSlides : [];

  // FAQ open items state
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  // Quick Inquiry Form State
  const [inquiryName, setInquiryName] = useState<string>('');
  const [inquiryEmail, setInquiryEmail] = useState<string>('');
  const [inquiryPhone, setInquiryPhone] = useState<string>('');
  const [inquiryGrade, setInquiryGrade] = useState<string>('Grade 1');
  const [inquiryMessage, setInquiryMessage] = useState<string>('');
  const [submittingInquiry, setSubmittingInquiry] = useState<boolean>(false);

  useEffect(() => {
    if (!school) return;

    // Fetch published public content
    setFacilities(WebsiteCmsService.getPublicFacilities(school.id));
    setNews(WebsiteCmsService.getPublicNews(school.id));
    setEvents(WebsiteCmsService.getPublicEvents(school.id));
    setAchievements(WebsiteCmsService.getPublicAchievements(school.id));
    setVlogs(WebsiteCmsService.getPublicVlogs(school.id));
    setFaqs(WebsiteCmsService.getPublicFaqs(school.id));
  }, [school]);

  // Automatic hero slide rotation if multiple slides exist
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !inquiryEmail || !inquiryMessage) {
      error('Please provide your name, email, and inquiry message.');
      return;
    }

    setSubmittingInquiry(true);
    try {
      await WebsiteCmsService.submitPublicInquiry(school.slug, {
        name: inquiryName,
        email: inquiryEmail,
        phone: inquiryPhone,
        classSeekingAdmission: inquiryGrade,
        message: inquiryMessage,
      });

      success('Thank you! Your admission inquiry has been submitted to the admissions office.');
      setInquiryName('');
      setInquiryEmail('');
      setInquiryPhone('');
      setInquiryMessage('');
    } catch (err: any) {
      error(err.message || 'Failed to submit inquiry');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const primaryStyle = { backgroundColor: config.primaryColor };
  const primaryTextStyle = { color: config.primaryColor };
  const accentStyle = { backgroundColor: config.accentColor };
  const accentTextStyle = { color: config.accentColor };
  const basePath = `/school/${school.slug}`;

  // Helper renderer for individual sections according to configured homepage layout order
  const renderSection = (sectionKey: string) => {
    switch (sectionKey) {
      // ----------------------------------------------------
      // HERO SECTION
      // ----------------------------------------------------
      case 'hero':
        if (!config.showHero) return null;
        return (
          <section key="hero" className="relative min-h-[560px] lg:min-h-[640px] flex items-center bg-slate-900 text-white overflow-hidden">
            {/* Background Image Overlay */}
            <div className="absolute inset-0 z-0">
              <img
                src={
                  slides.length > 0 && slides[activeSlide]
                    ? slides[activeSlide].imageUrl
                    : config.heroBannerUrl || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80'
                }
                alt="School Campus Banner"
                className="w-full h-full object-cover object-center transition-all duration-1000 transform scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-900/40" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-20 lg:py-28 w-full">
              <div className="max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{config.siteTitle}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  {slides.length > 0 && slides[activeSlide] ? slides[activeSlide].title : config.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-normal">
                  {slides.length > 0 && slides[activeSlide] ? slides[activeSlide].subtitle : config.heroSubtitle}
                </p>

                {/* Call to Actions */}
                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <Link
                    to={config.heroCtaLink || `${basePath}/admissions`}
                    className="px-6 py-3.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all transform hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 flex items-center gap-2"
                    style={primaryStyle}
                  >
                    <span>{config.heroCtaText || 'Apply for Admission'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {config.heroSecondaryCtaText && (
                    <Link
                      to={config.heroSecondaryCtaLink || `${basePath}/facilities`}
                      className="px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all flex items-center gap-2"
                    >
                      <span>{config.heroSecondaryCtaText}</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>

                {/* Slider pagination dots if multi-slide */}
                {slides.length > 1 && (
                  <div className="flex items-center gap-2 pt-6">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-2 rounded-full transition-all ${
                          activeSlide === idx ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // STATS BAR
      // ----------------------------------------------------
      case 'stats':
        if (!config.showStats || !config.stats || config.stats.length === 0) return null;
        return (
          <section key="stats" className="bg-white border-b border-slate-200 py-8 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
                {config.stats.map((stat) => (
                  <div key={stat.id} className="text-center p-3">
                    <div className="text-2xl sm:text-4xl font-extrabold tracking-tight" style={primaryTextStyle}>
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">{stat.label}</div>
                    {stat.description && (
                      <div className="text-[11px] text-slate-500 mt-0.5">{stat.description}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // WELCOME / ABOUT SUMMARY
      // ----------------------------------------------------
      case 'welcome':
      case 'about':
        if (!config.showAbout && !config.showWelcome) return null;
        return (
          <section key="about" className="py-16 lg:py-24 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400">
                    <GraduationCap className="w-4 h-4" />
                    <span>Who We Are</span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
                    Nurturing Passion, Discipline & Intellectual Depth
                  </h2>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {config.aboutSummary || config.description}
                  </p>

                  {config.values && config.values.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {config.values.slice(0, 4).map((v) => (
                        <div key={v.id} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5" style={primaryStyle}>
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{v.title}</h4>
                            <p className="text-[11px] text-slate-500 line-clamp-2">{v.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 flex items-center gap-4">
                    <Link
                      to={`${basePath}/about`}
                      className="inline-flex items-center gap-2 text-xs font-bold transition-colors"
                      style={primaryTextStyle}
                    >
                      <span>Read Our Full Mission & Vision</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1000&auto=format&fit=crop&q=80"
                      alt="Students in classroom"
                      className="w-full h-80 sm:h-96 object-cover rounded-2xl shadow-lg border border-slate-200"
                    />
                    <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-2xl shadow-xl border border-slate-100 hidden sm:flex items-center gap-4 max-w-xs">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0" style={primaryStyle}>
                        <Award className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">National Accreditation</div>
                        <div className="text-[11px] text-slate-500">Benchmark for holistic excellence</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // PRINCIPAL'S MESSAGE
      // ----------------------------------------------------
      case 'principal':
        if (!config.principalMessage) return null;
        return (
          <section key="principal" className="py-16 bg-white border-y border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl text-white p-8 sm:p-12 shadow-xl border border-slate-800 flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
                {config.principalPhotoUrl && (
                  <div className="shrink-0 text-center">
                    <img
                      src={config.principalPhotoUrl}
                      alt={config.principalName || 'Principal'}
                      className="w-32 h-32 sm:w-44 sm:h-44 object-cover rounded-2xl border-2 border-white/20 shadow-lg mx-auto"
                    />
                    <h4 className="text-sm font-bold text-white mt-3">{config.principalName}</h4>
                    <p className="text-xs text-slate-400">{config.principalTitle || 'Principal'}</p>
                  </div>
                )}

                <div className="space-y-4 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-400">
                    <Quote className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">Message from the Head of School</h3>
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "{config.principalMessage}"
                  </p>
                  <div className="pt-2">
                    <Link
                      to={`${basePath}/about`}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                    >
                      <span>Learn more about our school leadership</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // ACADEMICS SHOWCASE
      // ----------------------------------------------------
      case 'academics':
        if (!config.showAcademics) return null;
        return (
          <section key="academics" className="py-16 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-3">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Academics & Curricula</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
                  Rigorous Curriculum for Global Success
                </h2>
                <p className="text-sm text-slate-600 mt-2">
                  Comprehensive academic sequences structured from foundational early years through Advanced Placement and secondary board honors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    01
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Primary Division (Grades 1–5)</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Experiential inquiry, foundational literacy, mathematical reasoning, computational logic, and bilingual discovery in nurturing pods.
                  </p>
                  <Link to={`${basePath}/academics`} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700">
                    <span>Curriculum Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    02
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Middle Division (Grades 6–8)</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Interdisciplinary science labs, robotics competitions, Model UN debate rhetoric, creative writing, and digital media production.
                  </p>
                  <Link to={`${basePath}/academics`} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700">
                    <span>Curriculum Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    03
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Senior High (Grades 9–12)</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Advanced Placement (AP), STEM research dissertations, pre-university counseling, and national competitive board preparation.
                  </p>
                  <Link to={`${basePath}/academics`} className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 hover:text-amber-700">
                    <span>Curriculum Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // FACILITIES CAROUSEL / GRID
      // ----------------------------------------------------
      case 'facilities':
        if (!config.showFacilities || facilities.length === 0) return null;
        return (
          <section key="facilities" className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-2">
                    <Building className="w-3.5 h-3.5" />
                    <span>Campus Infrastructure</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    World-Class Facilities Built for Exploration
                  </h2>
                </div>
                <Link
                  to={`${basePath}/facilities`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  <span>Explore All Facilities</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {facilities.slice(0, 4).map((fac) => (
                  <div key={fac.id} className="group rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs hover:shadow-lg transition-all flex flex-col">
                    <div className="h-44 overflow-hidden relative">
                      <img
                        src={fac.imageUrls[0] || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80'}
                        alt={fac.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                        {fac.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {fac.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {fac.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // ACHIEVEMENTS & WALL OF LAURELS
      // ----------------------------------------------------
      case 'achievements':
        if (!config.showAchievements || achievements.length === 0) return null;
        return (
          <section key="achievements" className="py-16 bg-slate-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 mb-2">
                    <Award className="w-3.5 h-3.5" />
                    <span>Hall of Laurels</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">
                    Celebrating Excellence & Distinctions
                  </h2>
                </div>
                <Link
                  to={`${basePath}/achievements`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
                >
                  <span>View All Honors</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {achievements.slice(0, 3).map((ach) => (
                  <div key={ach.id} className="bg-slate-800/80 border border-slate-700 rounded-2xl overflow-hidden p-5 flex flex-col justify-between">
                    <div>
                      {ach.image && (
                        <img
                          src={ach.image}
                          alt={ach.title}
                          className="w-full h-40 object-cover rounded-xl mb-4"
                        />
                      )}
                      <div className="flex items-center justify-between text-xs text-amber-400 mb-2 font-semibold">
                        <span>{ach.category}</span>
                        <span>{ach.date}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white leading-snug">{ach.title}</h3>
                      <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // LATEST NEWS & ANNOUNCEMENTS
      // ----------------------------------------------------
      case 'news':
        if (!config.showNews || news.length === 0) return null;
        return (
          <section key="news" className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-2">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Campus Dispatches</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Latest News & Official Announcements
                  </h2>
                </div>
                <Link
                  to={`${basePath}/news`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  <span>Read News Archive</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news.slice(0, 3).map((item) => (
                  <article key={item.id} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
                    {item.coverImage && (
                      <div className="h-44 overflow-hidden">
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1.5">
                          <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : 'Recent'}</span>
                          {item.author && <span>• {item.author}</span>}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                          {item.excerpt || item.content}
                        </p>
                      </div>
                      <Link
                        to={`${basePath}/news/${item.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 pt-2 border-t border-slate-100"
                      >
                        <span>Read Full Story</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // EVENTS CALENDAR SPOTLIGHT
      // ----------------------------------------------------
      case 'events':
        if (!config.showEvents || events.length === 0) return null;
        return (
          <section key="events" className="py-16 bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Academic & Cultural Calendar</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Upcoming Events & Dates
                  </h2>
                </div>
                <Link
                  to={`${basePath}/events`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  <span>View Full Calendar</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.slice(0, 4).map((evt) => (
                  <div key={evt.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start gap-4 hover:shadow-md transition-all">
                    <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-100 flex flex-col items-center justify-center text-blue-700 shrink-0">
                      <span className="text-[10px] font-bold uppercase">
                        {new Date(evt.eventDate).toLocaleString('default', { month: 'short' })}
                      </span>
                      <span className="text-lg font-extrabold leading-none">
                        {new Date(evt.eventDate).getDate()}
                      </span>
                    </div>

                    <div className="flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {evt.category} • {evt.startTime}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{evt.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{evt.description}</p>
                      {evt.location && (
                        <div className="text-[11px] text-slate-400 mt-2 font-medium">
                          📍 {evt.location}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // CAMPUS VLOGS & STUDENT LIFE
      // ----------------------------------------------------
      case 'vlogs':
      case 'student_life':
        if (!config.showVlogs && !config.showStudentLife) return null;
        return (
          <section key="vlogs" className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100 mb-2">
                    <Play className="w-3.5 h-3.5" />
                    <span>Campus Stories & Vlogs</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Experience Student Life in Motion
                  </h2>
                </div>
                <Link
                  to={`${basePath}/student-life`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700"
                >
                  <span>Explore Student Life</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vlogs.slice(0, 3).map((vlog) => (
                  <div key={vlog.id} className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all">
                    <div className="relative h-48 overflow-hidden bg-slate-950">
                      <img
                        src={vlog.thumbnail}
                        alt={vlog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] font-bold uppercase text-purple-600">{vlog.category}</span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">{vlog.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{vlog.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // TESTIMONIALS
      // ----------------------------------------------------
      case 'testimonials':
        if (!config.showTestimonials || !config.testimonials || config.testimonials.length === 0) return null;
        return (
          <section key="testimonials" className="py-16 bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-3">
                  <Quote className="w-3.5 h-3.5" />
                  <span>Voices of Greenwood</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  What Parents & Alumni Say
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {config.testimonials.map((test) => (
                  <div key={test.id} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1 text-amber-400 mb-4">
                        {[...Array(test.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed italic">
                        "{test.quote}"
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-6 mt-6 border-t border-slate-100">
                      {test.avatarUrl && (
                        <img
                          src={test.avatarUrl}
                          alt={test.author}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{test.author}</h4>
                        <p className="text-[11px] text-slate-500">{test.year || test.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // ADMISSIONS CTA & INQUIRY FORM
      // ----------------------------------------------------
      case 'admissions_cta':
        if (!config.showAdmissions) return null;
        return (
          <section key="admissions_cta" className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="bg-gradient-to-r from-blue-700 to-indigo-900 rounded-3xl text-white p-8 sm:p-12 shadow-xl overflow-hidden relative">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      Session {config.admissionConfig?.academicYear || '2026-2027'}
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                      Begin Your Child's Journey of Academic Distinction
                    </h2>
                    <p className="text-sm text-blue-100 max-w-xl leading-relaxed">
                      {config.admissionConfig?.eligibility ||
                        'Admissions are now open for prospective students across all grade levels. Discover our supportive environment and rigorous curriculum.'}
                    </p>
                    <div className="pt-2 flex flex-wrap gap-4">
                      <Link
                        to={`${basePath}/admissions`}
                        className="px-6 py-3 rounded-xl bg-white text-blue-900 text-xs font-bold shadow-md hover:bg-blue-50 transition-all"
                      >
                        Complete Admission Guide
                      </Link>
                      <Link
                        to={`${basePath}/downloads`}
                        className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-all flex items-center gap-2"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Prospectus</span>
                      </Link>
                    </div>
                  </div>

                  {/* Fast Inquiry Box */}
                  <div className="lg:col-span-5 bg-white text-slate-900 p-6 rounded-2xl shadow-xl border border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 mb-1">Quick Admission Inquiry</h3>
                    <p className="text-xs text-slate-500 mb-4">Leave your details for our admissions officer to get in touch.</p>

                    <form onSubmit={handleInquirySubmit} className="space-y-3">
                      <div>
                        <input
                          type="text"
                          required
                          placeholder="Parent / Student Full Name"
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          value={inquiryEmail}
                          onChange={(e) => setInquiryEmail(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                        />
                        <input
                          type="tel"
                          placeholder="Phone Number"
                          value={inquiryPhone}
                          onChange={(e) => setInquiryPhone(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <select
                          value={inquiryGrade}
                          onChange={(e) => setInquiryGrade(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-white"
                        >
                          <option value="Kindergarten">Kindergarten / Nursery</option>
                          <option value="Grade 1">Grade 1</option>
                          <option value="Grade 6">Grade 6 (Middle School)</option>
                          <option value="Grade 9">Grade 9 (High School)</option>
                          <option value="Grade 11">Grade 11 (AP / Senior High)</option>
                        </select>
                      </div>
                      <div>
                        <textarea
                          rows={2}
                          required
                          placeholder="Questions regarding programs, fees, or campus visits..."
                          value={inquiryMessage}
                          onChange={(e) => setInquiryMessage(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingInquiry}
                        className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{submittingInquiry ? 'Submitting...' : 'Send Inquiry'}</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // FAQS ACCORDION
      // ----------------------------------------------------
      case 'faq':
        if (!config.showFaq || faqs.length === 0) return null;
        return (
          <section key="faq" className="py-16 bg-slate-50 border-t border-slate-200">
            <div className="max-w-4xl mx-auto px-4 sm:px-8">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 mb-2">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Frequently Asked Questions</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Got Questions? We Have Answers
                </h2>
              </div>

              <div className="space-y-3">
                {faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs transition-all">
                      <button
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 focus:outline-hidden"
                      >
                        <span className="text-xs sm:text-sm font-bold text-slate-900">{faq.question}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="text-center mt-8">
                <Link
                  to={`${basePath}/faq`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  <span>View All Frequently Asked Questions</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </section>
        );

      // ----------------------------------------------------
      // CONTACT & MAP SUMMARY
      // ----------------------------------------------------
      case 'contact':
        if (!config.showContact) return null;
        return (
          <section key="contact" className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
                    <Mail className="w-3.5 h-3.5" />
                    <span>Get in Touch</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Visit Our Campus or Reach Out to Our Admissions Desk
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    We welcome prospective students and families for personalized campus walkthroughs and departmental consultations.
                  </p>

                  <div className="space-y-3 pt-2 text-xs text-slate-700">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                        📍
                      </div>
                      <span>{config.contactConfig?.address || school.address}, {config.contactConfig?.city || school.city}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                        📞
                      </div>
                      <span>{config.contactConfig?.phone || school.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                        ✉️
                      </div>
                      <span>{config.contactConfig?.email || school.email}</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={`${basePath}/contact`}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all inline-flex items-center gap-2"
                    >
                      <span>Full Contact Directory</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  {/* Visual Campus Map Preview Box */}
                  <div className="rounded-3xl border border-slate-200 overflow-hidden bg-slate-100 h-80 relative flex items-center justify-center text-center p-6 shadow-xs">
                    <div className="space-y-3 max-w-sm">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md">
                        📍
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{config.siteTitle} Main Campus</h4>
                      <p className="text-xs text-slate-500">
                        {config.contactConfig?.address || school.address}
                      </p>
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(`${config.siteTitle} ${school.city}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-50 transition-all"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  const sectionsOrder =
    config.homepageSectionsOrder && config.homepageSectionsOrder.length > 0
      ? config.homepageSectionsOrder
      : ['hero', 'stats', 'welcome', 'academics', 'facilities', 'principal', 'achievements', 'news', 'events', 'admissions_cta', 'faq', 'contact'];

  return <div>{sectionsOrder.map((sectionKey) => renderSection(sectionKey))}</div>;
};
