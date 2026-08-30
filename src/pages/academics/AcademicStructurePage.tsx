import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Layers, Calendar, CheckCircle2, ChevronRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { AcademicService } from '../../services/academicService';
import { AcademicYear, SchoolClass, SchoolSection, Subject } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';

export const AcademicStructurePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error } = useToast();

  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);
  const [sections, setSections] = useState<SchoolSection[]>([]);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  const loadData = async () => {
    if (!currentUser) return;
    try {
      const [yList, cList, sList] = await Promise.all([
        AcademicService.getAcademicYears(schoolId, currentUser),
        AcademicService.getClasses(schoolId, currentUser),
        AcademicService.getSubjects(schoolId, currentUser),
      ]);
      setYears(yList);
      setClasses(cList);
      setSubjects(sList);
      if (cList.length > 0) {
        setSelectedClass(cList[0]);
        const secList = await AcademicService.getSections(schoolId, currentUser, cList[0].id);
        setSections(secList);
      }
    } catch (err: unknown) {
      error('Failed to load academic structure');
    }
  };

  useEffect(() => {
    loadData();
  }, [schoolId, currentUser]);

  const handleSelectClass = async (cls: SchoolClass) => {
    setSelectedClass(cls);
    if (!currentUser) return;
    const secList = await AcademicService.getSections(schoolId, currentUser, cls.id);
    setSections(secList);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Academic Structure & Curriculum Hierarchy"
          description="Configure academic years, grade levels, classroom sections, and departmental subject catalogs."
        />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs self-start sm:self-center">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Historical Archive Retention Active</span>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
        <span>This record is part of historical academic data and cannot be permanently deleted. Entities with past enrollment or attendance are safely preserved.</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Classes Column */}
        <Card>
          <CardHeader>
            <CardTitle>Grade Levels & Classes</CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {classes.map((cls) => (
              <button
                key={cls.id}
                onClick={() => handleSelectClass(cls)}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-semibold transition-all ${
                  selectedClass?.id === cls.id
                    ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold">{cls.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Code: {cls.code}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Sections in selected class */}
        <Card>
          <CardHeader>
            <CardTitle>Sections for {selectedClass?.name || 'Selected Class'}</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {sections.map((sec) => (
              <div
                key={sec.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{sec.name}</span>
                  <Badge variant="blue">Cap: {sec.capacity}</Badge>
                </div>
                <div className="text-slate-500 text-[11px]">
                  Class Teacher: <span className="font-semibold text-slate-700 dark:text-slate-300">{sec.classTeacherName || 'Unassigned'}</span>
                </div>
                <div className="text-slate-400 text-[10px]">Room: {sec.roomNumber || 'TBD'}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Subject Directory */}
        <Card>
          <CardHeader>
            <CardTitle>Subject Catalog ({subjects.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {subjects.map((sub) => (
              <div
                key={sub.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">{sub.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{sub.code} • {sub.type}</span>
                </div>
                <Badge variant={sub.type === 'THEORY' ? 'purple' : 'slate'}>{sub.type}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
