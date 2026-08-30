import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Filter, Phone, Mail, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { StudentService } from '../../services/studentService';
import { AcademicService } from '../../services/academicService';
import { Student, SchoolClass, SchoolSection } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';

export const StudentAdmissionsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { success, error } = useToast();

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<SchoolSection[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // New Student Form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [admissionNumber, setAdmissionNumber] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [dob, setDob] = useState('2010-05-14');
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  const loadData = async () => {
    if (!currentUser) return;
    try {
      const [stList, clList] = await Promise.all([
        StudentService.getStudents(schoolId, currentUser),
        AcademicService.getClasses(schoolId, currentUser),
      ]);
      setStudents(stList);
      setClasses(clList);
      if (clList.length > 0) {
        setClassId(clList[0].id);
        const secList = await AcademicService.getSections(schoolId, currentUser, clList[0].id);
        setSections(secList);
        if (secList.length > 0) setSectionId(secList[0].id);
      }
    } catch (err: unknown) {
      error('Failed to load student registry');
    }
  };

  useEffect(() => {
    loadData();
  }, [schoolId, currentUser]);

  const handleClassChange = async (cid: string) => {
    setClassId(cid);
    if (!currentUser) return;
    const secList = await AcademicService.getSections(schoolId, currentUser, cid);
    setSections(secList);
    if (secList.length > 0) setSectionId(secList[0].id);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setLoading(true);
    try {
      const selectedCl = classes.find((c) => c.id === classId);
      const selectedSec = sections.find((s) => s.id === sectionId);

      await StudentService.createStudent(
        schoolId,
        {
          schoolId,
          admissionNumber,
          rollNumber,
          firstName,
          lastName,
          gender,
          dateOfBirth: dob,
          classId,
          className: selectedCl?.name,
          sectionId,
          sectionName: selectedSec?.name,
          studentStatus: 'ACTIVE',
          email,
          phone,
          admissionDate: new Date().toISOString().slice(0, 10),
          academicYearId: 'ay_2026_2027',
          emergencyContactName: guardianName,
          emergencyContactPhone: guardianPhone,
          address: 'Main Town St',
        },
        currentUser
      );

      success(`Student ${firstName} ${lastName} enrolled successfully.`);
      await loadData();
      setModalOpen(false);
      setFirstName('');
      setLastName('');
      setAdmissionNumber('');
      setRollNumber('');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to create student record');
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter((s) => {
    const matchesClass = selectedClass === 'ALL' || s.classId === selectedClass;
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      (s.fullName || `${s.firstName} ${s.lastName}`).toLowerCase().includes(q) ||
      s.admissionNumber.toLowerCase().includes(q) ||
      (s.rollNumber || '').toLowerCase().includes(q);
    return matchesClass && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Admissions & Enrollment Directory"
        description="Manage permanent student rosters, enrollment tracking, guardian contacts, and status life cycles."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Admit New Student</span>
          </button>
        }
      />

      <Card>
        <CardHeader actions={
          <div className="flex items-center gap-3">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="ALL">All Grades & Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or adm no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        }>
          <CardTitle>Enrolled Students ({filtered.length} Records)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Student & Admission</th>
                  <th className="p-4">Class / Section</th>
                  <th className="p-4">Roll No</th>
                  <th className="p-4">Guardian Contact</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {st.fullName || `${st.firstName} ${st.lastName}`}
                      </div>
                      <div className="text-slate-400 font-mono text-[11px]">Adm: {st.admissionNumber}</div>
                    </td>
                    <td className="p-4 text-slate-700 dark:text-slate-300">
                      {st.className || 'Grade 10'} • {st.sectionName || 'Section A'}
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {st.rollNumber || '-'}
                    </td>
                    <td className="p-4">
                      <span className="text-slate-800 dark:text-slate-200 block">{st.emergencyContactName || 'Guardian'}</span>
                      <span className="text-slate-400 text-[10px]">{st.emergencyContactPhone || st.phone}</span>
                    </td>
                    <td className="p-4">
                      <Badge variant="emerald">{st.studentStatus}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Admit New Student</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">First Name *</label>
                  <input
                    required
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Last Name *</label>
                  <input
                    required
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Admission No *</label>
                  <input
                    required
                    type="text"
                    value={admissionNumber}
                    onChange={(e) => setAdmissionNumber(e.target.value)}
                    placeholder="e.g. ADM-2026-009"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Roll No *</label>
                  <input
                    required
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. 101"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Class *</label>
                  <select
                    value={classId}
                    onChange={(e) => handleClassChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Section *</label>
                  <select
                    value={sectionId}
                    onChange={(e) => setSectionId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Guardian Name *</label>
                  <input
                    required
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="Parent / Guardian"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Guardian Phone *</label>
                  <input
                    required
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="+1 555-0199"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
                >
                  {loading ? 'Admitting...' : 'Complete Admission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
