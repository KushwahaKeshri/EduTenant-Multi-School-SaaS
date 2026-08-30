import React, { useState, useEffect } from 'react';
import { useParams, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Linkedin,
  ArrowUpRight,
  CheckCircle,
  FileText,
  UserCheck,
  Shield,
  Layers,
  Eye,
  Settings,
} from 'lucide-react';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { SchoolWebsiteConfig, School } from '../../../types';
import { useAuth } from '../../../contexts/AuthContext';

export const SchoolWebsiteLayout: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [loading, setLoading] = useState<boolean>(true);
  const [school, setSchool] = useState<School | null>(null);
  const [config, setConfig] = useState<SchoolWebsiteConfig | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<boolean>(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    const loadSchool = async () => {
      try {
        const resolvedSchool = await WebsiteCmsService.resolveSchoolFromSlugOrDomain(slug);
        if (resolvedSchool) {
          setSchool(resolvedSchool);
          const webConfigResult = await WebsiteCmsService.getWebsiteConfig(resolvedSchool.id);
          setConfig(webConfigResult?.config || null);
        } else {
          setSchool(null);
          setConfig(null);
        }
      } catch (e) {
        console.error('Failed to load school layout:', e);
        setSchool(null);
        setConfig(null);
      } finally {
        setLoading(false);
      }
    };

    loadSchool();
  }, [slug]);

  // Dynamic Theme CSS variables injection
  useEffect(() => {
    if (!config) return;

    const root = document.documentElement;
    root.style.setProperty('--school-primary', config.primaryColor || '#1d4ed8');
    root.style.setProperty('--school-secondary', config.secondaryColor || '#0f172a');
    root.style.setProperty('--school-accent', config.accentColor || '#f59e0b');

    // Dynamically set document title and meta description
    if (config.seoTitle) {
      document.title = config.seoTitle;
    }
  }, [config]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wide text-slate-300">Resolving school website partition...</p>
      </div>
    );
  }

  if (!school || !config) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mb-6">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold mb-2">School Domain Not Found</h1>
        <p className="text-slate-400 max-w-md text-sm mb-6">
          The requested school identity <span className="text-blue-400 font-mono">"{slug}"</span> does not exist or has not been configured in the EduTenant platform.
        </p>
        <div className="flex gap-4">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all"
          >
            Return to SaaS Directory
          </Link>
          <Link
            to="/school/greenwood-academy"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all"
          >
            View Demo: Greenwood Academy
          </Link>
        </div>
      </div>
    );
  }

  const basePath = `/school/${school.slug}`;

  const navLinks = [
    { label: 'Home', path: `${basePath}`, show: true },
    { label: 'About Us', path: `${basePath}/about`, show: config.showAbout },
    { label: 'Academics', path: `${basePath}/academics`, show: config.showAcademics },
    { label: 'Faculty', path: `${basePath}/faculty`, show: config.showFaculty },
    { label: 'Facilities', path: `${basePath}/facilities`, show: config.showFacilities },
    { label: 'Gallery', path: `${basePath}/gallery`, show: config.showGallery },
    { label: 'Events', path: `${basePath}/events`, show: config.showEvents },
    { label: 'News', path: `${basePath}/news`, show: config.showNews },
    { label: 'Achievements', path: `${basePath}/achievements`, show: config.showAchievements },
    { label: 'Student Life', path: `${basePath}/student-life`, show: config.showStudentLife },
    { label: 'Admissions', path: `${basePath}/admissions`, show: config.showAdmissions },
    { label: 'Downloads', path: `${basePath}/downloads`, show: config.showDownloads },
    { label: 'Contact', path: `${basePath}/contact`, show: config.showContact },
  ].filter((link) => link.show);

  const isCurrentActive = (path: string) => {
    if (path === basePath) {
      return location.pathname === basePath || location.pathname === `${basePath}/`;
    }
    return location.pathname.startsWith(path);
  };

  const primaryStyle = { backgroundColor: config.primaryColor };
  const primaryTextStyle = { color: config.primaryColor };

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased selection:bg-blue-600 selection:text-white"
      style={{ fontFamily: config.fontFamily ? `'${config.fontFamily}', sans-serif` : undefined }}
    >
      {/* Admin Quick Switch & Preview Bar (Visible to Platform/School Admins) */}
      {(currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'SCHOOL_ADMIN') && (
        <div className="bg-slate-950 text-slate-300 border-b border-slate-800 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-white">EduTenant Public Multi-Tenant Mode:</span>
            <span className="text-slate-400 font-mono">{school.name} ({school.slug})</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Switch Tenant Dropdown for verification */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[11px] text-slate-400">Switch School:</span>
              <select
                className="bg-transparent text-white font-medium text-xs focus:outline-hidden cursor-pointer"
                value={school.slug}
                onChange={(e) => navigate(`/school/${e.target.value}`)}
              >
                <option value="greenwood-academy" className="bg-slate-900 text-white">Greenwood Academy (Blue Modern)</option>
                <option value="oakridge-stem" className="bg-slate-900 text-white">Oakridge STEM (Emerald High-Tech)</option>
                <option value="sunrise-academy" className="bg-slate-900 text-white">Sunrise Heritage (Classic Crimson)</option>
              </select>
            </div>

            <Link
              to="/admin/website"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
            >
              <Settings className="w-3 h-3" />
              <span>CMS Admin</span>
            </Link>

            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors"
            >
              <UserCheck className="w-3 h-3" />
              <span>Student / Parent Portal</span>
            </Link>
          </div>
        </div>
      )}

      {/* Top Notification / Contact Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{config.contactConfig?.phone || school.phone}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{config.contactConfig?.admissionsEmail || school.email}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{config.contactConfig?.officeHours || 'Mon-Fri: 8AM-4PM'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {config.admissionConfig?.isAdmissionOpen && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold tracking-wide uppercase text-[10px]">
                <Sparkles className="w-3 h-3" />
                Admissions Open {config.admissionConfig.academicYear}
              </span>
            )}
            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              <span>Portal Login</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header / Navigation */}
      <header
        className={`bg-white text-slate-900 border-b border-slate-200 shadow-xs z-40 transition-all ${
          config.headerStyle === 'STICKY' ? 'sticky top-0' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Logo & School Name */}
          <Link to={basePath} className="flex items-center gap-3.5 group">
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.siteTitle}
                className="w-12 h-12 object-cover rounded-xl shadow-xs group-hover:scale-105 transition-transform"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-xs"
                style={primaryStyle}
              >
                <GraduationCap className="w-6 h-6" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-tight">
                {config.siteTitle}
              </span>
              <span className="text-xs text-slate-500 font-medium truncate max-w-[240px] sm:max-w-md">
                {config.tagline || 'Excellence in Education'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.slice(0, 8).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isCurrentActive(item.path)
                    ? 'text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                style={isCurrentActive(item.path) ? primaryStyle : undefined}
              >
                {item.label}
              </Link>
            ))}

            {/* Dropdown for remaining links if menu is long */}
            {navLinks.length > 8 && (
              <div className="relative group">
                <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1">
                  <span>More</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" />
                </button>
                <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 hidden group-hover:block z-50">
                  {navLinks.slice(8).map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </nav>

          {/* Action CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to={`${basePath}/admissions`}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition-all hover:opacity-95 hover:shadow-md transform active:scale-95"
              style={primaryStyle}
            >
              Apply Online
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg">
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  isCurrentActive(item.path)
                    ? 'text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                style={isCurrentActive(item.path) ? primaryStyle : undefined}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 mt-2 flex flex-col gap-2">
              <Link
                to={`${basePath}/admissions`}
                className="w-full py-2.5 text-center rounded-xl text-xs font-bold text-white shadow-sm"
                style={primaryStyle}
              >
                Apply Online 2026-27
              </Link>
              <Link
                to="/student/dashboard"
                className="w-full py-2.5 text-center rounded-xl text-xs font-semibold bg-slate-900 text-white"
              >
                Student / Parent Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Content Outlet */}
      <main className="flex-1">
        <Outlet context={{ school, config }} />
      </main>

      {/* Dynamic Website Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* School Profile Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt={config.siteTitle}
                    className="w-10 h-10 object-cover rounded-xl"
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                    style={primaryStyle}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">{config.siteTitle}</h3>
                  <p className="text-[11px] text-slate-400">Accredited K-12 Institution</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {config.description ||
                  `${school.name} delivers holistic, future-ready academic training, leadership development, and character building.`}
              </p>
              {/* Social Media Links */}
              <div className="flex items-center gap-2 pt-2">
                {config.socialLinks?.facebook && (
                  <a
                    href={config.socialLinks.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                  >
                    <Facebook className="w-3.5 h-3.5" />
                  </a>
                )}
                {config.socialLinks?.instagram && (
                  <a
                    href={config.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                  </a>
                )}
                {config.socialLinks?.youtube && (
                  <a
                    href={config.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </a>
                )}
                {config.socialLinks?.twitter && (
                  <a
                    href={config.socialLinks.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                  >
                    <Twitter className="w-3.5 h-3.5" />
                  </a>
                )}
                {config.socialLinks?.linkedin && (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Navigation */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Quick Links</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to={`${basePath}/about`} className="text-slate-400 hover:text-white transition-colors">
                    About & Philosophy
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/academics`} className="text-slate-400 hover:text-white transition-colors">
                    Academic Curriculum
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/faculty`} className="text-slate-400 hover:text-white transition-colors">
                    Faculty Showcase
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/facilities`} className="text-slate-400 hover:text-white transition-colors">
                    Campus Facilities
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/admissions`} className="text-slate-400 hover:text-white transition-colors">
                    Admission Guidelines
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/downloads`} className="text-slate-400 hover:text-white transition-colors">
                    Prospectus & Downloads
                  </Link>
                </li>
              </ul>
            </div>

            {/* Student & Community */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Portals & Resources</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/student/dashboard" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
                    <span>Student Self-Service Portal</span>
                    <ArrowUpRight className="w-3 h-3 text-slate-500" />
                  </Link>
                </li>
                <li>
                  <Link to="/parent/dashboard" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
                    <span>Parent & Guardian Portal</span>
                    <ArrowUpRight className="w-3 h-3 text-slate-500" />
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/news`} className="text-slate-400 hover:text-white transition-colors">
                    Announcements & Press
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/events`} className="text-slate-400 hover:text-white transition-colors">
                    School Events Calendar
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/student-life`} className="text-slate-400 hover:text-white transition-colors">
                    Clubs, Sports & Vlogs
                  </Link>
                </li>
                <li>
                  <Link to={`${basePath}/faq`} className="text-slate-400 hover:text-white transition-colors">
                    Frequently Asked Questions
                  </Link>
                </li>
              </ul>
            </div>

            {/* Campus Contact Information */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Campus Office</h4>
              <div className="space-y-3 text-xs text-slate-400">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    {config.contactConfig?.address || school.address}, {config.contactConfig?.city || school.city},{' '}
                    {config.contactConfig?.state || school.state} {config.contactConfig?.postalCode || school.postalCode}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{config.contactConfig?.phone || school.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{config.contactConfig?.email || school.email}</span>
                </div>
                <div className="pt-2">
                  <Link
                    to={`${basePath}/contact`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    <span>Campus Map & Directions</span>
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Footer */}
          <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {config.siteTitle}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                <span>Powered by EduTenant Multi-School Cloud Platform</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
