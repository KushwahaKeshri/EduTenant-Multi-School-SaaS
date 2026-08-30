import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { PortalService } from '../../services/portalService';
import { TimetableSlot } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import {
  Clock,
  Calendar,
  BookOpen,
  User,
  MapPin,
  Sparkles,
  ChevronRight,
  School,
  CalendarDays,
} from 'lucide-react';

const DAYS: Array<'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY'> = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
];

export const TimetablePage: React.FC = () => {
  const { activeStudent, isParent } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();

  const [selectedDay, setSelectedDay] = useState<'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY'>('MONDAY');
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadTimetable = async () => {
      if (!activeStudent || !currentUser) return;
      setLoading(true);
      try {
        const data = await PortalService.getTimetable(
          schoolId,
          activeStudent.classId || 'class_greenwood_g10',
          activeStudent.sectionId || 'sec_greenwood_10a',
          currentUser
        );
        setSlots(data);
      } catch (err) {
        console.error('Failed to load timetable:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTimetable();
  }, [activeStudent?.id, activeStudent?.classId, activeStudent?.sectionId, schoolId, currentUser]);

  if (!activeStudent) {
    return <div className="p-8 text-center text-slate-500">No active student selected.</div>;
  }

  const daySlots = slots
    .filter((s) => s.day === selectedDay)
    .sort((a, b) => a.periodNumber - b.periodNumber);

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      <PageHeader
        title={`${isParent ? `${activeStudent.firstName}'s Class Timetable` : 'My Weekly Class Schedule'}`}
        description={`Academic schedule for ${activeStudent.className} — ${activeStudent.sectionName}. Synchronized with faculty allocations.`}
        actions={
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'daily'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Day by Day
            </button>
            <button
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'weekly'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Weekly Grid
            </button>
          </div>
        }
      />

      {/* Day Selector Pills (for daily mode) */}
      {viewMode === 'daily' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {DAYS.map((day) => {
            const isDaySelected = selectedDay === day;
            const count = slots.filter((s) => s.day === day).length;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isDaySelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{day.charAt(0) + day.slice(1).toLowerCase()}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isDaySelected
                      ? 'bg-blue-700 text-blue-100'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Daily View Content */}
      {viewMode === 'daily' ? (
        <div className="space-y-4">
          {loading ? (
            <div className="py-12 text-center text-slate-400">Loading period schedule...</div>
          ) : daySlots.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-slate-500 text-xs">
              No scheduled class periods found for {selectedDay}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {daySlots.map((slot, index) => (
                <div
                  key={slot.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  {/* Period badge & timing */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">P{slot.periodNumber}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">#{index + 1}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          55 mins
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">
                        {slot.subjectName}
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Code: {slot.subjectCode}
                      </span>
                    </div>
                  </div>

                  {/* Teacher & Location info */}
                  <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span>{slot.teacherName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{slot.roomNumber}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Weekly Matrix Grid View */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-3 w-28">Day</th>
                <th className="pb-3">Period 1 (08:30)</th>
                <th className="pb-3">Period 2 (09:35)</th>
                <th className="pb-3">Period 3 (10:45)</th>
                <th className="pb-3">Period 4 (12:30)</th>
                <th className="pb-3">Period 5 (01:35)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {DAYS.map((day) => {
                const dayPeriods = slots.filter((s) => s.day === day);
                return (
                  <tr key={day} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-4 font-bold text-slate-900 dark:text-white">
                      {day.charAt(0) + day.slice(1).toLowerCase()}
                    </td>
                    {[1, 2, 3, 4, 5].map((pNum) => {
                      const slot = dayPeriods.find((s) => s.periodNumber === pNum);
                      return (
                        <td key={pNum} className="py-4 px-2">
                          {slot ? (
                            <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 space-y-1">
                              <div className="font-bold text-blue-700 dark:text-blue-300 leading-tight">
                                {slot.subjectName}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {slot.teacherName} • {slot.roomNumber}
                              </div>
                            </div>
                          ) : (
                            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400 text-center">
                              Study / Recess
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
