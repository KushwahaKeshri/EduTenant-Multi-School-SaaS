import React, { useState } from 'react';
import {
  X,
  Check,
  AlertTriangle,
  Calendar,
  Clock,
  UserCheck,
  Send,
  MessageSquare,
} from 'lucide-react';
import {
  AttendanceStatus,
  AttendanceCorrectionRequest,
  CalendarEvent,
  LowAttendanceAlert,
} from '../../types';

// ========================================================
// 1. Attendance Correction Modal (Teachers & Admins)
// ========================================================
export const AttendanceCorrectionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  currentStatus: AttendanceStatus;
  date: string;
  isApprovalRequired?: boolean;
  onConfirm: (newStatus: AttendanceStatus, reason: string) => Promise<void>;
}> = ({ isOpen, onClose, studentName, currentStatus, date, isApprovalRequired, onConfirm }) => {
  const [newStatus, setNewStatus] = useState<AttendanceStatus>(
    currentStatus === 'ABSENT' ? 'EXCUSED' : 'PRESENT'
  );
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setLoading(true);
    try {
      await onConfirm(newStatus, reason.trim());
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isApprovalRequired ? 'Submit Correction Request' : 'Correct Attendance Record'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Record for <span className="font-semibold text-slate-800 dark:text-slate-200">{studentName}</span> ({date})
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Current Status
            </label>
            <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-700 dark:text-slate-300">
              {currentStatus}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Requested New Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'EXCUSED'] as AttendanceStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setNewStatus(st)}
                  className={`py-2 px-2.5 rounded-xl border text-center font-bold text-[11px] transition-all ${
                    newStatus === st
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Reason / Medical Certificate / Justification <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Doctor's sick note received by front desk; bus delay confirmed..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {isApprovalRequired && (
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 flex items-start gap-2.5 text-[11px] text-blue-900 dark:text-blue-200">
              <AlertTriangle className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
              <span>
                According to school policy, corrections submitted by faculty require administrative review before updating the permanent ledger.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !reason.trim()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs disabled:opacity-50"
            >
              {loading ? 'Submitting...' : isApprovalRequired ? 'Submit Request' : 'Save Correction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================================================
// 2. Correction Review Modal (School Admins)
// ========================================================
export const CorrectionReviewModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  request: AttendanceCorrectionRequest | null;
  onReview: (requestId: string, action: 'APPROVE' | 'REJECT', remarks?: string) => Promise<void>;
}> = ({ isOpen, onClose, request, onReview }) => {
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !request) return null;

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    setLoading(true);
    try {
      await onReview(request.id, action, remarks.trim());
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Review Correction Request</h3>
            <p className="text-xs text-slate-500 mt-0.5">Submitted by {request.requestedByName}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 pt-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Student:</span>
              <span className="font-bold text-slate-900 dark:text-white">{request.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Class & Section:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {request.className} • {request.sectionName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Session Date:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{request.date}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-700">
              <span className="text-slate-500">Change:</span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">
                  {request.oldStatus}
                </span>
                <span>→</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                  {request.newStatus}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Teacher's Stated Reason
            </label>
            <p className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 italic text-slate-700 dark:text-slate-300">
              "{request.reason}"
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Administrative Review Notes (Optional)
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Verified with medical office; approved"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleAction('REJECT')}
              className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold hover:bg-red-100"
            >
              Reject
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleAction('APPROVE')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
            >
              Approve & Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ========================================================
// 3. Add Calendar Event Modal
// ========================================================
export const AddCalendarEventModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  academicYearId: string;
  onAdd: (event: Omit<CalendarEvent, 'id' | 'createdAt'>) => Promise<void>;
}> = ({ isOpen, onClose, academicYearId, onAdd }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CalendarEvent['type']>('HOLIDAY');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [isAttendanceCounted, setIsAttendanceCounted] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await onAdd({
        schoolId: '',
        academicYearId,
        title: title.trim(),
        type,
        startDate,
        endDate,
        isAttendanceCounted,
        description: description.trim(),
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Academic Calendar Event</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Winter Break, Midterm Examinations, Sports Day"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="HOLIDAY">Holiday / Break</option>
                <option value="EXAM_DAY">Exam Day</option>
                <option value="SPECIAL_EVENT">School Event / Sports</option>
                <option value="WORKING_DAY">Special Working Day</option>
                <option value="STAFF_ONLY">Staff Development Day</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Attendance Policy
              </label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAttendanceCounted}
                  onChange={(e) => setIsAttendanceCounted(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="text-slate-700 dark:text-slate-300">Mandatory Attendance</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details regarding schedule, venue, or departmental instructions..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              {loading ? 'Adding...' : 'Add Event to Calendar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================================================
// 4. Dispatch Low Attendance Notice Modal
// ========================================================
export const DispatchNoticeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  alert: LowAttendanceAlert | null;
  onDispatch: (studentId: string) => Promise<void>;
}> = ({ isOpen, onClose, alert, onDispatch }) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !alert) return null;

  const handleSend = async () => {
    setLoading(true);
    try {
      await onDispatch(alert.studentId);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Dispatch Advisory Notice</h3>
              <p className="text-xs text-slate-500">Parent / Guardian Alert Notification</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 pt-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Student:</span>
              <span className="font-bold text-slate-900 dark:text-white">{alert.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Current Rate:</span>
              <span className="font-bold text-red-600">{alert.attendancePercentage}% ({alert.presentDays}/{alert.totalDays} days)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Recipient:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {alert.parentName} ({alert.parentPhone || alert.parentEmail || 'On Record'})
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <span className="font-bold block text-slate-800 dark:text-slate-200">SMS Preview:</span>
            <p>
              "Official Notice from Greenwood Academy: Attendance rate for {alert.studentName} is currently {alert.attendancePercentage}%, which is below the required 85% threshold. Please review the student portal or contact administration."
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleSend}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? 'Dispatching...' : 'Send Advisory SMS'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
