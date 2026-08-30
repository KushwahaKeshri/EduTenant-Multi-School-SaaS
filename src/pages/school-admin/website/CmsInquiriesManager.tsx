import React, { useState, useEffect } from 'react';
import { MessageSquare, Search, Filter, Mail, Phone, Calendar, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { PublicInquiry } from '../../../types';

export const CmsInquiriesManager: React.FC = () => {
  const { currentUser: user } = useAuth();
  const { success, error } = useToast();

  const [inquiries, setInquiries] = useState<PublicInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeInquiry, setActiveInquiry] = useState<PublicInquiry | null>(null);

  const loadData = () => {
    if (!user || !user.schoolId) return;
    try {
      const list = WebsiteCmsService.getSchoolInquiries(user, user.schoolId);
      setInquiries(list);
    } catch (err: any) {
      error(err.message || 'Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleStatusChange = (id: string, newStatus: 'NEW' | 'CONTACTED' | 'RESOLVED' | 'CLOSED') => {
    if (!user || !user.schoolId) return;
    try {
      WebsiteCmsService.updateInquiryStatus(user, user.schoolId, id, newStatus);
      success(`Inquiry status updated to ${newStatus}`);
      loadData();
      if (activeInquiry && activeInquiry.id === id) {
        setActiveInquiry({ ...activeInquiry, status: newStatus });
      }
    } catch (err: any) {
      error(err.message || 'Failed to update status');
    }
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = selectedStatus === 'ALL' || inq.status === selectedStatus;
    const matchesType = selectedType === 'ALL' || inq.type === selectedType;
    const matchesSearch =
      searchQuery === '' ||
      inq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inq.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inq.phone && inq.phone.includes(searchQuery)) ||
      (inq.message && inq.message.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            <MessageSquare className="w-4 h-4" />
            <span>Admissions & Public Desk</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Website Inquiries & Applications</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review parent queries, admission applications, and general community contact submissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-blue-50 border border-blue-100 text-xs font-bold text-blue-800">
            {inquiries.filter((i) => i.status === 'NEW').length} New Pending
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['ALL', 'NEW', 'CONTACTED', 'RESOLVED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by parent name, email, text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
          />
        </div>
      </div>

      {/* Inquiries Table & Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="divide-y divide-slate-100">
            {filteredInquiries.map((inq) => {
              const isSelected = activeInquiry?.id === inq.id;
              return (
                <div
                  key={inq.id}
                  onClick={() => setActiveInquiry(inq)}
                  className={`p-4 sm:p-5 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected ? 'bg-blue-50/70 border-l-4 border-blue-600' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{inq.name}</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
                        {inq.type}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center gap-3">
                      <span>{inq.email}</span>
                      {inq.phone && <span>• {inq.phone}</span>}
                    </div>

                    {inq.classSeekingAdmission && (
                      <div className="text-[11px] font-semibold text-blue-600">
                        Seeking: {inq.classSeekingAdmission}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 line-clamp-1 mt-1">{inq.message}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inq.status === 'NEW'
                          ? 'bg-amber-100 text-amber-800'
                          : inq.status === 'CONTACTED'
                          ? 'bg-blue-100 text-blue-800'
                          : inq.status === 'RESOLVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {inq.status}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredInquiries.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-xs">
                No inquiries matching selected filters.
              </div>
            )}
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-5">
          {activeInquiry ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6 sticky top-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">
                    {activeInquiry.type} INQUIRY
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{activeInquiry.name}</h3>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(activeInquiry.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <a href={`mailto:${activeInquiry.email}`} className="text-blue-600 font-semibold hover:underline">
                    {activeInquiry.email}
                  </a>
                </div>

                {activeInquiry.phone && (
                  <div className="flex items-center gap-2 text-slate-700">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <a href={`tel:${activeInquiry.phone}`} className="text-slate-900 font-semibold">
                      {activeInquiry.phone}
                    </a>
                  </div>
                )}

                {activeInquiry.classSeekingAdmission && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 font-semibold">
                    Class / Grade Level Seeking: {activeInquiry.classSeekingAdmission}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Message / Inquiry Details</label>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {activeInquiry.message}
                </div>
              </div>

              {/* Status Update Actions */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700">Update Lead / Inquiry Status</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'CONTACTED')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      activeInquiry.status === 'CONTACTED'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    Mark Contacted
                  </button>
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'RESOLVED')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      activeInquiry.status === 'RESOLVED'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    Mark Enrolled / Resolved
                  </button>
                  <button
                    onClick={() => handleStatusChange(activeInquiry.id, 'CLOSED')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all col-span-2 ${
                      activeInquiry.status === 'CLOSED'
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    Close / Archive Inquiry
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-8 text-center text-slate-400 text-xs">
              Select an inquiry on the left to view full parent details and manage admission follow-up status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
