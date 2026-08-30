import React, { useState, useEffect } from 'react';
import { Building, Plus, Trash2, Edit2, Eye, EyeOff, Check, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { Facility, FacilityCategory } from '../../../types';

export const CmsFacilitiesManager: React.FC = () => {
  const { currentUser: user } = useAuth();
  const { success, error, info } = useToast();

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FacilityCategory>('LAB');
  const [description, setDescription] = useState('');
  const [imageUrls, setImageUrls] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const loadData = () => {
    if (!user || !user.schoolId) return;
    try {
      const list = WebsiteCmsService.getAdminFacilities(user, user.schoolId);
      setFacilities(list);
    } catch (err: any) {
      error(err.message || 'Failed to load facilities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const openCreateModal = () => {
    setEditingFacility(null);
    setName('');
    setCategory('LAB');
    setDescription('');
    setImageUrls('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80');
    setIsPublished(true);
    setShowModal(true);
  };

  const openEditModal = (fac: Facility) => {
    setEditingFacility(fac);
    setName(fac.name);
    setCategory(fac.category || 'LAB');
    setDescription(fac.description);
    setImageUrls(fac.imageUrls.join(', '));
    setIsPublished(fac.isPublished);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.schoolId) return;

    const urls = imageUrls
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);

    try {
      if (editingFacility) {
        WebsiteCmsService.updateFacility(user, user.schoolId, editingFacility.id, {
          name,
          category,
          description,
          imageUrls: urls,
          isPublished,
        });
        success('Facility updated successfully');
      } else {
        WebsiteCmsService.createFacility(user, user.schoolId, {
          name,
          category,
          description,
          imageUrls: urls,
          displayOrder: facilities.length + 1,
          isPublished,
        });
        success('New facility added to campus catalog');
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      error(err.message || 'Failed to save facility');
    }
  };

  const handleDelete = (id: string) => {
    if (!user || !user.schoolId) return;
    if (!window.confirm('Are you sure you want to remove this facility?')) return;

    try {
      WebsiteCmsService.deleteFacility(user, user.schoolId, id);
      success('Facility deleted successfully');
      loadData();
    } catch (err: any) {
      error(err.message || 'Failed to delete facility');
    }
  };

  const handleTogglePublish = (fac: Facility) => {
    if (!user || !user.schoolId) return;
    try {
      WebsiteCmsService.updateFacility(user, user.schoolId, fac.id, {
        isPublished: !fac.isPublished,
      });
      info(
        `Facility is now ${!fac.isPublished ? 'PUBLISHED publicly' : 'UNPUBLISHED (Hidden)'}`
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
            <Building className="w-4 h-4" />
            <span>Campus Infrastructure CMS</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage School Facilities</h1>
          <p className="text-xs text-slate-500 mt-1">
            Showcase laboratories, sports complexes, libraries, and performing arts centers.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Facility</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilities.map((fac) => (
          <div
            key={fac.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div className="h-44 overflow-hidden relative">
              <img
                src={fac.imageUrls[0] || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80'}
                alt={fac.name}
                className="w-full h-full object-cover"
              />
              <span
                className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  fac.isPublished
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-amber-500 text-white shadow-xs'
                }`}
              >
                {fac.isPublished ? 'Published' : 'Draft / Hidden'}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-blue-600">{fac.category}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{fac.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{fac.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleTogglePublish(fac)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                >
                  {fac.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{fac.isPublished ? 'Unpublish' : 'Publish'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(fac)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(fac.id)}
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
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingFacility ? 'Edit Facility' : 'Add New Campus Facility'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Facility Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advanced Robotics Lab"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FacilityCategory)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-white"
                >
                  <option value="LAB">Science & Computer Laboratories</option>
                  <option value="CLASSROOM">Smart Classrooms & Lecture Halls</option>
                  <option value="LIBRARY">Central & Digital Libraries</option>
                  <option value="SPORTS">Sports & Athletics Complex</option>
                  <option value="AUDITORIUM">Performing Arts Auditorium</option>
                  <option value="ARTS">Creative Arts & Music Studios</option>
                  <option value="TRANSPORT">Fleet Transportation</option>
                  <option value="HOSTEL">Boarding & Hostel Facilities</option>
                  <option value="OTHER">General Infrastructure</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Details regarding equipment, capacity, and student usage..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Image URLs (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..., https://..."
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="publishFacility"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <label htmlFor="publishFacility" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Publish to public website immediately
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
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
                  Save Facility
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
