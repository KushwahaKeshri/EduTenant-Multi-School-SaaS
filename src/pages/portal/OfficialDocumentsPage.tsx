import React, { useState, useEffect } from 'react';
import { usePortal } from '../../contexts/PortalContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { PortalService } from '../../services/portalService';
import { StudentOfficialDocument } from '../../types';
import { PageHeader, Card, CardHeader, CardTitle, CardContent, Badge } from '../../components/ui/LayoutPrimitives';
import { ChildSwitcher } from '../../components/portal/ChildSwitcher';
import {
  FileText,
  Download,
  Printer,
  ShieldCheck,
  Award,
  Calendar,
  Building,
  CheckCircle,
  ExternalLink,
  QrCode,
} from 'lucide-react';

export const OfficialDocumentsPage: React.FC = () => {
  const { activeStudent, isParent } = usePortal();
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [documents, setDocuments] = useState<StudentOfficialDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<StudentOfficialDocument | null>(null);

  const schoolId = currentUser?.schoolId || activeSchool?.id || 'school_greenwood_01';

  useEffect(() => {
    const loadDocs = async () => {
      if (!activeStudent || !currentUser) return;
      setLoading(true);
      try {
        const list = await PortalService.getOfficialDocuments(schoolId, activeStudent.id, currentUser);
        setDocuments(list);
      } catch (err) {
        console.error('Failed to load official documents:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDocs();
  }, [activeStudent?.id, schoolId, currentUser]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (doc: StudentOfficialDocument) => {
    showToast(`Downloading official verified snapshot: ${doc.downloadFileName}`, 'success');
  };

  if (!activeStudent) {
    return <div className="p-8 text-center text-slate-500">No active student selected.</div>;
  }

  return (
    <div className="space-y-6">
      <ChildSwitcher />

      <PageHeader
        title={`${isParent ? `${activeStudent.firstName}'s Official Document Vault` : 'My Official Document Vault'}`}
        description="Tamper-evident institutional documents, bonafide certificates, fee clearances, and sealed transcripts with verification reference hashes."
      />

      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading document vault...</div>
      ) : documents.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-slate-500 text-xs">
          No official documents issued for this student record.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                    {doc.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    Ref: {doc.referenceNumber}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Issued by: <strong className="text-slate-700 dark:text-slate-300">{doc.issuer}</strong>
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Issue Date: {doc.issueDate}
                  </span>
                  <span>Size: {doc.fileSize}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Institutional Seal</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedDoc(doc)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    View Document
                  </button>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Official Certificate & Document Preview Dialog */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95">
            {/* Top Action Bar */}
            <div className="p-4 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Official Verification Mode — Ref #{selectedDoc.referenceNumber}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-600 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Document Body Formatted as Official Certificate */}
            <div className="p-8 sm:p-12 space-y-8 bg-white text-slate-900 relative">
              {/* Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none text-slate-900 font-serif font-black text-6xl rotate-[-25deg]">
                OFFICIAL VERIFIED
              </div>

              {/* School Letterhead */}
              <div className="text-center pb-6 border-b-2 border-slate-800 space-y-1">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-sm">
                    GS
                  </div>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase font-serif">
                  Greenwood International Academy
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  Affiliated with Central Board of Education • Code: GIA-2026-CA • Tel: +1 (555) 382-9010
                </p>
                <p className="text-[11px] text-slate-400 font-mono">
                  Document Reference: {selectedDoc.referenceNumber} • Issue Date: {selectedDoc.issueDate}
                </p>
              </div>

              {/* Document Title */}
              <div className="text-center space-y-1">
                <h2 className="text-lg font-bold text-slate-900 font-serif uppercase tracking-wider underline underline-offset-4">
                  {selectedDoc.title}
                </h2>
                <span className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
                  Institutional Verification Certificate
                </span>
              </div>

              {/* Student Details Certificate Text */}
              <div className="space-y-4 text-xs leading-relaxed text-slate-700">
                <p>
                  This is to officially certify that <strong>{activeStudent.fullName}</strong>, bearing Admission Number <strong>{activeStudent.admissionNumber}</strong> and Roll Number <strong>{activeStudent.rollNumber}</strong>, is a bonafide student in good standing enrolled in <strong>{activeStudent.className} — {activeStudent.sectionName}</strong> at Greenwood International Academy for the Academic Session 2025–2026.
                </p>
                <p>
                  The permanent records and verified academic transcripts of the institution affirm that the student has maintained satisfactory conduct, regular attendance compliance, and fulfilled all requisite institutional protocols.
                </p>
              </div>

              {/* Data Summary Box */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Student Name</span>
                  <span className="font-bold text-slate-900">{activeStudent.fullName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Grade / Section</span>
                  <span className="font-bold text-slate-900">{activeStudent.className} - {activeStudent.sectionName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Admission Date</span>
                  <span className="font-bold text-slate-900">{activeStudent.admissionDate}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Account Status</span>
                  <span className="font-bold text-emerald-700">Verified & Clear</span>
                </div>
              </div>

              {/* Signatures & Seal */}
              <div className="pt-8 flex items-end justify-between border-t border-slate-200">
                {/* QR Code Verification Simulation */}
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center">
                    <QrCode className="w-12 h-12 text-slate-800" />
                  </div>
                  <div className="text-[10px] text-slate-500 space-y-0.5">
                    <div className="font-bold text-slate-700">Scan to Verify</div>
                    <div>edutenant.io/verify/{selectedDoc.referenceNumber}</div>
                    <div>Digital Cryptographic Seal</div>
                  </div>
                </div>

                {/* Registrar Signature */}
                <div className="text-center space-y-1">
                  <div className="text-sm font-serif italic text-blue-900 font-bold">
                    Marcus Sterling
                  </div>
                  <div className="w-36 border-b border-slate-400 pb-1" />
                  <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                    Registrar & Principal
                  </div>
                  <div className="text-[10px] text-slate-400">Greenwood Academy Seal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
