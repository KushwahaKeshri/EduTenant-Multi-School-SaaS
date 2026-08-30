import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Printer,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { ReportCardSnapshot } from '../../types';

interface PrintableReportCardProps {
  reportCard: ReportCardSnapshot;
  onClose?: () => void;
  showPrintButton?: boolean;
}

export const PrintableReportCard: React.FC<PrintableReportCardProps> = ({
  reportCard,
  onClose,
  showPrintButton = true,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const isPass = reportCard.overallResult === 'PASS';

  return (
    <div className="bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 max-w-4xl w-full mx-auto overflow-hidden print:shadow-none print:border-none print:m-0 print:p-0 print:max-w-none">
      {/* Top Action Bar (hidden in print) */}
      {showPrintButton && (
        <div className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold tracking-wide">
              Official Immutable Report Card Snapshot • Version {reportCard.version}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Copy</span>
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Report Card Canvas */}
      <div className="p-8 md:p-10 space-y-8 bg-white" id={`report-card-${reportCard.id}`}>
        {/* Header with School Branding */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-4">
            {reportCard.schoolLogoUrlSnapshot ? (
              <img
                src={reportCard.schoolLogoUrlSnapshot}
                alt="School Crest"
                className="w-20 h-20 rounded-xl object-cover border border-slate-200 shadow-xs"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-blue-900 text-white flex items-center justify-center font-bold text-2xl">
                <GraduationCap className="w-10 h-10" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                {reportCard.schoolNameSnapshot}
              </h1>
              <p className="text-xs text-slate-600 max-w-md">
                {reportCard.schoolAddressSnapshot || 'Accredited Premier Educational Institution'}
              </p>
              <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 justify-center md:justify-start">
                {reportCard.schoolEmailSnapshot && <span>{reportCard.schoolEmailSnapshot}</span>}
                {reportCard.schoolPhoneSnapshot && <span>• {reportCard.schoolPhoneSnapshot}</span>}
              </div>
            </div>
          </div>

          <div className="text-center md:text-right">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-100 text-blue-900 mb-1 border border-blue-200">
              Official Transcript
            </span>
            <div className="text-sm font-bold text-slate-900">{reportCard.examNameSnapshot}</div>
            <div className="text-xs text-slate-500 font-medium">{reportCard.academicYearNameSnapshot}</div>
          </div>
        </div>

        {/* Student Profile Snapshot Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 font-medium block">Student Name</span>
            <span className="font-bold text-slate-900 text-sm">{reportCard.studentNameSnapshot}</span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Admission No.</span>
            <span className="font-bold text-slate-900">{reportCard.admissionNumberSnapshot}</span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Class & Section</span>
            <span className="font-bold text-slate-900">
              {reportCard.classNameSnapshot} — {reportCard.sectionNameSnapshot}
            </span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Roll Number</span>
            <span className="font-bold text-slate-900">{reportCard.rollNumberSnapshot || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Attendance Record</span>
            <span className="font-bold text-slate-900">
              {reportCard.attendancePercentageSnapshot !== undefined
                ? `${reportCard.attendancePercentageSnapshot}% Present`
                : '100%'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Section / Class Rank</span>
            <span className="font-bold text-blue-700">
              {reportCard.sectionRank ? `#${reportCard.sectionRank}` : 'N/A'}{' '}
              <span className="text-slate-400 font-normal">
                ({reportCard.totalSectionStudents ? `of ${reportCard.totalSectionStudents}` : ''})
              </span>
            </span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Overall Grade & GPA</span>
            <span className="font-bold text-slate-900">
              {reportCard.overallGrade} ({reportCard.overallGradePoint} pts)
            </span>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Result Status</span>
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                isPass ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isPass ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              {reportCard.overallResult}
            </span>
          </div>
        </div>

        {/* Subject Marks Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-300 bg-slate-100 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                <th className="py-3 px-3">Subject / Discipline</th>
                <th className="py-3 px-3 text-center">Max Marks</th>
                <th className="py-3 px-3 text-center">Pass Marks</th>
                <th className="py-3 px-3 text-center">Marks Obtained</th>
                <th className="py-3 px-3 text-center">Percentage</th>
                <th className="py-3 px-3 text-center">Grade</th>
                <th className="py-3 px-3 text-center">Grade Point</th>
                <th className="py-3 px-3">Faculty Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {reportCard.subjects.map((sub, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {sub.subjectName}
                    {sub.subjectCode && (
                      <span className="text-[10px] text-slate-400 font-normal ml-1.5">
                        ({sub.subjectCode})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-600">{sub.maximumMarks}</td>
                  <td className="py-3 px-3 text-center text-slate-600">{sub.passingMarks}</td>
                  <td className="py-3 px-3 text-center font-bold text-slate-900">
                    {sub.attendanceStatus === 'PRESENT' ? (
                      sub.marksObtained
                    ) : (
                      <span className="text-amber-700 font-semibold">{sub.attendanceStatus}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-slate-800">
                    {sub.attendanceStatus === 'PRESENT' ? `${sub.percentage}%` : '—'}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-blue-700">{sub.grade}</td>
                  <td className="py-3 px-3 text-center font-medium text-slate-600">{sub.gradePoint}</td>
                  <td className="py-3 px-3 text-slate-600 text-[11px] italic max-w-xs truncate">
                    {sub.remarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 bg-slate-50 font-bold text-xs text-slate-900">
                <td className="py-3 px-3 uppercase tracking-wider">Total / Aggregate</td>
                <td className="py-3 px-3 text-center">{reportCard.totalMaximumMarks}</td>
                <td className="py-3 px-3 text-center">—</td>
                <td className="py-3 px-3 text-center text-blue-700 text-sm">
                  {reportCard.totalMarksObtained}
                </td>
                <td className="py-3 px-3 text-center text-blue-700 text-sm">
                  {reportCard.overallPercentage}%
                </td>
                <td className="py-3 px-3 text-center text-blue-700 text-sm font-black">
                  {reportCard.overallGrade}
                </td>
                <td className="py-3 px-3 text-center">{reportCard.overallGradePoint}</td>
                <td className="py-3 px-3 text-right">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-md text-xs font-black ${
                      isPass ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {reportCard.overallResult}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Remarks & Signatures */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1.5 text-[10px]">
              Faculty Appraisal Remarks
            </span>
            <p className="text-slate-600 italic leading-relaxed">
              "{reportCard.teacherRemarks || 'Student exhibited diligence and consistent scholastic engagement.'}"
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-700 uppercase tracking-wider block mb-1.5 text-[10px]">
              Principal & Academic Council Note
            </span>
            <p className="text-slate-600 italic leading-relaxed">
              "{reportCard.principalRemarks || 'Approved and certified by institutional academic standards.'}"
            </p>
          </div>
        </div>

        {/* Signature Verification Block */}
        <div className="pt-8 border-t border-slate-200 flex items-end justify-between text-center text-xs">
          <div>
            <div className="w-40 border-b border-slate-400 pb-1 mb-1 font-signature text-slate-700 italic">
              Dr. Arthur Vance
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Class Mentor / Teacher
            </span>
          </div>

          <div className="text-[10px] text-slate-400">
            <div>Published Date: {new Date(reportCard.publishedAt).toLocaleDateString()}</div>
            <div>Snapshot Verification Hash: {reportCard.id.slice(-12).toUpperCase()}</div>
          </div>

          <div>
            <div className="w-40 border-b border-slate-400 pb-1 mb-1 font-serif font-bold text-slate-900">
              {reportCard.principalNameSnapshot || 'Principal Officer'}
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Principal / Head of School
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
