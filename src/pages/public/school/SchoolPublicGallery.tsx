import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Image as ImageIcon, Calendar, Sparkles, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { SchoolWebsiteConfig, School, GalleryAlbum, GalleryMedia } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicGallery: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [mediaList, setMediaList] = useState<GalleryMedia[]>([]);

  // Lightbox modal state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!school) return;
    const pubAlbums = WebsiteCmsService.getPublicGalleryAlbums(school.id);
    setAlbums(pubAlbums);
    if (pubAlbums.length > 0) {
      setActiveAlbumId(pubAlbums[0].id);
    }
  }, [school]);

  useEffect(() => {
    if (!school || !activeAlbumId) return;
    const media = WebsiteCmsService.getPublicGalleryMedia(school.id, activeAlbumId);
    setMediaList(media);
  }, [school, activeAlbumId]);

  const activeAlbum = albums.find((a) => a.id === activeAlbumId);
  const primaryStyle = { backgroundColor: config.primaryColor };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Visual Memories</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Campus Life & Event Gallery
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Moments of triumph, artistic expression, athletic championships, and academic milestones captured on campus.
          </p>
        </div>

        {/* Album Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {albums.map((alb) => (
            <button
              key={alb.id}
              onClick={() => setActiveAlbumId(alb.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeAlbumId === alb.id
                  ? 'text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              style={activeAlbumId === alb.id ? primaryStyle : undefined}
            >
              {alb.title}
            </button>
          ))}
        </div>

        {/* Active Album Description */}
        {activeAlbum && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                {activeAlbum.category} {activeAlbum.eventDate && `• ${activeAlbum.eventDate}`}
              </span>
              <h2 className="text-lg font-bold text-slate-900">{activeAlbum.title}</h2>
              {activeAlbum.description && (
                <p className="text-xs text-slate-500 mt-1">{activeAlbum.description}</p>
              )}
            </div>
            <div className="text-xs font-bold text-slate-400 shrink-0">
              {mediaList.length} Photographs
            </div>
          </div>
        )}

        {/* Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mediaList.map((m, idx) => (
            <div
              key={m.id}
              onClick={() => setLightboxIndex(idx)}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
              <div className="h-48 overflow-hidden relative bg-slate-900">
                <img
                  src={m.fileReference}
                  alt={m.altText || m.caption || 'Gallery photo'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              {m.caption && (
                <div className="p-3">
                  <p className="text-xs text-slate-700 font-medium line-clamp-2">{m.caption}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {mediaList.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs">
            No media items found in this album.
          </div>
        )}

        {/* Lightbox Modal */}
        {lightboxIndex !== null && mediaList[lightboxIndex] && (
          <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full flex flex-col items-center">
              <img
                src={mediaList[lightboxIndex].fileReference}
                alt={mediaList[lightboxIndex].altText || 'Expanded photo'}
                className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
              />
              {mediaList[lightboxIndex].caption && (
                <p className="text-sm text-slate-200 text-center mt-4 max-w-xl">
                  {mediaList[lightboxIndex].caption}
                </p>
              )}
            </div>

            {/* Prev / Next controls */}
            {mediaList.length > 1 && (
              <>
                <button
                  onClick={() => setLightboxIndex((prev) => (prev! > 0 ? prev! - 1 : mediaList.length - 1))}
                  className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setLightboxIndex((prev) => (prev! < mediaList.length - 1 ? prev! + 1 : 0))}
                  className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
