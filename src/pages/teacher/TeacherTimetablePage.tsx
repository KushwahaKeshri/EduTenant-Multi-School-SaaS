import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Building2,
  Users,
  AlertCircle,
  CheckCircle2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { TimetableService } from '../../services/timetableService';
import { MockDataStore } from '../../services/mockDataStore';
import { TimetableEntry, Period, DayOfWeek, SubstituteAssignment } from '../../types';

const DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export const TeacherTimetablePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [substitutes, setSubstitutes] = useState<SubstituteAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('MONDAY');
  const [viewMode, setViewMode] = useState<'WEEKLY' | 'DAILY'>('WEEKLY');

  // Teacher identification
  const currentTeacher = currentUser
    ? MockDataStore.getTeachers().find((t) => t.userId === currentUser.uid || t.email === currentUser.email)
    : null;

  const teacherId = currentTeacher?.id || 't_001'; // Fallback to Dr. Vance

  useEffect(() => {
    const loadTimetable = async () => {
      if (!activeSchool || !currentUser) return;
      try {
        setLoading(true);
        const prds = await TimetableService.getPeriods(activeSchool.id, 'ay_2026_2027', currentUser);
        const tte = await TimetableService.getTimetableEntries(
          activeSchool.id,
          { teacherId, academicYearId: 'ay_2026_2027' },
          currentUser
        );
        const subs = await TimetableService.getSubstituteAssignments(
          activeSchool.id,
          { teacherId },
          currentUser
        );

        setPeriods(prds);
        setEntries(tte);
        setSubstitutes(subs);
      } catch (err: any) {
        showToast(err.message || 'Failed to load schedule', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadTimetable();
  }, [activeSchool, currentUser, teacherId]);

  return (
    <div id="teacher-timetable-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Clock className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            My Teaching Timetable & Schedule
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Weekly instructional schedule for {currentTeacher?.fullName || 'Faculty Instructor'} ({currentTeacher?.employeeId || 'FAC-101'}).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center gap-1 text-xs font-semibold">
            <button
              onClick={() => setViewMode('WEEKLY')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'WEEKLY'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Full Week
            </button>
            <button
              onClick={() => setViewMode('DAILY')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'DAILY'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Day-by-Day
            </button>
          </div>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Print Schedule
          </button>
        </div>
      </div>

      {/* Substitute Coverage Alert if any */}
      {substitutes.length > 0 && (
        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-purple-950 dark:text-purple-200 block">
              Active Substitute Duties ({substitutes.length})
            </span>
            <div className="text-purple-800 dark:text-purple-300 mt-1 space-y-1">
              {substitutes.map((s) => (
                <div key={s.id}>
                  • <strong>{s.date} (Period {s.periodId})</strong>: Covering {s.originalTeacherNameSnapshot} — {s.reason}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Day Selector (for Daily View) */}
      {viewMode === 'DAILY' && (
        <div className="flex items-center justify-between p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1 overflow-x-auto">
            {DAYS.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedDay === d
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full Weekly Matrix */}
      {viewMode === 'WEEKLY' ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <div className="w-7 h-7 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto mb-3" />
              <span className="text-xs">Loading faculty schedule...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[800px]">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4 w-32 border-r border-slate-200 dark:border-slate-800 text-center">
                      Day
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

                        const slot = entries.find((e) => e.dayOfWeek === day && e.periodId === p.id);

                        return (
                          <td
                            key={p.id}
                            className="p-2 border-r border-slate-200 dark:border-slate-800 align-top h-24"
                          >
                            {slot ? (
                              <div className="h-full p-2.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex flex-col justify-between">
                                <div>
                                  <div className="font-bold text-blue-950 dark:text-blue-200 truncate">
                                    {slot.subjectNameSnapshot}
                                  </div>
                                  <div className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold mt-0.5">
                                    {slot.classNameSnapshot} ({slot.sectionNameSnapshot})
                                  </div>
                                </div>

                                <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-2">
                                  <Building2 className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{slot.roomNameSnapshot}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="h-full flex items-center justify-center text-slate-300 dark:text-slate-700 text-[10px]">
                                Free
                              </div>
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
      ) : (
        /* Daily View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {periods
            .filter((p) => p.type !== 'BREAK')
            .map((period) => {
              const slot = entries.find((e) => e.dayOfWeek === selectedDay && e.periodId === period.id);

              return (
                <div
                  key={period.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    slot
                      ? 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-800/80 shadow-xs'
                      : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 font-mono">
                      {period.name} ({period.startTime} – {period.endTime})
                    </span>
                    {slot ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        Scheduled
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                        No Class
                      </span>
                    )}
                  </div>

                  {slot ? (
                    <div className="space-y-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {slot.subjectNameSnapshot}
                      </h4>
                      <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span>
                            {slot.classNameSnapshot} – {slot.sectionNameSnapshot}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-purple-600" />
                          <span>{slot.roomNameSnapshot}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 py-3">Preparation & grading period</p>
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};
