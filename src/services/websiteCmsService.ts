import {
  AppUser,
  School,
  SchoolWebsiteConfig,
  Facility,
  GalleryAlbum,
  GalleryMedia,
  SchoolEvent,
  SchoolNews,
  NewsStatus,
  SchoolAchievement,
  SchoolVlog,
  VlogStatus,
  SchoolFaq,
  SchoolDownload,
  SchoolDomain,
  PublicInquiry,
  InquiryType,
  InquiryStatus,
  TeacherPublicProfile,
  ContentVersion,
  Teacher,
} from '../types';
import { MockDataStore } from './mockDataStore';
import { AuditService } from './auditService';

export class WebsiteCmsService {
  // ----------------------------------------------------
  // Permission & Tenant Isolation Helpers
  // ----------------------------------------------------
  private static ensureSchoolAdmin(actor: AppUser, schoolId: string): void {
    if (actor.role === 'SUPER_ADMIN') return;
    if (actor.role !== 'SCHOOL_ADMIN' || actor.schoolId !== schoolId) {
      throw new Error(`Permission Denied: User cannot manage CMS for school ${schoolId}`);
    }
  }

  // ----------------------------------------------------
  // 1. Website Resolution & Config Management
  // ----------------------------------------------------
  static async resolveSchoolFromSlugOrDomain(slugOrDomain: string): Promise<School | null> {
    const clean = slugOrDomain.trim().toLowerCase();
    const schools = MockDataStore.getSchools();

    // 1. Match by slug or id
    let school = schools.find((s) => s.slug.toLowerCase() === clean || s.id === clean);
    if (school) return school;

    // 2. Match by custom domain mapping
    const domains = MockDataStore.getSchoolDomains();
    const domainRecord = domains.find(
      (d) => d.domain.toLowerCase() === clean && (d.status === 'ACTIVE' || d.status === 'VERIFIED')
    );
    if (domainRecord) {
      school = schools.find((s) => s.id === domainRecord.schoolId);
      if (school) return school;
    }

    return null;
  }

  static async getWebsiteConfig(
    schoolSlugOrId: string,
    isPublicRequest: boolean = true
  ): Promise<{ config: SchoolWebsiteConfig; school: School } | null> {
    const school = await this.resolveSchoolFromSlugOrDomain(schoolSlugOrId);
    if (!school) return null;

    // If school is ARCHIVED and request is public, block public access
    if (isPublicRequest && (school.status as string) === 'ARCHIVED') {
      return null;
    }

    let config = MockDataStore.getWebsiteConfig(school.id);
    if (!config) {
      // Create default config if missing
      config = MockDataStore.createDefaultWebsiteConfig(school);
    }

    return { config: { ...config }, school: { ...school } };
  }

  static async updateWebsiteConfig(
    actor: AppUser,
    schoolId: string,
    updates: Partial<SchoolWebsiteConfig>
  ): Promise<SchoolWebsiteConfig> {
    this.ensureSchoolAdmin(actor, schoolId);

    const existing = MockDataStore.getWebsiteConfig(schoolId);
    if (!existing) {
      throw new Error(`Website configuration not found for school ${schoolId}`);
    }

    // Save previous snapshot to content versions
    MockDataStore.addContentVersion({
      id: `ver_${Date.now()}`,
      schoolId,
      entityType: 'WEBSITE_CONFIG',
      entityId: existing.id,
      title: `Config Revision by ${actor.displayName}`,
      contentSnapshot: JSON.parse(JSON.stringify(existing)),
      versionNumber: (MockDataStore.getContentVersions(schoolId, 'WEBSITE_CONFIG', existing.id).length || 0) + 1,
      savedBy: actor.uid,
      savedAt: new Date().toISOString(),
      action: 'PUBLISHED',
    });

    const updated: SchoolWebsiteConfig = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.saveWebsiteConfig(updated);

    await AuditService.logAction(
      actor,
      'WEBSITE_CONFIG_UPDATED',
      'WEBSITE_CONFIG',
      updated.id,
      { changes: Object.keys(updates) }
    );

    return { ...updated };
  }

  static async updateThemeAndBranding(
    actor: AppUser,
    schoolId: string,
    branding: Partial<Pick<SchoolWebsiteConfig, 'primaryColor' | 'secondaryColor' | 'accentColor' | 'fontFamily' | 'theme' | 'headerStyle' | 'footerStyle' | 'logoUrl' | 'faviconUrl' | 'heroBannerUrl'>>
  ): Promise<SchoolWebsiteConfig> {
    this.ensureSchoolAdmin(actor, schoolId);

    const updated = await this.updateWebsiteConfig(actor, schoolId, branding);
    await AuditService.logAction(
      actor,
      'WEBSITE_THEME_UPDATED',
      'WEBSITE_CONFIG',
      updated.id,
      { branding }
    );
    return updated;
  }

  static async updateHomepageLayout(
    actor: AppUser,
    schoolId: string,
    layout: Partial<SchoolWebsiteConfig>
  ): Promise<SchoolWebsiteConfig> {
    this.ensureSchoolAdmin(actor, schoolId);

    const updated = await this.updateWebsiteConfig(actor, schoolId, layout);
    await AuditService.logAction(
      actor,
      'HOMEPAGE_UPDATED',
      'HOMEPAGE_LAYOUT',
      updated.id,
      { sections: layout.homepageSectionsOrder }
    );
    return updated;
  }

  // ----------------------------------------------------
  // 2. Facilities CMS
  // ----------------------------------------------------
  static async getFacilities(schoolId: string, onlyPublished: boolean = true): Promise<Facility[]> {
    let list = MockDataStore.getFacilities().filter((f) => f.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((f) => f.isPublished);
    }
    return list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async createFacility(
    actor: AppUser,
    schoolId: string,
    data: Omit<Facility, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<Facility> {
    this.ensureSchoolAdmin(actor, schoolId);

    const facility: Facility = {
      id: `fac_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      name: data.name.trim(),
      description: data.description.trim(),
      imageUrls: data.imageUrls || [],
      category: data.category,
      displayOrder: data.displayOrder ?? 0,
      isPublished: data.isPublished ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addFacility(facility);

    await AuditService.logAction(
      actor,
      'CONTENT_CREATED',
      'FACILITY',
      facility.id,
      { name: facility.name, category: facility.category }
    );

    return { ...facility };
  }

  static async updateFacility(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<Facility>
  ): Promise<Facility> {
    this.ensureSchoolAdmin(actor, schoolId);

    const existing = MockDataStore.getFacilities().find((f) => f.id === id && f.schoolId === schoolId);
    if (!existing) throw new Error('Facility not found or access denied');

    const updated: Facility = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateFacility(updated);

    await AuditService.logAction(
      actor,
      'CONTENT_UPDATED',
      'FACILITY',
      id,
      { name: updated.name }
    );

    return { ...updated };
  }

  static async deleteFacility(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteFacility(schoolId, id);

    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'FACILITY', id, { schoolId });
  }

  // ----------------------------------------------------
  // 3. Media & Gallery CMS
  // ----------------------------------------------------
  static async getGalleryAlbums(schoolId: string, onlyPublished: boolean = true): Promise<GalleryAlbum[]> {
    let list = MockDataStore.getGalleryAlbums().filter((a) => a.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((a) => a.isPublished);
    }
    return list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async createGalleryAlbum(
    actor: AppUser,
    schoolId: string,
    data: Omit<GalleryAlbum, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<GalleryAlbum> {
    this.ensureSchoolAdmin(actor, schoolId);

    const album: GalleryAlbum = {
      id: `alb_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      description: data.description.trim(),
      coverImage: data.coverImage,
      category: data.category,
      eventDate: data.eventDate || new Date().toISOString().split('T')[0],
      isPublished: data.isPublished ?? true,
      displayOrder: data.displayOrder ?? 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addGalleryAlbum(album);

    await AuditService.logAction(
      actor,
      'GALLERY_ALBUM_CREATED',
      'GALLERY_ALBUM',
      album.id,
      { title: album.title }
    );

    return { ...album };
  }

  static async updateGalleryAlbum(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<GalleryAlbum>
  ): Promise<GalleryAlbum> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getGalleryAlbums().find((a) => a.id === id && a.schoolId === schoolId);
    if (!existing) throw new Error('Album not found');

    const updated: GalleryAlbum = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateGalleryAlbum(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'GALLERY_ALBUM', id, { title: updated.title });
    return { ...updated };
  }

  static async deleteGalleryAlbum(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteGalleryAlbum(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'GALLERY_ALBUM', id, { schoolId });
  }

  static async getGalleryMedia(albumId: string, onlyPublished: boolean = true): Promise<GalleryMedia[]> {
    let list = MockDataStore.getGalleryMedia().filter((m) => m.albumId === albumId);
    if (onlyPublished) {
      list = list.filter((m) => m.isPublished);
    }
    return list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async addGalleryMedia(
    actor: AppUser,
    schoolId: string,
    data: Omit<GalleryMedia, 'id' | 'schoolId' | 'uploadedAt' | 'uploadedBy'>
  ): Promise<GalleryMedia> {
    this.ensureSchoolAdmin(actor, schoolId);

    const media: GalleryMedia = {
      id: `med_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      albumId: data.albumId,
      fileReference: data.fileReference,
      thumbnailReference: data.thumbnailReference || data.fileReference,
      caption: data.caption || '',
      altText: data.altText || data.caption || 'School gallery photo',
      displayOrder: data.displayOrder ?? 0,
      isPublished: data.isPublished ?? true,
      uploadedAt: new Date().toISOString(),
      uploadedBy: actor.uid,
    };

    MockDataStore.addGalleryMedia(media);
    await AuditService.logAction(actor, 'GALLERY_MEDIA_UPLOADED', 'GALLERY_MEDIA', media.id, { albumId: data.albumId });
    return { ...media };
  }

  static async deleteGalleryMedia(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteGalleryMedia(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'GALLERY_MEDIA', id, { schoolId });
  }

  // ----------------------------------------------------
  // 4. Events Calendar CMS
  // ----------------------------------------------------
  static async getEvents(schoolId: string, onlyPublished: boolean = true): Promise<SchoolEvent[]> {
    let list = MockDataStore.getSchoolEvents().filter((e) => e.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((e) => e.isPublished && e.isPublic);
    }
    return list.sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
  }

  static async createEvent(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolEvent, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<SchoolEvent> {
    this.ensureSchoolAdmin(actor, schoolId);

    const event: SchoolEvent = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      description: data.description.trim(),
      eventDate: data.eventDate,
      startTime: data.startTime || '09:00',
      endTime: data.endTime || '15:00',
      location: data.location || 'Main Campus',
      coverImage: data.coverImage,
      category: data.category || 'ACADEMIC',
      isPublished: data.isPublished ?? true,
      isPublic: data.isPublic ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolEvent(event);
    await AuditService.logAction(actor, 'EVENT_CREATED', 'SCHOOL_EVENT', event.id, { title: event.title });
    return { ...event };
  }

  static async updateEvent(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolEvent>
  ): Promise<SchoolEvent> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolEvents().find((e) => e.id === id && e.schoolId === schoolId);
    if (!existing) throw new Error('Event not found');

    const updated: SchoolEvent = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateSchoolEvent(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'SCHOOL_EVENT', id, { title: updated.title });
    return { ...updated };
  }

  static async deleteEvent(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolEvent(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_EVENT', id, { schoolId });
  }

  // ----------------------------------------------------
  // 5. News & Articles CMS (Draft / Published / Archived)
  // ----------------------------------------------------
  static async getNews(
    schoolId: string,
    statusFilter?: NewsStatus | 'ALL',
    isPublicRequest: boolean = true
  ): Promise<SchoolNews[]> {
    let list = MockDataStore.getSchoolNews().filter((n) => n.schoolId === schoolId);
    if (isPublicRequest) {
      // Public visitors can ONLY ever see PUBLISHED articles
      list = list.filter((n) => n.status === 'PUBLISHED');
    } else if (statusFilter && statusFilter !== 'ALL') {
      list = list.filter((n) => n.status === statusFilter);
    }
    return list.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
  }

  static async getNewsBySlug(
    schoolId: string,
    slug: string,
    isPublicRequest: boolean = true
  ): Promise<SchoolNews | null> {
    const item = MockDataStore.getSchoolNews().find(
      (n) => n.schoolId === schoolId && (n.slug === slug || n.id === slug)
    );
    if (!item) return null;
    if (isPublicRequest && item.status !== 'PUBLISHED') return null;
    return { ...item };
  }

  static async createNews(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolNews, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<SchoolNews> {
    this.ensureSchoolAdmin(actor, schoolId);

    const slug = data.slug?.trim() || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const news: SchoolNews = {
      id: `news_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      slug,
      excerpt: data.excerpt.trim(),
      content: data.content.trim(),
      coverImage: data.coverImage,
      author: data.author || actor.displayName || 'School Administration',
      publishedAt: data.status === 'PUBLISHED' ? new Date().toISOString() : data.publishedAt || '',
      status: data.status || 'DRAFT',
      isFeatured: data.isFeatured ?? false,
      tags: data.tags || ['Academics'],
      seoTitle: data.seoTitle || data.title,
      seoDescription: data.seoDescription || data.excerpt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolNews(news);

    await AuditService.logAction(
      actor,
      news.status === 'PUBLISHED' ? 'NEWS_PUBLISHED' : 'CONTENT_CREATED',
      'SCHOOL_NEWS',
      news.id,
      { title: news.title, status: news.status }
    );

    return { ...news };
  }

  static async updateNews(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolNews>
  ): Promise<SchoolNews> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolNews().find((n) => n.id === id && n.schoolId === schoolId);
    if (!existing) throw new Error('News article not found');

    const updated: SchoolNews = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateSchoolNews(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'SCHOOL_NEWS', id, { title: updated.title, status: updated.status });
    return { ...updated };
  }

  static async publishNews(actor: AppUser, schoolId: string, id: string): Promise<SchoolNews> {
    return this.updateNews(actor, schoolId, id, {
      status: 'PUBLISHED',
      publishedAt: new Date().toISOString(),
    });
  }

  static async archiveNews(actor: AppUser, schoolId: string, id: string): Promise<SchoolNews> {
    return this.updateNews(actor, schoolId, id, {
      status: 'ARCHIVED',
    });
  }

  static async deleteNews(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolNews(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_NEWS', id, { schoolId });
  }

  // ----------------------------------------------------
  // 6. Achievements CMS
  // ----------------------------------------------------
  static async getAchievements(schoolId: string, onlyPublished: boolean = true): Promise<SchoolAchievement[]> {
    let list = MockDataStore.getSchoolAchievements().filter((a) => a.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((a) => a.isPublished);
    }
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static async createAchievement(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolAchievement, 'id' | 'schoolId' | 'createdAt' | 'updatedAt'>
  ): Promise<SchoolAchievement> {
    this.ensureSchoolAdmin(actor, schoolId);

    const ach: SchoolAchievement = {
      id: `ach_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      date: data.date || new Date().toISOString().split('T')[0],
      image: data.image,
      studentDisplayPolicy: data.studentDisplayPolicy || 'FULL_NAME',
      isPublished: data.isPublished ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolAchievement(ach);
    await AuditService.logAction(actor, 'CONTENT_CREATED', 'ACHIEVEMENT', ach.id, { title: ach.title });
    return { ...ach };
  }

  static async updateAchievement(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolAchievement>
  ): Promise<SchoolAchievement> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolAchievements().find((a) => a.id === id && a.schoolId === schoolId);
    if (!existing) throw new Error('Achievement record not found');

    const updated: SchoolAchievement = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateSchoolAchievement(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'ACHIEVEMENT', id, { title: updated.title });
    return { ...updated };
  }

  static async deleteAchievement(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolAchievement(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'ACHIEVEMENT', id, { schoolId });
  }

  // ----------------------------------------------------
  // 7. Vlogs & Video Media CMS
  // ----------------------------------------------------
  static async getVlogs(
    schoolId: string,
    statusFilter?: VlogStatus | 'ALL',
    isPublicRequest: boolean = true
  ): Promise<SchoolVlog[]> {
    let list = MockDataStore.getSchoolVlogs().filter((v) => v.schoolId === schoolId);
    if (isPublicRequest) {
      list = list.filter((v) => v.status === 'PUBLISHED');
    } else if (statusFilter && statusFilter !== 'ALL') {
      list = list.filter((v) => v.status === statusFilter);
    }
    return list.sort((a, b) => new Date(b.publishedDate || b.createdAt).getTime() - new Date(a.publishedDate || a.createdAt).getTime());
  }

  static async createVlog(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolVlog, 'id' | 'schoolId' | 'createdAt'>
  ): Promise<SchoolVlog> {
    this.ensureSchoolAdmin(actor, schoolId);

    const vlog: SchoolVlog = {
      id: `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      description: data.description.trim(),
      thumbnail: data.thumbnail,
      videoUrl: data.videoUrl,
      videoType: data.videoType || 'YOUTUBE',
      publishedDate: data.publishedDate || new Date().toISOString().split('T')[0],
      category: data.category || 'Campus Life',
      author: data.author || actor.displayName || 'Media Team',
      status: data.status || 'PUBLISHED',
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolVlog(vlog);
    await AuditService.logAction(actor, 'VLOG_PUBLISHED', 'SCHOOL_VLOG', vlog.id, { title: vlog.title });
    return { ...vlog };
  }

  static async updateVlog(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolVlog>
  ): Promise<SchoolVlog> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolVlogs().find((v) => v.id === id && v.schoolId === schoolId);
    if (!existing) throw new Error('Vlog not found');

    const updated: SchoolVlog = {
      ...existing,
      ...data,
    };

    MockDataStore.updateSchoolVlog(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'SCHOOL_VLOG', id, { title: updated.title });
    return { ...updated };
  }

  static async deleteVlog(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolVlog(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_VLOG', id, { schoolId });
  }

  // ----------------------------------------------------
  // 8. FAQs CMS
  // ----------------------------------------------------
  static async getFaqs(schoolId: string, onlyPublished: boolean = true): Promise<SchoolFaq[]> {
    let list = MockDataStore.getSchoolFaqs().filter((f) => f.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((f) => f.isPublished);
    }
    return list.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  static async createFaq(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolFaq, 'id' | 'schoolId' | 'createdAt'>
  ): Promise<SchoolFaq> {
    this.ensureSchoolAdmin(actor, schoolId);

    const faq: SchoolFaq = {
      id: `faq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      question: data.question.trim(),
      answer: data.answer.trim(),
      category: data.category || 'General',
      displayOrder: data.displayOrder ?? 0,
      isPublished: data.isPublished ?? true,
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolFaq(faq);
    await AuditService.logAction(actor, 'CONTENT_CREATED', 'SCHOOL_FAQ', faq.id, { question: faq.question });
    return { ...faq };
  }

  static async updateFaq(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolFaq>
  ): Promise<SchoolFaq> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolFaqs().find((f) => f.id === id && f.schoolId === schoolId);
    if (!existing) throw new Error('FAQ not found');

    const updated: SchoolFaq = {
      ...existing,
      ...data,
    };

    MockDataStore.updateSchoolFaq(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'SCHOOL_FAQ', id, { question: updated.question });
    return { ...updated };
  }

  static async deleteFaq(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolFaq(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_FAQ', id, { schoolId });
  }

  // ----------------------------------------------------
  // 9. Downloads & Official Documents CMS
  // ----------------------------------------------------
  static async getDownloads(schoolId: string, onlyPublished: boolean = true): Promise<SchoolDownload[]> {
    let list = MockDataStore.getSchoolDownloads().filter((d) => d.schoolId === schoolId);
    if (onlyPublished) {
      list = list.filter((d) => d.isPublished);
    }
    return list.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
  }

  static async createDownload(
    actor: AppUser,
    schoolId: string,
    data: Omit<SchoolDownload, 'id' | 'schoolId' | 'createdAt'>
  ): Promise<SchoolDownload> {
    this.ensureSchoolAdmin(actor, schoolId);

    const doc: SchoolDownload = {
      id: `dl_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      title: data.title.trim(),
      description: data.description.trim(),
      fileReference: data.fileReference,
      fileSize: data.fileSize || '1.5 MB',
      fileType: data.fileType || 'PDF',
      category: data.category || 'PROSPECTUS',
      isPublished: data.isPublished ?? true,
      publishedAt: data.publishedAt || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolDownload(doc);
    await AuditService.logAction(actor, 'CONTENT_CREATED', 'SCHOOL_DOWNLOAD', doc.id, { title: doc.title });
    return { ...doc };
  }

  static async updateDownload(
    actor: AppUser,
    schoolId: string,
    id: string,
    data: Partial<SchoolDownload>
  ): Promise<SchoolDownload> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolDownloads().find((d) => d.id === id && d.schoolId === schoolId);
    if (!existing) throw new Error('Download file not found');

    const updated: SchoolDownload = {
      ...existing,
      ...data,
    };

    MockDataStore.updateSchoolDownload(updated);
    await AuditService.logAction(actor, 'CONTENT_UPDATED', 'SCHOOL_DOWNLOAD', id, { title: updated.title });
    return { ...updated };
  }

  static async deleteDownload(actor: AppUser, schoolId: string, id: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolDownload(schoolId, id);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_DOWNLOAD', id, { schoolId });
  }

  // ----------------------------------------------------
  // 10. Faculty Directory (Public Profiles)
  // ----------------------------------------------------
  static async getPublicFaculty(
    schoolId: string,
    onlyPublic: boolean = true
  ): Promise<(Teacher & { publicBio?: string; publicSpecialization?: string; displayOrder?: number; isPublic?: boolean })[]> {
    const teachers = MockDataStore.getTeachers().filter((t) => t.schoolId === schoolId && t.status === 'ACTIVE');
    const profiles = MockDataStore.getTeacherPublicProfiles().filter((p) => p.schoolId === schoolId);

    const merged = teachers.map((teacher) => {
      const p = profiles.find((prof) => prof.teacherId === teacher.id);
      return {
        ...teacher,
        isPublic: p ? p.isPublic : true, // Default to true if not explicitly hidden
        publicBio: p?.publicBio || `Distinguished faculty member in the Department of ${teacher.department || 'Academics'} with extensive pedagogical excellence.`,
        publicSpecialization: p?.publicSpecialization || teacher.specialization || teacher.department || 'General Academics',
        displayOrder: p?.displayOrder ?? 10,
      };
    });

    if (onlyPublic) {
      return merged.filter((m) => m.isPublic).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    }
    return merged.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  // ----------------------------------------------------
  // Synchronous and Component Convenience Aliases
  // ----------------------------------------------------
  static getPublicAchievements(schoolId: string): SchoolAchievement[] {
    return MockDataStore.getSchoolAchievements().filter((a) => a.schoolId === schoolId && a.isPublished);
  }

  static getPublicFacilities(schoolId: string): Facility[] {
    return MockDataStore.getFacilities().filter((f) => f.schoolId === schoolId && f.isPublished);
  }

  static getPublicDownloads(schoolId: string): SchoolDownload[] {
    return MockDataStore.getSchoolDownloads().filter((d) => d.schoolId === schoolId && d.isPublished);
  }

  static getPublicEvents(schoolId: string): SchoolEvent[] {
    return MockDataStore.getSchoolEvents().filter((e) => e.schoolId === schoolId && (e.isPublished || e.isPublic));
  }

  static getPublicGalleryAlbums(schoolId: string): GalleryAlbum[] {
    return MockDataStore.getGalleryAlbums().filter((a) => a.schoolId === schoolId && a.isPublished);
  }

  static getPublicGalleryMedia(schoolId: string, albumId?: string): GalleryMedia[] {
    let list = MockDataStore.getGalleryMedia().filter((m) => m.schoolId === schoolId && m.isPublished);
    if (albumId) list = list.filter((m) => m.albumId === albumId);
    return list;
  }

  static getPublicNews(schoolId: string): (SchoolNews & { isPublished?: boolean })[] {
    return MockDataStore.getSchoolNews()
      .filter((n) => n.schoolId === schoolId && (n.status === 'PUBLISHED' || (n as any).isPublished))
      .map((n) => ({ ...n, isPublished: true }));
  }

  static getPublicVlogs(schoolId: string): SchoolVlog[] {
    return MockDataStore.getSchoolVlogs().filter((v) => v.schoolId === schoolId && v.status === 'PUBLISHED');
  }

  static getPublicFaqs(schoolId: string): SchoolFaq[] {
    return MockDataStore.getSchoolFaqs().filter((f) => f.schoolId === schoolId && f.isPublished);
  }

  static async submitPublicInquiry(
    schoolSlugOrId: string,
    data: { name: string; email: string; phone?: string; message?: string; classSeekingAdmission?: string; subject?: string }
  ): Promise<PublicInquiry> {
    if (data.classSeekingAdmission) {
      return this.submitAdmissionInquiry(schoolSlugOrId, {
        name: data.name,
        email: data.email,
        phone: data.phone || 'N/A',
        classSeekingAdmission: data.classSeekingAdmission,
        message: data.message || '',
      });
    }
    return this.submitContactInquiry(schoolSlugOrId, {
      name: data.name,
      email: data.email,
      phone: data.phone || 'N/A',
      subject: data.subject,
      message: data.message || '',
    });
  }

  static getAdminFacilities(actor: AppUser, schoolId: string): Facility[] {
    this.ensureSchoolAdmin(actor, schoolId);
    return MockDataStore.getFacilities().filter((f) => f.schoolId === schoolId);
  }

  static getAdminNews(actor: AppUser, schoolId: string): (SchoolNews & { isPublished?: boolean })[] {
    this.ensureSchoolAdmin(actor, schoolId);
    return MockDataStore.getSchoolNews()
      .filter((n) => n.schoolId === schoolId)
      .map((n) => ({ ...n, isPublished: n.status === 'PUBLISHED' }));
  }

  static getSchoolInquiries(actor: AppUser, schoolId: string): PublicInquiry[] {
    this.ensureSchoolAdmin(actor, schoolId);
    return MockDataStore.getPublicInquiries().filter((i) => i.schoolId === schoolId);
  }

  static getSchoolById(schoolId: string): School | null {
    return MockDataStore.getSchools().find((s) => s.id === schoolId) || null;
  }

  static getSchoolWebsiteConfig(schoolId: string): SchoolWebsiteConfig | null {
    return MockDataStore.getWebsiteConfig(schoolId) || null;
  }

  static updateSchoolWebsiteConfig(actor: AppUser, schoolId: string, updates: Partial<SchoolWebsiteConfig>): SchoolWebsiteConfig {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getWebsiteConfig(schoolId);
    if (!existing) throw new Error('Configuration not found');
    const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    MockDataStore.saveWebsiteConfig(updated);
    return updated;
  }

  static async updateFacultyPublicProfile(
    actor: AppUser,
    schoolId: string,
    teacherId: string,
    profile: Partial<TeacherPublicProfile>
  ): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);

    MockDataStore.saveTeacherPublicProfile({
      teacherId,
      schoolId,
      isPublic: profile.isPublic ?? true,
      publicBio: profile.publicBio,
      publicPhoto: profile.publicPhoto,
      publicSpecialization: profile.publicSpecialization,
      displayOrder: profile.displayOrder ?? 0,
      designation: profile.designation,
      department: profile.department,
      qualification: profile.qualification,
      experienceYears: profile.experienceYears,
    });

    await AuditService.logAction(
      actor,
      'FACULTY_PUBLIC_PROFILE_UPDATED',
      'TEACHER_PUBLIC_PROFILE',
      teacherId,
      { isPublic: profile.isPublic }
    );
  }

  // ----------------------------------------------------
  // 11. Custom Domain Management
  // ----------------------------------------------------
  static async getDomains(schoolId: string): Promise<SchoolDomain[]> {
    return MockDataStore.getSchoolDomains().filter((d) => d.schoolId === schoolId);
  }

  static async addDomain(actor: AppUser, schoolId: string, rawDomain: string): Promise<SchoolDomain> {
    this.ensureSchoolAdmin(actor, schoolId);

    const domain = rawDomain.trim().toLowerCase().replace(/^(https?:\/\/)/, '').replace(/\/$/, '');
    if (!domain || !domain.includes('.')) {
      throw new Error('Invalid domain name provided');
    }

    // Check collision across all schools
    const allDomains = MockDataStore.getSchoolDomains();
    if (allDomains.some((d) => d.domain.toLowerCase() === domain)) {
      throw new Error(`Domain "${domain}" is already registered on EduTenant platform.`);
    }

    const domainRecord: SchoolDomain = {
      id: `dom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId,
      domain,
      isPrimary: allDomains.filter((d) => d.schoolId === schoolId).length === 0,
      status: 'PENDING',
      verificationMethod: 'DNS_TXT',
      txtRecordKey: `_edutenant-challenge.${domain}`,
      txtRecordValue: `edutenant-verify=${schoolId}-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.addSchoolDomain(domainRecord);
    await AuditService.logAction(actor, 'DOMAIN_ADDED', 'SCHOOL_DOMAIN', domainRecord.id, { domain });
    return { ...domainRecord };
  }

  static async verifyDomain(actor: AppUser, schoolId: string, domainId: string): Promise<SchoolDomain> {
    this.ensureSchoolAdmin(actor, schoolId);
    const existing = MockDataStore.getSchoolDomains().find((d) => d.id === domainId && d.schoolId === schoolId);
    if (!existing) throw new Error('Domain record not found');

    const updated: SchoolDomain = {
      ...existing,
      status: 'ACTIVE',
      verifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MockDataStore.updateSchoolDomain(updated);
    await AuditService.logAction(actor, 'DOMAIN_VERIFIED', 'SCHOOL_DOMAIN', domainId, { domain: updated.domain });
    return { ...updated };
  }

  static async setPrimaryDomain(actor: AppUser, schoolId: string, domainId: string): Promise<SchoolDomain> {
    this.ensureSchoolAdmin(actor, schoolId);
    const domains = MockDataStore.getSchoolDomains().filter((d) => d.schoolId === schoolId);
    const target = domains.find((d) => d.id === domainId);
    if (!target) throw new Error('Domain not found');

    domains.forEach((d) => {
      d.isPrimary = d.id === domainId;
      d.updatedAt = new Date().toISOString();
      MockDataStore.updateSchoolDomain(d);
    });

    await AuditService.logAction(actor, 'DOMAIN_CHANGED', 'SCHOOL_DOMAIN', domainId, { domain: target.domain, isPrimary: true });
    return { ...target, isPrimary: true };
  }

  static async deleteDomain(actor: AppUser, schoolId: string, domainId: string): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);
    MockDataStore.deleteSchoolDomain(schoolId, domainId);
    await AuditService.logAction(actor, 'CONTENT_ARCHIVED', 'SCHOOL_DOMAIN', domainId, { schoolId });
  }

  // ----------------------------------------------------
  // 12. Public Inquiries & Admissions Form
  // ----------------------------------------------------
  static async submitAdmissionInquiry(
    schoolSlugOrId: string,
    data: {
      name: string;
      email: string;
      phone: string;
      classSeekingAdmission?: string;
      message: string;
    }
  ): Promise<PublicInquiry> {
    // 1. Strict Tenant Resolution from slug or id
    const school = await this.resolveSchoolFromSlugOrDomain(schoolSlugOrId);
    if (!school) {
      throw new Error(`School could not be resolved for inquiry submission.`);
    }

    if (school.status === 'SUSPENDED' || (school.status as string) === 'ARCHIVED') {
      throw new Error(`Admissions are currently suspended or unavailable for this institution.`);
    }

    if (!data.name?.trim() || !data.email?.trim() || !data.phone?.trim()) {
      throw new Error('Please provide your name, email, and phone number.');
    }

    const inquiry: PublicInquiry = {
      id: `inq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: school.id,
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      classSeekingAdmission: data.classSeekingAdmission || 'General Admission',
      message: data.message?.trim() || 'Interested in student admission enrollment.',
      type: 'ADMISSION',
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addPublicInquiry(inquiry);
    return { ...inquiry };
  }

  static async submitContactInquiry(
    schoolSlugOrId: string,
    data: {
      name: string;
      email: string;
      phone: string;
      subject?: string;
      message: string;
    }
  ): Promise<PublicInquiry> {
    const school = await this.resolveSchoolFromSlugOrDomain(schoolSlugOrId);
    if (!school) {
      throw new Error(`School could not be resolved for inquiry.`);
    }

    if (school.status === 'SUSPENDED' || (school.status as string) === 'ARCHIVED') {
      throw new Error(`Contact messaging is currently unavailable for this institution.`);
    }

    if (!data.name?.trim() || !data.email?.trim() || !data.message?.trim()) {
      throw new Error('Please fill in your name, email, and message.');
    }

    const inquiry: PublicInquiry = {
      id: `inq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      schoolId: school.id,
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone?.trim() || 'N/A',
      subject: data.subject?.trim() || 'General Website Contact Inquiry',
      message: data.message.trim(),
      type: 'CONTACT',
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };

    MockDataStore.addPublicInquiry(inquiry);
    return { ...inquiry };
  }

  static async getInquiries(
    actor: AppUser,
    schoolId: string,
    type?: InquiryType
  ): Promise<PublicInquiry[]> {
    this.ensureSchoolAdmin(actor, schoolId);

    let list = MockDataStore.getPublicInquiries().filter((i) => i.schoolId === schoolId);
    if (type) {
      list = list.filter((i) => i.type === type);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async updateInquiryStatus(
    actor: AppUser,
    schoolId: string,
    inquiryId: string,
    status: InquiryStatus,
    notes?: string
  ): Promise<PublicInquiry> {
    this.ensureSchoolAdmin(actor, schoolId);

    const existing = MockDataStore.getPublicInquiries().find((i) => i.id === inquiryId && i.schoolId === schoolId);
    if (!existing) throw new Error('Inquiry record not found');

    const updated: PublicInquiry = {
      ...existing,
      status,
      notes: notes !== undefined ? notes : existing.notes,
    };

    MockDataStore.updatePublicInquiry(updated);
    return { ...updated };
  }

  // ----------------------------------------------------
  // 13. Content Versioning
  // ----------------------------------------------------
  static async getContentVersions(
    actor: AppUser,
    schoolId: string,
    entityType: string,
    entityId: string
  ): Promise<ContentVersion[]> {
    this.ensureSchoolAdmin(actor, schoolId);
    return MockDataStore.getContentVersions(schoolId, entityType, entityId);
  }

  static async restoreContentVersion(
    actor: AppUser,
    schoolId: string,
    versionId: string
  ): Promise<void> {
    this.ensureSchoolAdmin(actor, schoolId);

    const version = MockDataStore.getContentVersions(schoolId).find((v) => v.id === versionId);
    if (!version) throw new Error('Version snapshot not found');

    if (version.entityType === 'WEBSITE_CONFIG') {
      MockDataStore.saveWebsiteConfig(version.contentSnapshot);
      await AuditService.logAction(actor, 'WEBSITE_CONFIG_UPDATED', 'WEBSITE_CONFIG', version.entityId, { restoredFromVersion: version.versionNumber });
    }
  }
}
