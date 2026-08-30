import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { PortalService } from '../../services/portalService';
import { ProfileCorrectionRequest } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Heart,
  ShieldCheck,
  Edit3,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  GraduationCap,
  Building,
} from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const { activeStudent, isParent, selectedChildId } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [corrections, setCorrections] = useState<ProfileCorrectionRequest[]>([]);
  const [loadingCorrections, setLoadingCorrections] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [fieldKey, setFieldKey] = useState('emergencyContactPhone');
  const [requestedValue, setRequestedValue] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  const fieldOptions = [
    { key: 'emergencyContactPhone', label: 'Emergency Contact Phone Number', currentValue: activeStudent?.emergencyContactPhone || '' },
    { key: 'address', label: 'Residential Address', currentValue: activeStudent?.address || '' },
    { key: 'bloodGroup', label: 'Blood Group', currentValue: activeStudent?.bloodGroup || '' },
    { key: 'phone', label: 'Primary Contact Phone', currentValue: activeStudent?.phone || '' },
    { key: 'email', label: 'Student Contact Email', currentValue: activeStudent?.email || '' },
  ];

  const selectedFieldConfig = fieldOptions.find((f) => f.key === fieldKey) || fieldOptions[0];

  useEffect(() => {
    const loadCorrections = async () => {
      if (!activeStudent || !currentUser) return;
      setLoadingCorrections(true);
      try {
        const reqs = await PortalService.getProfileCorrectionRequests(schoolId, activeStudent.id, currentUser);
        setCorrections(reqs);
      } catch (err) {
        console.error('Failed to load profile corrections:', err);
      } finally {
        setLoadingCorrections(false);
      }
    };
    loadCorrections();
  }, [activeStudent?.id, schoolId, currentUser]);

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !currentUser) return;
    if (!requestedValue.trim() || !reason.trim()) {
      showToast('Please enter both the new value and justification reason', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const newReq = await PortalService.submitProfileCorrection(
        {
          schoolId,
          studentId: activeStudent.id,
          field: fieldKey,
          currentValue: selectedFieldConfig.currentValue,
          requestedValue: requestedValue.trim(),
          reason: reason.trim(),
        },
        currentUser
      );

      setCorrections((prev) => [newReq, ...prev]);
      showToast('Profile correction request submitted for administrative verification', 'success');
      setShowModal(false);
      setRequestedValue('');
      setReason('');
    } catch (err: any) {
      showToast(err.message || 'Failed to submit correction request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!activeStudent) {
    return (
      <div className="p-8 text-center text-slate-500">
        No active student record selected.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* If guardian, show child switcher banner */}
      <ChildSwitcher />

      <PageHeader
        title={`${isParent ? `${activeStudent.firstName}'s Verified Profile` : 'My Student Profile'}`}
        description="Official institutional student demographics, verified academic enrollment standing, and emergency contact details."
        actions={
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <Edit3 className="w-4 h-4" />
            <span>Request Profile Correction</span>
          </button>
        }
      />

      {/* Main Student Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-blue-600 text-white font-bold text-3xl flex items-center justify-center shadow-md">
            {activeStudent.firstName[0]}
          </div>
          <div className="space-y-1 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {activeStudent.fullName}
              </h1>
              <Badge variant="emerald">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Active Enrollment
                </span>
              </Badge>
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{activeStudent.className} • {activeStudent.sectionName}</span>
              <span>•</span>
              <span>Admission No: <strong className="text-slate-700 dark:text-slate-300">{activeStudent.admissionNumber}</strong></span>
              <span>•</span>
              <span>Roll No: <strong className="text-slate-700 dark:text-slate-300">{activeStudent.rollNumber}</strong></span>
            </p>
          </div>
        </div>
      </div>

      {/* Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Academic & Institution Data */}
        <Card>
          <CardHeader>
            <CardTitle>Academic & Enrollment Records</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-blue-500" />
                  <span>Enrolled Grade</span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                  {activeStudent.className}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Homeroom Section</span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                  {activeStudent.sectionName}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Admission Date</span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {activeStudent.admissionDate}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
                  <span>Academic Standing</span>
                </div>
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Regular / Full-Time
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Homeroom Faculty Advisor
              </div>
              <div className="flex items-center justify-between">
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {activeStudent.className === 'Grade 10' ? 'Dr. Arthur Vance (Senior Faculty)' : 'Samuel Cooper (Faculty Advisor)'}
                </div>
                <span className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">Room 204</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal & Demographic Data */}
        <Card>
          <CardHeader>
            <CardTitle>Personal & Medical Demographics</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                Date of Birth
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{activeStudent.dateOfBirth}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                Gender
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{activeStudent.gender}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500" />
                Blood Group
              </span>
              <span className="font-bold text-rose-600 dark:text-rose-400">{activeStudent.bloodGroup || 'O+'}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                Student Email
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">{activeStudent.email}</span>
            </div>

            <div className="flex items-start justify-between py-2">
              <span className="text-slate-500 flex items-center gap-2 shrink-0">
                <MapPin className="w-4 h-4 text-slate-400" />
                Registered Address
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">
                {activeStudent.address}, {activeStudent.city}, {activeStudent.state} {activeStudent.postalCode}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Emergency & Guardian Verification */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Verified Emergency & Guardian Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Primary Guardian Name
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-sm">
                  {activeStudent.emergencyContactName || 'Jonathan Vance'}
                </div>
                <div className="text-blue-600 dark:text-blue-400 font-semibold text-[11px]">
                  Relationship: {activeStudent.emergencyContactRelationship || 'Father'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Emergency Phone Number
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{activeStudent.emergencyContactPhone || '+1 (555) 382-9011'}</span>
                </div>
                <div className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                  Verified for SMS & Emergency Dispatch
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Secondary Communications
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-sm truncate">
                  parent.vance@gmail.com
                </div>
                <div className="text-slate-500 text-[11px]">
                  Authorized for portal billing & report cards
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Correction Request History */}
      <Card>
        <CardHeader actions={
          <button
            onClick={() => setShowModal(true)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>New Correction Request</span>
          </button>
        }>
          <CardTitle>Profile Correction Requests & Administrative Audit Status</CardTitle>
        </CardHeader>
        <CardContent className="p-5 text-xs">
          {loadingCorrections ? (
            <div className="py-6 text-center text-slate-400">Loading request status...</div>
          ) : corrections.length === 0 ? (
            <div className="py-6 text-center text-slate-500">
              No correction requests logged for this student profile.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3">Field</th>
                    <th className="pb-3">Current Value</th>
                    <th className="pb-3">Requested Value</th>
                    <th className="pb-3">Reason / Notes</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Review Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {corrections.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 font-semibold text-slate-900 dark:text-white">
                        {req.field}
                      </td>
                      <td className="py-3 text-slate-500 line-through">
                        {req.currentValue}
                      </td>
                      <td className="py-3 font-semibold text-blue-600 dark:text-blue-400">
                        {req.requestedValue}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate" title={req.reason}>
                        {req.reason}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={
                            req.status === 'APPROVED'
                              ? 'emerald'
                              : req.status === 'REJECTED'
                              ? 'red'
                              : 'amber'
                          }
                        >
                          <span className="flex items-center gap-1">
                            {req.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3" />}
                            {req.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                            {req.status === 'PENDING' && <Clock className="w-3 h-3" />}
                            {req.status}
                          </span>
                        </Badge>
                      </td>
                      <td className="py-3 text-slate-500 text-[11px]">
                        {req.reviewNotes || 'Pending school registrar audit'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal for Requesting Profile Correction */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Submit Profile Correction Request
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Student: {activeStudent.fullName} ({activeStudent.admissionNumber})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitCorrection} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Field Requiring Update
                </label>
                <select
                  value={fieldKey}
                  onChange={(e) => setFieldKey(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  {fieldOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Current Verified Value
                </label>
                <input
                  type="text"
                  disabled
                  value={selectedFieldConfig.currentValue}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Requested New Value <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter corrected value (e.g. updated phone number)"
                  value={requestedValue}
                  onChange={(e) => setRequestedValue(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Reason for Correction & Proof Notes <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain why this change is necessary (e.g., father changed primary daytime mobile phone)."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  All profile corrections undergo administrative verification before updating permanent academic transcripts.
                </span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
