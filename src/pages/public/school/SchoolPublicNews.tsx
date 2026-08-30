import React, { useState, useEffect } from 'react';
import { useOutletContext, useParams, Link } from 'react-router-dom';
import { Flame, Calendar, ArrowLeft, Share2, Tag, ChevronRight, Check } from 'lucide-react';
import { SchoolWebsiteConfig, School, SchoolNews } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicNews: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const { newsSlug } = useParams<{ newsSlug?: string }>();
  const [newsList, setNewsList] = useState<SchoolNews[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!school) return;
    const pubNews = WebsiteCmsService.getPublicNews(school.id);
    setNewsList(pubNews);
  }, [school]);

  const activeArticle = newsSlug ? newsList.find((n) => n.slug === newsSlug) : null;
  const basePath = `/school/${school.slug}`;
  const primaryStyle = { backgroundColor: config.primaryColor };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // If a single article slug is active in the URL, render the Full Article Reader
  if (activeArticle) {
    return (
      <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
          <Link
            to={`${basePath}/news`}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All News & Dispatches</span>
          </Link>

          <article className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
            {activeArticle.coverImage && (
              <img
                src={activeArticle.coverImage}
                alt={activeArticle.title}
                className="w-full h-72 sm:h-96 object-cover rounded-2xl border border-slate-200"
              />
            )}

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span>Published on {activeArticle.publishedAt ? new Date(activeArticle.publishedAt).toLocaleDateString() : 'Recent'}</span>
                  {activeArticle.author && <span>• By {activeArticle.author}</span>}
                </div>
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Link Copied' : 'Share Article'}</span>
                </button>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {activeArticle.title}
              </h1>
            </div>

            <div className="prose prose-slate max-w-none text-sm leading-relaxed text-slate-700 whitespace-pre-line border-t border-slate-100 pt-6">
              {activeArticle.content}
            </div>

            {activeArticle.tags && activeArticle.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-slate-100">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {activeArticle.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        </div>
      </div>
    );
  }

  // Otherwise, render the News Archive Listing
  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Flame className="w-3.5 h-3.5" />
            <span>Campus News & Dispatches</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            News, Laurels & Announcements
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Read the latest reports on student academic competitions, curriculum expansions, campus initiatives, and institutional milestones.
          </p>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {newsList.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              {item.coverImage && (
                <div className="h-52 overflow-hidden relative">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.isFeatured && (
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-600 text-white shadow-md uppercase tracking-wider">
                      Featured
                    </span>
                  )}
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : 'Recent'}</span>
                    {item.author && <span>• {item.author}</span>}
                  </div>

                  <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {item.title}
                  </h2>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {item.excerpt || item.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`${basePath}/news/${item.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <span>Read Full Article</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {newsList.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-xs">
            No published news articles at this time.
          </div>
        )}
      </div>
    </div>
  );
};
