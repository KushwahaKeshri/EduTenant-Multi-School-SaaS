import React, { useState, useEffect, useId } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  FileText,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Paperclip,
  Award,
  Send,
  RotateCcw,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AssignmentService } from '../../services/assignmentService';
import { MockDataStore } from '../../services/mockDataStore';
import {
  Assignment,
  StudentAssignmentSubmission,
  AssignmentType,
  AssignmentStatus,
  AssignmentAttachment,
  SchoolClass,
  SchoolSection,
  Subject,
} from '../../types';

export const TeacherAssignmentsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterClassId, setFilterClassId] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Creation / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [formData, setFormData] = useState<{
    classId: string;
    sectionId: string;
    subjectId: string;
    title: string;
    description: string;
    instructions: string;
    assignmentType: AssignmentType;
    dueDate: string;
    maxMarks: number;
    allowLateSubmission: boolean;
    status: AssignmentStatus;
    attachmentUrl: string;
    attachmentName: string;
  }>({
    classId: '',
    sectionId: '',
    subjectId: '',
    title: '',
    description: '',
    instructions: '',
    assignmentType: 'HOMEWORK',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    maxMarks: 100,
    allowLateSubmission: true,
    status: 'PUBLISHED',
    attachmentUrl: '',
    attachmentName: '',
  });

  // Submission Review Modal
  const [selectedAssignmentForReview, setSelectedAssignmentForReview] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<StudentAssignmentSubmission[]>([]);
  const [gradingSubmission, setGradingSubmission] = useState<StudentAssignmentSubmission | null>(null);
  const [gradeMarks, setGradeMarks] = useState<number>(0);
  const [gradeFeedback, setGradeFeedback] = useState<string>('');

  const classSelectId = useId();
  const sectionSelectId = useId();
  const subjectSelectId = useId();
  const titleInputId = useId();
  const typeSelectId = useId();
  const maxMarksInputId = useId();
  const dueDateInputId = useId();
  const descTextareaId = useId();
  const instructionsTextareaId = useId();
  const attachNameInputId = useId();
  const attachUrlInputId = useId();
  const statusSelectId = useId();
  const gradeMarksInputId = useId();
  const gradeFeedbackTextareaId = useId();

  // Current Teacher identification
  const currentTeacher = currentUser
    ? MockDataStore.getTeachers().find((t) => t.userId === currentUser.uid || t.email === currentUser.email)
    : null;
  const teacherId = currentTeacher?.id || 't_001';

  const loadAssignments = async () => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const data = await AssignmentService.getAssignments(
        activeSchool.id,
        { teacherId },
        currentUser
      );
      setAssignments(data);

      const cls = MockDataStore.getClasses().filter((c) => c.schoolId === activeSchool.id);
      const sec = MockDataStore.getSections().filter((s) => s.schoolId === activeSchool.id);
      const sub = MockDataStore.getSubjects().filter((s) => s.schoolId === activeSchool.id);

      setClasses(cls);
      setSections(sec);
      setSubjects(sub);

      if (cls.length > 0 && !formData.classId) {
        setFormData((prev) => ({
          ...prev,
          classId: cls[0].id,
          sectionId: sec.filter((s) => s.classId === cls[0].id)[0]?.id || '',
          subjectId: sub[0]?.id || '',
        }));
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load assignments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, [activeSchool, currentUser, teacherId]);

  const handleOpenCreate = () => {
    setEditingAssignment(null);
    setFormData({
      classId: classes[0]?.id || '',
      sectionId: sections.filter((s) => s.classId === classes[0]?.id)[0]?.id || '',
      subjectId: subjects[0]?.id || '',
      title: '',
      description: '',
      instructions: '',
      assignmentType: 'HOMEWORK',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      maxMarks: 100,
      allowLateSubmission: true,
      status: 'PUBLISHED',
      attachmentUrl: '',
      attachmentName: '',
    });
    setIsModalOpen(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser) return;

    if (!formData.title.trim()) {
      showToast('Please enter an assignment title', 'error');
      return;
    }

    const attachments: AssignmentAttachment[] = [];
    if (formData.attachmentUrl.trim()) {
      attachments.push({
        fileId: `att_${Date.now()}`,
        storagePath: formData.attachmentUrl,
        fileName: formData.attachmentName || 'Assignment Resource File',
        mimeType: 'application/pdf',
        size: 1024 * 150,
        uploadedBy: currentUser.uid || 'teacher',
        uploadedAt: new Date().toISOString(),
      });
    }

    try {
      if (editingAssignment) {
        await AssignmentService.updateAssignment(currentUser, activeSchool.id, editingAssignment.id, {
          title: formData.title,
          description: formData.description,
          instructions: formData.instructions,
          assignmentType: formData.assignmentType,
          dueDate: `${formData.dueDate}T23:59:59Z`,
          maxMarks: formData.maxMarks,
          allowLateSubmission: formData.allowLateSubmission,
          status: formData.status,
          attachmentReferences: attachments.length > 0 ? attachments : editingAssignment.attachmentReferences,
        });
        showToast('Assignment updated successfully', 'success');
      } else {
        await AssignmentService.createAssignment(currentUser, activeSchool.id, {
          academicYearId: 'ay_2026_2027',
          teacherId,
          classId: formData.classId,
          sectionId: formData.sectionId,
          subjectId: formData.subjectId,
          title: formData.title,
          description: formData.description,
          instructions: formData.instructions,
          assignmentType: formData.assignmentType,
          dueDate: `${formData.dueDate}T23:59:59Z`,
          maxMarks: formData.maxMarks,
          allowLateSubmission: formData.allowLateSubmission,
          status: formData.status,
          attachmentReferences: attachments,
        });
        showToast(
          formData.status === 'PUBLISHED'
            ? 'Assignment created & published to students & parents'
            : 'Assignment saved as draft',
          'success'
        );
      }

      setIsModalOpen(false);
      loadAssignments();
    } catch (err: any) {
      showToast(err.message || 'Failed to save assignment', 'error');
    }
  };

  const handleOpenReview = async (assignment: Assignment) => {
    if (!activeSchool || !currentUser) return;
    try {
      setSelectedAssignmentForReview(assignment);
      const subs = await AssignmentService.getSubmissionsForAssignment(
        activeSchool.id,
        assignment.id,
        currentUser
      );
      setSubmissions(subs);
      setGradingSubmission(null);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleGradeSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser || !gradingSubmission || !selectedAssignmentForReview) return;

    try {
      await AssignmentService.gradeSubmission(currentUser, activeSchool.id, gradingSubmission.id, {
        marksObtained: gradeMarks,
        feedback: gradeFeedback,
      });

      showToast(`Grade recorded for ${gradingSubmission.studentNameSnapshot}`, 'success');

      // Refresh submissions
      const subs = await AssignmentService.getSubmissionsForAssignment(
        activeSchool.id,
        selectedAssignmentForReview.id,
        currentUser
      );
      setSubmissions(subs);
      setGradingSubmission(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit grade', 'error');
    }
  };

  const handleRequestResubmission = async (sub: StudentAssignmentSubmission) => {
    if (!activeSchool || !currentUser) return;
    const reason = window.prompt('Enter instructions/feedback for resubmission:');
    if (!reason) return;

    try {
      await AssignmentService.requestResubmission(currentUser, activeSchool.id, sub.id, reason);
      showToast('Revision requested and student notified', 'info');

      if (selectedAssignmentForReview) {
        const subs = await AssignmentService.getSubmissionsForAssignment(
          activeSchool.id,
          selectedAssignmentForReview.id,
          currentUser
        );
        setSubmissions(subs);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.subjectNameSnapshot.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = filterClassId === 'ALL' || a.classId === filterClassId;
    const matchesStatus = filterStatus === 'ALL' || a.status === filterStatus;
    return matchesSearch && matchesClass && matchesStatus;
  });

  return (
    <div id="teacher-assignments-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <CheckSquare className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            Homework, Tasks & Assignment Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Author assignments, manage resource attachments, review student submissions, and release grades with automated parent alerts.
          </p>
        </div>

        <button
          id="btn-create-assignment"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Assignment
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search assignments by title or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={filterClassId}
            onChange={(e) => setFilterClassId(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">
            <div className="w-7 h-7 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto mb-3" />
            <span className="text-xs">Loading course assignments...</span>
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <CheckSquare className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No assignments created yet</p>
            <p className="text-xs text-slate-400 mt-1">Post assignments and homework to your assigned classes.</p>
          </div>
        ) : (
          filteredAssignments.map((assignment) => (
            <div
              key={assignment.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-800 transition-all shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                    {assignment.assignmentType}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      assignment.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : assignment.status === 'DRAFT'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {assignment.status}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                  {assignment.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {assignment.description || 'No description provided.'}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Subject:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {assignment.subjectNameSnapshot}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Cohort:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {assignment.classNameSnapshot} ({assignment.sectionNameSnapshot})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Due Date:</span>
                    <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                      {new Date(assignment.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Max Points:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {assignment.maxMarks} pts
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenReview(assignment)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  <Users className="w-3.5 h-3.5" />
                  Review Submissions
                </button>

                <button
                  onClick={() => {
                    setEditingAssignment(assignment);
                    setFormData({
                      classId: assignment.classId,
                      sectionId: assignment.sectionId,
                      subjectId: assignment.subjectId,
                      title: assignment.title,
                      description: assignment.description,
                      instructions: assignment.instructions || '',
                      assignmentType: assignment.assignmentType,
                      dueDate: assignment.dueDate.split('T')[0],
                      maxMarks: assignment.maxMarks,
                      allowLateSubmission: assignment.allowLateSubmission,
                      status: assignment.status,
                      attachmentUrl: assignment.attachmentReferences[0]?.storagePath || '',
                      attachmentName: assignment.attachmentReferences[0]?.fileName || '',
                    });
                    setIsModalOpen(true);
                  }}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                  title="Edit Assignment"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE / EDIT ASSIGNMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-600" />
                {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAssignment} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor={classSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class *
                  </label>
                  <select
                    id={classSelectId}
                    value={formData.classId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const relSec = sections.filter((s) => s.classId === cId);
                      setFormData({
                        ...formData,
                        classId: cId,
                        sectionId: relSec[0]?.id || '',
                      });
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={sectionSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section *
                  </label>
                  <select
                    id={sectionSelectId}
                    value={formData.sectionId}
                    onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {sections
                      .filter((s) => s.classId === formData.classId)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          Section {s.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={subjectSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subject *
                  </label>
                  <select
                    id={subjectSelectId}
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={titleInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assignment Title *
                </label>
                <input
                  id={titleInputId}
                  type="text"
                  required
                  placeholder="e.g. Chapter 4: Photosynthesis & Cellular Respiration Report"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor={typeSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Type
                  </label>
                  <select
                    id={typeSelectId}
                    value={formData.assignmentType}
                    onChange={(e) => setFormData({ ...formData, assignmentType: e.target.value as any })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    <option value="HOMEWORK">Homework</option>
                    <option value="PROJECT">Project Work</option>
                    <option value="ESSAY">Essay / Writing</option>
                    <option value="WORKSHEET">Worksheet</option>
                    <option value="LAB_REPORT">Lab Report</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={maxMarksInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Max Score *
                  </label>
                  <input
                    id={maxMarksInputId}
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: parseInt(e.target.value) || 100 })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor={dueDateInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Due Date *
                  </label>
                  <input
                    id={dueDateInputId}
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={descTextareaId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description & Task Overview
                </label>
                <textarea
                  id={descTextareaId}
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarize the learning goals and required deliverables..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor={instructionsTextareaId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Formatting / Submission Instructions
                </label>
                <textarea
                  id={instructionsTextareaId}
                  rows={2}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="e.g. Submit in PDF format with diagrams clearly labeled..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                />
              </div>

              {/* Attachment Reference */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                  Attach Resource Reference (PDF / Worksheet)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id={attachNameInputId}
                    type="text"
                    placeholder="File Display Name"
                    value={formData.attachmentName}
                    onChange={(e) => setFormData({ ...formData, attachmentName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  <input
                    id={attachUrlInputId}
                    type="text"
                    placeholder="Resource URL / Cloud URI"
                    value={formData.attachmentUrl}
                    onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-[11px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="allow-late"
                    checked={formData.allowLateSubmission}
                    onChange={(e) => setFormData({ ...formData, allowLateSubmission: e.target.checked })}
                    className="rounded-md border-slate-300 text-blue-600"
                  />
                  <label htmlFor="allow-late" className="text-slate-700 dark:text-slate-300 font-semibold cursor-pointer">
                    Allow late submissions
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor={statusSelectId} className="font-bold text-slate-600 dark:text-slate-400">
                    Publish Status:
                  </label>
                  <select
                    id={statusSelectId}
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="PUBLISHED">Published (Notify Cohort)</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {editingAssignment ? 'Save Changes' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUBMISSION REVIEW & GRADING MODAL */}
      {selectedAssignmentForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-600" />
                  Submissions: {selectedAssignmentForReview.title}
                </h3>
                <span className="text-xs text-slate-500">
                  {selectedAssignmentForReview.classNameSnapshot} ({selectedAssignmentForReview.sectionNameSnapshot}) • Max Score: {selectedAssignmentForReview.maxMarks} pts
                </span>
              </div>
              <button
                onClick={() => setSelectedAssignmentForReview(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              {submissions.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <Clock className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold">No student submissions recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{sub.studentNameSnapshot}</span>
                            <span className="text-xs font-mono text-slate-400 font-normal">
                              ({sub.rollNumberSnapshot})
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            Submitted: {new Date(sub.submittedAt).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {sub.isLate && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                              Late Submission
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              sub.status === 'GRADED'
                                ? 'bg-emerald-50 text-emerald-700'
                                : sub.status === 'RETURNED'
                                ? 'bg-purple-50 text-purple-700'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </div>
                      </div>

                      {sub.responseText && (
                        <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                          <span className="font-bold text-slate-400 block text-[10px] uppercase mb-0.5">
                            Student Response:
                          </span>
                          {sub.responseText}
                        </div>
                      )}

                      {sub.submissionFiles.length > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400">Attached Work:</span>
                          {sub.submissionFiles.map((f) => (
                            <a
                              key={f.fileId}
                              href={f.storagePath}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:underline text-[11px] font-semibold"
                            >
                              <Paperclip className="w-3 h-3" />
                              {f.fileName}
                            </a>
                          ))}
                        </div>
                      )}

                      {sub.status === 'GRADED' && (
                        <div className="p-2.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                          <div>
                            <span className="font-bold">Score: {sub.marksObtained} / {selectedAssignmentForReview.maxMarks} ({sub.grade})</span>
                            {sub.feedback && <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">Feedback: "{sub.feedback}"</p>}
                          </div>
                          <span className="text-[10px] text-emerald-600">Graded by {sub.gradedBy}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                        <button
                          onClick={() => handleRequestResubmission(sub)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 font-semibold"
                        >
                          <RotateCcw className="w-3 h-3 inline mr-1" />
                          Request Revision
                        </button>
                        <button
                          onClick={() => {
                            setGradingSubmission(sub);
                            setGradeMarks(sub.marksObtained ?? selectedAssignmentForReview.maxMarks);
                            setGradeFeedback(sub.feedback || 'Excellent work!');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                        >
                          <Award className="w-3 h-3 inline mr-1" />
                          {sub.status === 'GRADED' ? 'Edit Grade' : 'Grade Submission'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* INLINE GRADING FORM */}
              {gradingSubmission && (
                <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 mt-4 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950 dark:text-blue-200">
                      Grading: {gradingSubmission.studentNameSnapshot}
                    </span>
                    <button
                      onClick={() => setGradingSubmission(null)}
                      className="text-blue-500 hover:text-blue-700 font-semibold"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleGradeSubmission} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor={gradeMarksInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Marks (Max: {selectedAssignmentForReview.maxMarks}) *
                        </label>
                        <input
                          id={gradeMarksInputId}
                          type="number"
                          min="0"
                          max={selectedAssignmentForReview.maxMarks}
                          required
                          value={gradeMarks}
                          onChange={(e) => setGradeMarks(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor={gradeFeedbackTextareaId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Teacher Written Feedback
                      </label>
                      <textarea
                        id={gradeFeedbackTextareaId}
                        rows={2}
                        value={gradeFeedback}
                        onChange={(e) => setGradeFeedback(e.target.value)}
                        placeholder="Provide constructive academic feedback..."
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5 inline mr-1.5" />
                        Release Grade & Notify Parents
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
