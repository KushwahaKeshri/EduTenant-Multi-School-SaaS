// ----------------------------------------------------
// Public Multi-Tenant Website & CMS Types (Module 9)
// ----------------------------------------------------

export type WebsiteTheme = 'MODERN' | 'CLASSIC' | 'ELEGANT' | 'VIBRANT' | 'ACADEMIC';
export type HeaderStyle = 'STANDARD' | 'STICKY' | 'TRANSPARENT' | 'CENTERED';
export type FooterStyle = 'EXPANDED' | 'COMPACT' | 'MINIMAL';

export interface WebsiteStatItem {
  id: string;
  label: string;
  value: string;
  icon?: string;
  description?: string;
}

export interface WebsiteCoreValue {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface WebsiteTestimonial {
  id: string;
  author: string;
  role: 'PARENT' | 'STUDENT' | 'ALUMNI' | 'COMMUNITY';
  quote: string;
  avatarUrl?: string;
  rating?: number;
  year?: string;
}

export interface WebsiteHeroSlide {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText?: string;
  ctaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
}

export interface WebsiteStudentLifeItem {
  id: string;
  title: string;
  category: 'CLUBS' | 'SPORTS' | 'ARTS' | 'LEADERSHIP' | 'COMMUNITY' | 'HOUSES';
  description: string;
  imageUrl?: string;
  highlights?: string[];
}

export interface WebsiteAdmissionConfig {
  isAdmissionOpen: boolean;
  academicYear: string;
  eligibility: string;
  ageCriteria: string;
  applicationProcess: string;
  importantDates: { event: string; date: string }[];
  requiredDocuments: string[];
  feeOverviewNote?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface WebsiteContactConfig {
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  admissionsEmail?: string;
  officeHours: string;
  mapEmbedUrl?: string;
  emergencyContact?: string;
}

export interface WebsiteSocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  twitter?: string;
  linkedin?: string;
}

export interface SchoolWebsiteConfig {
  id: string;
  schoolId: string;
  
  // Basic Branding
  siteTitle: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  faviconUrl?: string;
  heroBannerUrl?: string;
  
  // Colors & Typography
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: 'Plus Jakarta Sans' | 'Inter' | 'Playfair Display' | 'Outfit' | 'Cinzel' | 'Poppins';
  theme: WebsiteTheme;
  headerStyle: HeaderStyle;
  footerStyle: FooterStyle;

  // Module / Section Visibility Toggles
  showHero: boolean;
  showWelcome: boolean;
  showStats: boolean;
  showAbout: boolean;
  showAcademics: boolean;
  showFaculty: boolean;
  showFacilities: boolean;
  showAchievements: boolean;
  showGallery: boolean;
  showEvents: boolean;
  showNews: boolean;
  showNotices: boolean;
  showStudentLife: boolean;
  showVlogs: boolean;
  showTestimonials: boolean;
  showAdmissions: boolean;
  showDownloads: boolean;
  showFaq: boolean;
  showContact: boolean;

  // Hero Section
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroSecondaryCtaText?: string;
  heroSecondaryCtaLink?: string;
  heroSlides?: WebsiteHeroSlide[];

  // About & Leadership
  aboutSummary: string;
  history?: string;
  mission: string;
  vision: string;
  values: WebsiteCoreValue[];
  principalName: string;
  principalTitle: string;
  principalMessage: string;
  principalPhotoUrl?: string;
  managementMessage?: string;
  managementPhotoUrl?: string;

  // Interactive Content
  stats: WebsiteStatItem[];
  testimonials: WebsiteTestimonial[];
  studentLifeItems: WebsiteStudentLifeItem[];
  admissionConfig: WebsiteAdmissionConfig;
  contactConfig: WebsiteContactConfig;
  socialLinks: WebsiteSocialLinks;

  // Layout & SEO
  homepageSectionsOrder: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  ogImageUrl?: string;

  createdAt: string;
  updatedAt: string;
}

export type FacilityCategory = 'LAB' | 'LIBRARY' | 'SPORTS' | 'CLASSROOM' | 'AUDITORIUM' | 'TRANSPORT' | 'HOSTEL' | 'ARTS' | 'OTHER';

export interface Facility {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  imageUrls: string[];
  category: FacilityCategory;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GalleryCategory = 'CAMPUS' | 'ACADEMICS' | 'SPORTS' | 'CULTURAL' | 'CELEBRATIONS' | 'ANNUAL_DAY' | 'SCIENCE_EXPO' | 'OTHER';

export interface GalleryAlbum {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  coverImage: string;
  category: GalleryCategory;
  eventDate?: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface GalleryMedia {
  id: string;
  schoolId: string;
  albumId: string;
  fileReference: string;
  thumbnailReference?: string;
  caption: string;
  altText?: string;
  displayOrder: number;
  isPublished: boolean;
  uploadedAt: string;
  uploadedBy: string;
}

export type SchoolEventCategory = 'ACADEMIC' | 'SPORTS' | 'CULTURAL' | 'EXAM' | 'HOLIDAY' | 'WORKSHOP' | 'CELEBRATION' | 'OTHER';

export interface SchoolEvent {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  location: string;
  coverImage?: string;
  category: SchoolEventCategory;
  isPublished: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NewsStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface SchoolNews {
  id: string;
  schoolId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  author: string;
  publishedAt: string;
  status: NewsStatus;
  isFeatured: boolean;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export type AchievementCategory = 'ACADEMIC' | 'SPORTS' | 'CULTURAL' | 'COMPETITION' | 'BOARD_EXAM' | 'AWARD' | 'COMMUNITY';

export interface SchoolAchievement {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  category: AchievementCategory;
  date: string;
  image?: string;
  studentDisplayPolicy: 'ANONYMOUS' | 'FIRST_NAME_ONLY' | 'FULL_NAME';
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type VlogStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface SchoolVlog {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  videoType?: 'YOUTUBE' | 'VIMEO' | 'DIRECT' | 'EMBED';
  publishedDate: string;
  category: string;
  author: string;
  status: VlogStatus;
  createdAt: string;
}

export interface SchoolFaq {
  id: string;
  schoolId: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export type DownloadCategory = 'ADMISSION' | 'PROSPECTUS' | 'ACADEMIC' | 'FEES' | 'CALENDAR' | 'POLICY' | 'SYLLABUS' | 'OTHER';

export interface SchoolDownload {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  fileReference: string;
  fileSize?: string;
  fileType?: string;
  category: DownloadCategory;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
}

export type DomainStatus = 'PENDING' | 'VERIFIED' | 'ACTIVE' | 'SUSPENDED';

export interface SchoolDomain {
  id: string;
  schoolId: string;
  domain: string;
  isPrimary: boolean;
  status: DomainStatus;
  verificationMethod: 'DNS_TXT' | 'CNAME';
  txtRecordKey?: string;
  txtRecordValue?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type InquiryType = 'ADMISSION' | 'CONTACT' | 'GENERAL';
export type InquiryStatus = 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED';

export interface PublicInquiry {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  classSeekingAdmission?: string;
  subject?: string;
  message: string;
  type: InquiryType;
  status: InquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface TeacherPublicProfile {
  teacherId: string;
  schoolId: string;
  isPublic: boolean;
  publicBio?: string;
  publicPhoto?: string;
  publicSpecialization?: string;
  displayOrder?: number;
  designation?: string;
  department?: string;
  qualification?: string;
  experienceYears?: number;
}

export interface ContentVersion {
  id: string;
  schoolId: string;
  entityType: 'WEBSITE_CONFIG' | 'NEWS' | 'VLOG' | 'ABOUT' | 'ADMISSION';
  entityId: string;
  title: string;
  contentSnapshot: any;
  versionNumber: number;
  savedBy: string;
  savedAt: string;
  action: 'DRAFT_SAVED' | 'PUBLISHED' | 'ARCHIVED';
}
