import React, { useState, useEffect, useId } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Copy,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Edit2,
  Building2,
  Filter,
  Layers,
  ArrowRight,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { TimetableService, TimetableValidationResult } from '../../services/timetableService';
import { MockDataStore } from '../../services/mockDataStore';
import {
  TimetableEntry,
  Period,
  Room,
  DayOfWeek,
  SchoolClass,
  SchoolSection,
  Subject,
  Teacher,
  SubstituteAssignment,
} from '../../types';

const DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export const AdminTimetablePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [substitutes, setSubstitutes] = useState<SubstituteAssignment[]>([]);

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'GRID' | 'PERIODS' | 'SUBSTITUTES'>('GRID');
  const [loading, setLoading] = useState(true);

  // Modals
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null);
  const [slotFormData, setSlotFormData] = useState<{
    dayOfWeek: DayOfWeek;
    periodId: string;
    subjectId: string;
    teacherId: string;
    roomId: string;
  }>({
    dayOfWeek: 'MONDAY',
    periodId: '',
    subjectId: '',
    teacherId: '',
    roomId: '',
  });

  const [conflictValidation, setConflictValidation] = useState<TimetableValidationResult | null>(null);

  // Period Modal
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [periodFormData, setPeriodFormData] = useState<{
    name: string;
    periodNumber: number;
    startTime: string;
    endTime: string;
    type: 'REGULAR' | 'BREAK' | 'LUNCH' | 'ASSEMBLY' | 'ACTIVITY' | 'OTHER';
  }>({
    name: '',
    periodNumber: 1,
    startTime: '08:30',
    endTime: '09:15',
    type: 'REGULAR',
  });

  // Duplicate Day Modal
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [sourceDay, setSourceDay] = useState<DayOfWeek>('MONDAY');
  const [targetDays, setTargetDays] = useState<DayOfWeek[]>(['TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']);

  // Substitute Modal
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [subFormData, setSubFormData] = useState<{
    date: string;
    periodId: string;
    classId: string;
    sectionId: string;
    subjectId: string;
    originalTeacherId: string;
    substituteTeacherId: string;
    reason: string;
  }>({
    date: new Date().toISOString().split('T')[0],
    periodId: '',
    classId: '',
    sectionId: '',
    subjectId: '',
    originalTeacherId: '',
    substituteTeacherId: '',
    reason: 'Medical Leave / Personal Emergency',
  });

  const slotDaySelectId = useId();
  const slotPeriodSelectId = useId();
  const slotSubjectSelectId = useId();
  const slotTeacherSelectId = useId();
  const slotRoomSelectId = useId();
  const periodNameInputId = useId();
  const periodNumberInputId = useId();
  const periodStartTimeInputId = useId();
  const periodEndTimeInputId = useId();
  const periodTypeSelectId = useId();
  const subDateInputId = useId();
  const subPeriodSelectId = useId();
  const subOrigTeacherSelectId = useId();
  const subCoverTeacherSelectId = useId();
  const subClassSelectId = useId();
  const subSectionSelectId = useId();
  const subSubjectSelectId = useId();
  const subReasonInputId = useId();

  const academicYearId = 'ay_2026_2027';

  // Load all master entities
  const loadData = async () => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const cls = MockDataStore.getClasses().filter((c) => c.schoolId === activeSchool.id);
      const sec = MockDataStore.getSections().filter((s) => s.schoolId === activeSchool.id);
      const sub = MockDataStore.getSubjects().filter((s) => s.schoolId === activeSchool.id);
      const tch = MockDataStore.getTeachers().filter((t) => t.schoolId === activeSchool.id);
      const rms = await TimetableService.getRooms(activeSchool.id, currentUser);
      const prds = await TimetableService.getPeriods(activeSchool.id, academicYearId, currentUser);
      const tte = await TimetableService.getTimetableEntries(
        activeSchool.id,
        { academicYearId },
        currentUser
      );
      const subs = await TimetableService.getSubstituteAssignments(activeSchool.id, {}, currentUser);

      setClasses(cls);
      setSections(sec);
      setSubjects(sub);
      setTeachers(tch);
      setRooms(rms);
      setPeriods(prds);
      setEntries(tte);
      setSubstitutes(subs);

      if (cls.length > 0 && !selectedClassId) {
        setSelectedClassId(cls[0].id);
        const firstSec = sec.filter((s) => s.classId === cls[0].id);
        if (firstSec.length > 0) setSelectedSectionId(firstSec[0].id);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to load timetable data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeSchool, currentUser]);

  // When class changes, select first section
  const handleClassChange = (cId: string) => {
    setSelectedClassId(cId);
    const relatedSec = sections.filter((s) => s.classId === cId);
    if (relatedSec.length > 0) {
      setSelectedSectionId(relatedSec[0].id);
    } else {
      setSelectedSectionId('');
    }
  };

  // Live Slot Conflict Check
  const checkConflicts = (formData: typeof slotFormData) => {
    if (!activeSchool || !formData.periodId || !formData.teacherId || !formData.roomId) {
      setConflictValidation(null);
      return;
    }
    const period = periods.find((p) => p.id === formData.periodId);
    if (!period) return;

    const result = TimetableService.validateSlot(
      activeSchool.id,
      academicYearId,
      {
        classId: selectedClassId,
        sectionId: selectedSectionId,
        subjectId: formData.subjectId,
        teacherId: formData.teacherId,
        dayOfWeek: formData.dayOfWeek,
        periodId: formData.periodId,
        startTime: period.startTime,
        endTime: period.endTime,
        roomId: formData.roomId,
      },
      editingSlot?.id
    );

    setConflictValidation(result);
  };

  // Slot Save
  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser) return;

    const period = periods.find((p) => p.id === slotFormData.periodId);
    if (!period) {
      showToast('Select a valid period', 'error');
      return;
    }

    try {
      if (editingSlot) {
        await TimetableService.updateTimetableEntry(currentUser, activeSchool.id, editingSlot.id, {
          dayOfWeek: slotFormData.dayOfWeek,
          periodId: slotFormData.periodId,
          subjectId: slotFormData.subjectId,
          teacherId: slotFormData.teacherId,
          roomId: slotFormData.roomId,
          startTime: period.startTime,
          endTime: period.endTime,
        });
        showToast('Timetable slot updated successfully', 'success');
      } else {
        await TimetableService.createTimetableEntry(currentUser, activeSchool.id, {
          academicYearId,
          classId: selectedClassId,
          sectionId: selectedSectionId,
          subjectId: slotFormData.subjectId,
          teacherId: slotFormData.teacherId,
          dayOfWeek: slotFormData.dayOfWeek,
          periodId: slotFormData.periodId,
          startTime: period.startTime,
          endTime: period.endTime,
          roomId: slotFormData.roomId,
        });
        showToast('Timetable slot scheduled successfully', 'success');
      }
      setIsSlotModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Conflict detected', 'error');
    }
  };

  const handleDeleteSlot = async (id: string) => {
    if (!activeSchool || !currentUser) return;
    if (!window.confirm('Delete this timetable slot?')) return;
    try {
      await TimetableService.deleteTimetableEntry(currentUser, activeSchool.id, id);
      showToast('Slot removed', 'info');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Period Save
  const handleSavePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser) return;
    try {
      await TimetableService.createPeriod(currentUser, activeSchool.id, {
        academicYearId,
        ...periodFormData,
        status: 'ACTIVE',
      });
      showToast(`Period "${periodFormData.name}" added`, 'success');
      setIsPeriodModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Duplicate Day Schedule
  const handleDuplicateDay = async () => {
    if (!activeSchool || !currentUser) return;
    if (targetDays.length === 0) {
      showToast('Select at least one target day to duplicate', 'error');
      return;
    }
    try {
      const count = await TimetableService.duplicateDaySchedule(
        currentUser,
        activeSchool.id,
        academicYearId,
        selectedClassId,
        selectedSectionId,
        sourceDay,
        targetDays
      );
      showToast(`Successfully duplicated ${count} timetable slots across target days`, 'success');
      setIsDuplicateModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Save Substitute
  const handleSaveSubstitute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser) return;
    try {
      await TimetableService.assignSubstituteTeacher(currentUser, activeSchool.id, {
        academicYearId,
        ...subFormData,
      });
      showToast('Substitute teacher assigned & notified', 'success');
      setIsSubModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const filteredEntries = entries.filter(
    (e) => e.classId === selectedClassId && e.sectionId === selectedSectionId
  );

  return (
    <div id="admin-timetable-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Calendar className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            Timetable Engine & Scheduler
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Build and manage academic schedules with automated 3-way conflict detection (Teacher, Room, Class), day duplication, and substitute assignments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-duplicate-day"
            onClick={() => setIsDuplicateModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <Copy className="w-4 h-4" />
            Duplicate Day
          </button>
          <button
            id="btn-assign-substitute"
            onClick={() => {
              if (periods.length > 0) setSubFormData((prev) => ({ ...prev, periodId: periods[0].id }));
              if (classes.length > 0) setSubFormData((prev) => ({ ...prev, classId: classes[0].id }));
              if (sections.length > 0) setSubFormData((prev) => ({ ...prev, sectionId: sections[0].id }));
              if (subjects.length > 0) setSubFormData((prev) => ({ ...prev, subjectId: subjects[0].id }));
              if (teachers.length >= 2) {
                setSubFormData((prev) => ({
                  ...prev,
                  originalTeacherId: teachers[0].id,
                  substituteTeacherId: teachers[1].id,
                }));
              }
              setIsSubModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Assign Substitute
          </button>
          <button
            id="btn-add-slot"
            onClick={() => {
              setEditingSlot(null);
              setSlotFormData({
                dayOfWeek: 'MONDAY',
                periodId: periods[0]?.id || '',
                subjectId: subjects[0]?.id || '',
                teacherId: teachers[0]?.id || '',
                roomId: rooms[0]?.id || '',
              });
              setConflictValidation(null);
              setIsSlotModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Schedule Slot
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('GRID')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'GRID'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Weekly Timetable Matrix
        </button>
        <button
          onClick={() => setActiveTab('PERIODS')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'PERIODS'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Periods & Bell Schedule ({periods.length})
        </button>
        <button
          onClick={() => setActiveTab('SUBSTITUTES')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'SUBSTITUTES'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Substitute Coverage ({substitutes.length})
        </button>
      </div>

      {activeTab === 'GRID' && (
        <>
          {/* Class & Section Selector Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                Select Cohort:
              </span>

              <select
                id="timetable-class-select"
                value={selectedClassId}
                onChange={(e) => handleClassChange(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                id="timetable-section-select"
                value={selectedSectionId}
                onChange={(e) => setSelectedSectionId(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
              >
                {sections
                  .filter((s) => s.classId === selectedClassId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      Section {s.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
              <span>Active Academic Year: 2026–2027</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {filteredEntries.length} Slots Configured
              </span>
            </div>
          </div>

          {/* Matrix Grid */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            {loading ? (
              <div className="p-12 text-center text-slate-400">
                <div className="w-7 h-7 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto mb-3" />
                <span className="text-xs">Rendering timetable grid...</span>
              </div>
            ) : periods.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Clock className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No periods defined</p>
                <p className="text-xs text-slate-400 mt-1">Configure your daily periods first in the "Periods" tab.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[850px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4 w-32 border-r border-slate-200 dark:border-slate-800 text-center">
                        Day / Period
                      </th>
                      {periods.map((p) => (
                        <th key={p.id} className="py-3 px-3 border-r border-slate-200 dark:border-slate-800 text-center">
                          <span className="font-bold text-slate-900 dark:text-white block">{p.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {p.startTime} – {p.endTime}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {DAYS.map((day) => (
                      <tr key={day} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                        <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200 bg-slate-50/80 dark:bg-slate-800/40 border-r border-slate-200 dark:border-slate-800 text-center">
                          {day.substring(0, 3)}
                        </td>
                        {periods.map((p) => {
                          if (p.type === 'BREAK') {
                            return (
                              <td
                                key={p.id}
                                className="py-2 px-2 border-r border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/50 text-center"
                              >
                                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                                  {p.name}
                                </span>
                              </td>
                            );
                          }

                          const slot = filteredEntries.find(
                            (e) => e.dayOfWeek === day && e.periodId === p.id
                          );

                          return (
                            <td
                              key={p.id}
                              className="p-2 border-r border-slate-200 dark:border-slate-800 align-top h-24"
                            >
                              {slot ? (
                                <div className="h-full p-2 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex flex-col justify-between group relative">
                                  <div>
                                    <div className="font-bold text-blue-950 dark:text-blue-200 truncate">
                                      {slot.subjectNameSnapshot}
                                    </div>
                                    <div className="text-[10px] text-blue-700 dark:text-blue-300 flex items-center gap-1 mt-0.5 truncate">
                                      <UserCheck className="w-3 h-3 shrink-0" />
                                      <span className="truncate">{slot.teacherNameSnapshot}</span>
                                    </div>
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                      <Building2 className="w-3 h-3 shrink-0" />
                                      <span className="truncate">{slot.roomNameSnapshot}</span>
                                    </div>
                                  </div>

                                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end gap-1 pt-1 border-t border-blue-200/60 dark:border-blue-800/60 mt-1">
                                    <button
                                      onClick={() => {
                                        setEditingSlot(slot);
                                        setSlotFormData({
                                          dayOfWeek: slot.dayOfWeek,
                                          periodId: slot.periodId,
                                          subjectId: slot.subjectId,
                                          teacherId: slot.teacherId,
                                          roomId: slot.roomId,
                                        });
                                        setConflictValidation(null);
                                        setIsSlotModalOpen(true);
                                      }}
                                      className="p-1 rounded-md hover:bg-blue-200/50 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300"
                                      title="Edit Slot"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSlot(slot.id)}
                                      className="p-1 rounded-md hover:bg-rose-100 text-rose-600"
                                      title="Remove Slot"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingSlot(null);
                                    setSlotFormData({
                                      dayOfWeek: day,
                                      periodId: p.id,
                                      subjectId: subjects[0]?.id || '',
                                      teacherId: teachers[0]?.id || '',
                                      roomId: rooms[0]?.id || '',
                                    });
                                    setConflictValidation(null);
                                    setIsSlotModalOpen(true);
                                  }}
                                  className="w-full h-full rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 text-slate-300 dark:text-slate-600 hover:text-blue-600 flex items-center justify-center transition-all"
                                  title="Add Slot"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'PERIODS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Daily Bell Periods</h3>
              <p className="text-xs text-slate-500">Configure standard class durations, recess, and assembly blocks.</p>
            </div>
            <button
              onClick={() => {
                setPeriodFormData({
                  name: `Period ${periods.length + 1}`,
                  periodNumber: periods.length + 1,
                  startTime: '09:00',
                  endTime: '09:45',
                  type: 'REGULAR',
                });
                setIsPeriodModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4 inline mr-1.5" />
              Add Period
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {periods.map((period) => (
              <div
                key={period.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                    {period.periodNumber}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{period.name}</h4>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {period.startTime} – {period.endTime}
                    </span>
                    <span className="block mt-0.5 text-[9px] font-semibold uppercase text-slate-500">
                      {period.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'SUBSTITUTES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Substitute Assignments</h3>
              <p className="text-xs text-slate-500">Temporary faculty reassignment logs with reason tracking.</p>
            </div>
            <button
              onClick={() => setIsSubModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs"
            >
              <UserPlus className="w-4 h-4 inline mr-1.5" />
              New Substitute Assignment
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            {substitutes.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">No substitute assignments logged.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Date & Period</th>
                      <th className="py-3 px-4">Absent Instructor</th>
                      <th className="py-3 px-4">Substitute Instructor</th>
                      <th className="py-3 px-4">Reason</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {substitutes.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                          {s.date} (Period {s.periodId})
                        </td>
                        <td className="py-3.5 px-4">{s.originalTeacherNameSnapshot}</td>
                        <td className="py-3.5 px-4 font-bold text-purple-600 dark:text-purple-400">
                          {s.substituteTeacherNameSnapshot}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{s.reason}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SLOT SCHEDULE MODAL WITH CONFLICT CHECKING */}
      {isSlotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                {editingSlot ? 'Edit Timetable Slot' : 'Schedule Timetable Slot'}
              </h3>
              <button
                onClick={() => setIsSlotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={slotDaySelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Day of Week *
                  </label>
                  <select
                    id={slotDaySelectId}
                    value={slotFormData.dayOfWeek}
                    onChange={(e) => {
                      const updated = { ...slotFormData, dayOfWeek: e.target.value as DayOfWeek };
                      setSlotFormData(updated);
                      checkConflicts(updated);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={slotPeriodSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bell Period *
                  </label>
                  <select
                    id={slotPeriodSelectId}
                    value={slotFormData.periodId}
                    onChange={(e) => {
                      const updated = { ...slotFormData, periodId: e.target.value };
                      setSlotFormData(updated);
                      checkConflicts(updated);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {periods
                      .filter((p) => p.type !== 'BREAK')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.startTime} - {p.endTime})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={slotSubjectSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Subject *
                </label>
                <select
                  id={slotSubjectSelectId}
                  value={slotFormData.subjectId}
                  onChange={(e) => {
                    const updated = { ...slotFormData, subjectId: e.target.value };
                    setSlotFormData(updated);
                    checkConflicts(updated);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={slotTeacherSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Faculty Instructor *
                  </label>
                  <select
                    id={slotTeacherSelectId}
                    value={slotFormData.teacherId}
                    onChange={(e) => {
                      const updated = { ...slotFormData, teacherId: e.target.value };
                      setSlotFormData(updated);
                      checkConflicts(updated);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={slotRoomSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Allocated Space / Room *
                  </label>
                  <select
                    id={slotRoomSelectId}
                    value={slotFormData.roomId}
                    onChange={(e) => {
                      const updated = { ...slotFormData, roomId: e.target.value };
                      setSlotFormData(updated);
                      checkConflicts(updated);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conflict Status Display */}
              {conflictValidation && !conflictValidation.valid && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Conflict Detected:
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {conflictValidation.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {conflictValidation && conflictValidation.valid && conflictValidation.warnings.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Workload Notice:
                  </div>
                  <ul className="list-disc list-inside text-[11px]">
                    {conflictValidation.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {conflictValidation && conflictValidation.valid && conflictValidation.warnings.length === 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Slot is completely free of teacher, room, and cohort conflicts.
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSlotModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={conflictValidation ? !conflictValidation.valid : false}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold shadow-xs"
                >
                  {editingSlot ? 'Update Slot' : 'Confirm Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PERIOD CONFIG MODAL */}
      {isPeriodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Add Bell Period Slot
            </h3>
            <form onSubmit={handleSavePeriod} className="space-y-4 text-xs">
              <div>
                <label htmlFor={periodNameInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Period Name *
                </label>
                <input
                  id={periodNameInputId}
                  type="text"
                  required
                  placeholder="e.g. Period 1 or Lunch Recess"
                  value={periodFormData.name}
                  onChange={(e) => setPeriodFormData({ ...periodFormData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={periodNumberInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Period Number
                  </label>
                  <input
                    id={periodNumberInputId}
                    type="number"
                    min="1"
                    value={periodFormData.periodNumber}
                    onChange={(e) =>
                      setPeriodFormData({ ...periodFormData, periodNumber: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor={periodTypeSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Type
                  </label>
                  <select
                    id={periodTypeSelectId}
                    value={periodFormData.type}
                    onChange={(e) => setPeriodFormData({ ...periodFormData, type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    <option value="REGULAR">Regular Teaching Class</option>
                    <option value="BREAK">Short Break / Recess</option>
                    <option value="LUNCH">Lunch Period</option>
                    <option value="ASSEMBLY">Morning Assembly</option>
                    <option value="ACTIVITY">Sports / Activity</option>
                    <option value="OTHER">Other / Homeroom</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={periodStartTimeInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time *
                  </label>
                  <input
                    id={periodStartTimeInputId}
                    type="time"
                    required
                    value={periodFormData.startTime}
                    onChange={(e) => setPeriodFormData({ ...periodFormData, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor={periodEndTimeInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Time *
                  </label>
                  <input
                    id={periodEndTimeInputId}
                    type="time"
                    required
                    value={periodFormData.endTime}
                    onChange={(e) => setPeriodFormData({ ...periodFormData, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsPeriodModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Add Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DUPLICATE DAY MODAL */}
      {isDuplicateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 text-xs">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Copy className="w-4 h-4 text-blue-600" />
              Duplicate Daily Timetable
            </h3>
            <p className="text-slate-500 mb-4">
              Copy all scheduled slots from a source day to multiple target days with automatic conflict checking.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Source Day:</label>
                <select
                  value={sourceDay}
                  onChange={(e) => setSourceDay(e.target.value as DayOfWeek)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Days:</label>
                <div className="grid grid-cols-2 gap-2">
                  {DAYS.filter((d) => d !== sourceDay).map((d) => (
                    <label
                      key={d}
                      className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <input
                        type="checkbox"
                        checked={targetDays.includes(d)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTargetDays([...targetDays, d]);
                          } else {
                            setTargetDays(targetDays.filter((td) => td !== d));
                          }
                        }}
                        className="rounded-md border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-300">{d}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsDuplicateModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDuplicateDay}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                Duplicate Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBSTITUTE MODAL */}
      {isSubModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 text-xs">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-purple-600" />
              Assign Substitute Teacher
            </h3>
            <p className="text-slate-500 mb-4">
              Reassign a teaching period to an active faculty member and immediately dispatch in-app and push notifications.
            </p>

            <form onSubmit={handleSaveSubstitute} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={subDateInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Date *
                  </label>
                  <input
                    id={subDateInputId}
                    type="date"
                    required
                    value={subFormData.date}
                    onChange={(e) => setSubFormData({ ...subFormData, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor={subPeriodSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Period *
                  </label>
                  <select
                    id={subPeriodSelectId}
                    value={subFormData.periodId}
                    onChange={(e) => setSubFormData({ ...subFormData, periodId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {periods.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.startTime} - {p.endTime})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={subOrigTeacherSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Absent Instructor *
                  </label>
                  <select
                    id={subOrigTeacherSelectId}
                    value={subFormData.originalTeacherId}
                    onChange={(e) => setSubFormData({ ...subFormData, originalTeacherId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={subCoverTeacherSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Covering Substitute *
                  </label>
                  <select
                    id={subCoverTeacherSelectId}
                    value={subFormData.substituteTeacherId}
                    onChange={(e) => setSubFormData({ ...subFormData, substituteTeacherId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor={subClassSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class *
                  </label>
                  <select
                    id={subClassSelectId}
                    value={subFormData.classId}
                    onChange={(e) => setSubFormData({ ...subFormData, classId: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={subSectionSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section *
                  </label>
                  <select
                    id={subSectionSelectId}
                    value={subFormData.sectionId}
                    onChange={(e) => setSubFormData({ ...subFormData, sectionId: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={subSubjectSelectId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subject *
                  </label>
                  <select
                    id={subSubjectSelectId}
                    value={subFormData.subjectId}
                    onChange={(e) => setSubFormData({ ...subFormData, subjectId: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={subReasonInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Absence / Substitution *
                </label>
                <input
                  id={subReasonInputId}
                  type="text"
                  required
                  value={subFormData.reason}
                  onChange={(e) => setSubFormData({ ...subFormData, reason: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSubModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-xs"
                >
                  Dispatch Substitute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
