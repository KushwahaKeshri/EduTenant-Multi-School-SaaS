import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, BookOpen, Mail, Phone, Layers, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { AcademicService } from '../../services/academicService';
import { Teacher, TeacherAssignment } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';

export const TeacherWorkloadPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser) return;
      const [tList, aList] = await Promise.all([
        AcademicService.getTeachers(schoolId, currentUser),
        AcademicService.getTeacherAssignments(schoolId, currentUser),
      ]);
      setTeachers(tList);
      setAssignments(aList);
    };
    loadData();
  }, [schoolId, currentUser]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Faculty Management & Workload Allocation"
          description="Teacher rosters, departmental affiliations, homeroom responsibilities, and subject period distribution."
        />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs self-start sm:self-center">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Faculty History Protection Active</span>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
        <span>Faculty with historical attendance, assignments, or class records are protected against hard deletion and transitioned through Inactive / Resigned status.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((teacher) => {
          const teacherAssigned = assignments.filter((a) => a.teacherId === teacher.id);
          return (
            <Card key={teacher.id}>
              <CardHeader actions={<Badge variant="emerald">{teacher.status}</Badge>}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold flex items-center justify-center text-sm">
                    {teacher.fullName?.[0] || 'T'}
                  </div>
                  <div>
                    <CardTitle>{teacher.fullName}</CardTitle>
                    <span className="text-[10px] text-slate-400 font-mono">Emp: {teacher.employeeId}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs">
                <div className="space-y-1 text-slate-600 dark:text-slate-400">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    Dept: {teacher.department} • {teacher.designation}
                  </div>
                  <div>{teacher.email}</div>
                  <div className="text-[11px] text-slate-400">{teacher.qualification}</div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Active Subject Allocations ({teacherAssigned.length})
                  </span>
                  {teacherAssigned.map((a) => (
                    <div
                      key={a.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {a.subjectName || 'Subject'}
                      </span>
                      <span className="text-slate-500 text-[11px]">
                        {a.className} • {a.sectionName}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
