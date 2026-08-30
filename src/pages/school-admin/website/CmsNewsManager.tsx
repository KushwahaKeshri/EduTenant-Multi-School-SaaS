import React, { useState, useEffect } from 'react';
import { Flame, Plus, Trash2, Edit2, Eye, EyeOff, Tag, Star, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { SchoolNews } from '../../../types';

export const CmsNewsManager: React.FC = () => {
  const { currentUser: user } = useAuth();
  const { success, error, info } = useToast();

  const [newsList, setNewsList] = useState<SchoolNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<SchoolNews | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [author, setAuthor] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const loadData = () => {
    if (!user || !user.schoolId) return;
    try {
      const list = WebsiteCmsService.getAdminNews(user, user.schoolId);
      setNewsList(list);
    } catch (err: any) {
      error(err.message || 'Failed to load news articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('');
    setCoverImage('https://images.unsplash.com/photo-1577495508048-b635879837f1?w=800&auto=format&fit=crop&q=80');
    setAuthor(user?.displayName || 'School Communications');
    setTagsInput('Academics, Campus');
    setIsPublished(true);
    setIsFeatured(false);
    setShowModal(true);
  };

  const openEditModal = (item: SchoolNews) => {
    setEditingItem(item);
    setTitle(item.title);
    setSlug(item.slug);
    setExcerpt(item.excerpt || '');
    setContent(item.content);
    setCoverImage(item.coverImage || '');
    setAuthor(item.author || '');
    setTagsInput(item.tags?.join(', ') || '');
    setIsPublished(item.status === 'PUBLISHED' || (item as any).isPublished);
    setIsFeatured(item.isFeatured || false);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.schoolId) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const calculatedSlug = slug || generateSlug(title);

    try {
      if (editingItem) {
        WebsiteCmsService.updateNews(user, user.schoolId, editingItem.id, {
          title,
          slug: calculatedSlug,
          excerpt,
          content,
          coverImage,
          author,
          tags,
          status: isPublished ? 'PUBLISHED' : 'DRAFT',
          isFeatured,
          publishedAt: isPublished ? (editingItem.publishedAt || new Date().toISOString()) : undefined,
        });
        success('News article updated successfully');
      } else {
        WebsiteCmsService.createNews(user, user.schoolId, {
          title,
          slug: calculatedSlug,
          excerpt,
          content,
          coverImage,
          author,
          tags,
          status: isPublished ? 'PUBLISHED' : 'DRAFT',
          isFeatured,
          publishedAt: isPublished ? new Date().toISOString() : '',
        });
        success('New article published to school newsroom');
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      error(err.message || 'Failed to save article');
    }
  };

  const handleDelete = (id: string) => {
    if (!user || !user.schoolId) return;
    if (!window.confirm('Are you sure you want to delete this article?')) return;

    try {
      WebsiteCmsService.deleteNews(user, user.schoolId, id);
      success('Article deleted successfully');
      loadData();
    } catch (err: any) {
      error(err.message || 'Failed to delete article');
    }
  };

  const handleTogglePublish = (item: SchoolNews) => {
    if (!user || !user.schoolId) return;
    try {
      const willPublish = item.status !== 'PUBLISHED' && !(item as any).isPublished;
      WebsiteCmsService.updateNews(user, user.schoolId, item.id, {
        status: willPublish ? 'PUBLISHED' : 'DRAFT',
        publishedAt: willPublish ? new Date().toISOString() : item.publishedAt,
      });
      info(
        `Article is now ${willPublish ? 'PUBLISHED publicly' : 'DRAFT / HIDDEN'}`
      );
      loadData();
    } catch (err: any) {
      error(err.message || 'Failed to update visibility');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            <Flame className="w-4 h-4" />
            <span>School News & Press Releases</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage News & Announcements</h1>
          <p className="text-xs text-slate-500 mt-1">
            Publish academic announcements, athletic victories, and official press bulletins.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Article</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {newsList.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
          >
            {item.coverImage && (
              <div className="h-44 overflow-hidden relative">
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  {item.isFeatured && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 shadow-xs">
                      Featured
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      item.status === 'PUBLISHED'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {item.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : 'Draft'}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-2">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.excerpt || item.content}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleTogglePublish(item)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                >
                  {item.status === 'PUBLISHED' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{item.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingItem ? 'Edit Article' : 'Compose News Article'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Article Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Greenwood Scholars Triumph at National Science Olympiad"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingItem) setSlug(generateSlug(e.target.value));
                  }}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
                  <input
                    type="text"
                    required
                    placeholder="greenwood-scholars-science-olympiad"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Author Byline</label>
                  <input
                    type="text"
                    placeholder="Office of Communications"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Excerpt</label>
                <input
                  type="text"
                  placeholder="Brief 1-2 sentence preview..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Article Content *</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Write the full report or press release..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    placeholder="STEM, Awards, HighSchool"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>Publish Article Publicly</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-amber-500"
                  />
                  <span>Pin as Featured on Homepage</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
