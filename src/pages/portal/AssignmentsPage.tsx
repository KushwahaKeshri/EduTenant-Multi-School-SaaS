import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { PortalService } from '../../services/portalService';
import { StudentAssignment } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import {
  BookOpen,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  User,
  Send,
  Award,
  Filter,
} from 'lucide-react';

export const AssignmentsPage: React.FC = () => {
  const { activeStudent, isParent } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'SUBMITTED' | 'GRADED'>('ALL');

  // Submit modal state
  const [selectedAssignment, setSelectedAssignment] = useState<StudentAssignment | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadAssignments = async () => {
      if (!activeStudent || !currentUser) return;
      setLoading(true);
      try {
        const data = await PortalService.getAssignments(
          schoolId,
          activeStudent.classId || 'class_greenwood_g10',
          activeStudent.sectionId || 'sec_greenwood_10a',
          currentUser
        );
        setAssignments(data);
      } catch (err) {
        console.error('Failed to load assignments:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAssignments();
  }, [activeStudent?.id, activeStudent?.classId, activeStudent?.sectionId, schoolId, currentUser]);

  const handleOpenSubmitModal = (assignment: StudentAssignment) => {
    setSelectedAssignment(assignment);
    setSubmissionNotes('');
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !currentUser) return;

    setSubmitting(true);
    try {
      const updated = await PortalService.submitAssignment(
        selectedAssignment.id,
        currentUser,
        submissionNotes
      );

      setAssignments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );

      showToast(`Assignment "${selectedAssignment.title}" submitted successfully!`, 'success');
      setSelectedAssignment(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit assignment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!activeStudent) {
    return <div className="p-8 text-center text-slate-500">No active student selected.</div>;
  }

  const filtered = assignments.filter((a) => {
    if (statusFilter === 'ALL') return true;
    return a.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      <PageHeader
        title={`${isParent ? `${activeStudent.firstName}'s Homework & Assignments` : 'My Homework & Assignments'}`}
        description={`Course assignments, project deadlines, and submissions for ${activeStudent.className} — ${activeStudent.sectionName}.`}
        actions={
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {(['ALL', 'PENDING', 'SUBMITTED'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === filter
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {filter === 'ALL' ? 'All Tasks' : filter.charAt(0) + filter.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading assignments...</div>
      ) : filtered.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-slate-500 text-xs">
          No assignments found matching the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => {
            const isPending = item.status === 'PENDING';
            const isSubmitted = item.status === 'SUBMITTED';
            const isGraded = item.status === 'GRADED';

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                      {item.subjectName} ({item.subjectCode})
                    </span>
                    <Badge variant={isSubmitted ? 'emerald' : isGraded ? 'purple' : 'amber'}>
                      <span className="flex items-center gap-1">
                        {isSubmitted && <CheckCircle2 className="w-3 h-3" />}
                        {isPending && <Clock className="w-3 h-3" />}
                        {isGraded && <Award className="w-3 h-3" />}
                        {item.status}
                      </span>
                    </Badge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Teacher: {item.teacherName}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Assigned: {item.assignedDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                      <Clock className="w-3.5 h-3.5" />
                      Due Date: {item.dueDate}
                    </span>
                    <span>•</span>
                    <span>Max Marks: {item.maxMarks} pts</span>
                  </div>
                </div>

                {/* Submission Action */}
                <div className="shrink-0 flex items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                  {isPending ? (
                    <button
                      onClick={() => handleOpenSubmitModal(item)}
                      className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>Submit Assignment</span>
                    </button>
                  ) : (
                    <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Work Submitted</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Dialog Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Submit Homework Solution
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {selectedAssignment.subjectName} • Due: {selectedAssignment.dueDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedAssignment.title}
                </div>
                <p className="text-slate-500 text-[11px]">
                  {selectedAssignment.description}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Submission Notes, Answers or Repository Link <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Type your final answer steps, summary notes, or paste Google Drive / GitHub solution URL..."
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 text-[11px] flex items-start gap-2">
                <FileText className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                <span>
                  Once submitted, the submission timestamp is logged in the institutional audit log and notified to {selectedAssignment.teacherName}.
                </span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Confirm Submission'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
