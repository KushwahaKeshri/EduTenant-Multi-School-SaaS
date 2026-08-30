import React, { useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { Sparkles, Calendar, CheckCircle2, FileText, Send, Download, HelpCircle, ArrowRight } from 'lucide-react';
import { SchoolWebsiteConfig, School } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { useToast } from '../../../contexts/ToastContext';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicAdmissions: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const { success, error } = useToast();

  const [applicantName, setApplicantName] = useState('');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [grade, setGrade] = useState('Grade 1');
  const [dob, setDob] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const admission = config.admissionConfig;
  const basePath = `/school/${school.slug}`;
  const primaryStyle = { backgroundColor: config.primaryColor };
  const primaryTextStyle = { color: config.primaryColor };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !parentName || !email || !phone) {
      error('Please fill out all required applicant and parent contact details.');
      return;
    }

    setSubmitting(true);
    try {
      await WebsiteCmsService.submitPublicInquiry(school.slug, {
        name: parentName,
        email,
        phone,
        classSeekingAdmission: grade,
        message: `Applicant: ${applicantName} (DOB: ${dob || 'N/A'}). Previous School: ${previousSchool || 'N/A'}. Notes: ${message}`,
      });

      setSubmitted(true);
      success('Application inquiry successfully transmitted to admissions office!');
    } catch (err: any) {
      error(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const journeySteps = [
    { num: '01', title: 'Submit Online Application', desc: 'Complete our registration form and upload academic records.' },
    { num: '02', title: 'Campus Tour & Assessment', desc: 'Participate in interactive classroom evaluations and family interviews.' },
    { num: '03', title: 'Admissions Decision', desc: 'Receive formal admissions notifications via confidential portal email.' },
    { num: '04', title: 'Enrollment & Welcome', desc: 'Finalize document verification, tuition schedule, and orientation.' },
  ];

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Admissions Academic Session {admission?.academicYear || '2026-2027'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Admissions & Enrollment
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Join a vibrant community of scholars, artists, and leaders. We evaluate candidates holistically based on intellectual curiosity, character, and collaborative energy.
          </p>
        </div>

        {/* 4-Step Process Bar */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Four-Step Admission Journey</h2>
            <p className="text-xs text-slate-500 mt-1">A transparent, structured evaluation path for prospective families.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {journeySteps.map((step, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 flex flex-col justify-between">
                <div>
                  <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black mb-3" style={primaryStyle}>
                    {step.num}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Criteria & Documentation Requirements Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Eligibility & Timeline */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Eligibility & Deadlines</h2>
                <p className="text-xs text-slate-500">Age criteria and priority application cycles</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {admission?.eligibility ||
                'Applicants must meet minimum age benchmarks as of June 1st of the academic entry year. For Kindergarten, children must be 4+ years of age. For Grade 1, 5+ years.'}
            </p>

            {admission?.importantDates && admission.importantDates.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Important Deadlines</h4>
                <div className="space-y-2">
                  {admission.importantDates.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-slate-900">{d.event}</span>
                      <span className="text-blue-600 font-bold">{d.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Required Documents */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Document Checklist</h2>
                <p className="text-xs text-slate-500">Required credentials for enrollment verification</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {(
                admission?.requiredDocuments || [
                  'Official Birth Certificate or Passport Copy',
                  'Previous 2 Years Official Academic Transcripts / Report Cards',
                  'Transfer Certificate (TC) countersigned by Education Authority',
                  '4 Recent Passport-sized Photographs of Candidate',
                  'Government Photo ID and Proof of Residence of Parents',
                  'Immunization and Certified Medical Fitness Record',
                ]
              ).map((doc: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <Link
                to={`${basePath}/downloads`}
                className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                <Download className="w-4 h-4" />
                <span>Download Printable Admission Packet (PDF)</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Application / Inquiry Form */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-lg">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">Online Admission Application Form</h2>
              <p className="text-xs text-slate-500">
                Complete the preliminary enrollment inquiry below. Our admissions desk will schedule your assessment and campus walkthrough.
              </p>
            </div>

            {submitted ? (
              <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-emerald-950">Application Inquiry Submitted!</h3>
                <p className="text-xs text-emerald-800 max-w-md mx-auto">
                  Thank you for applying to {config.siteTitle}. Our Admissions Registrar will contact you at {email} within 1 business day.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold shadow-xs hover:bg-emerald-100"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Applicant (Student) Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Leo Alexander"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Parent / Guardian Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Eleanor Alexander"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. eleanor@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone / Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +1 555 234 5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Grade Seeking *</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-white"
                    >
                      <option value="Kindergarten">Kindergarten / Nursery</option>
                      <option value="Grade 1">Grade 1</option>
                      <option value="Grade 2">Grade 2</option>
                      <option value="Grade 3">Grade 3</option>
                      <option value="Grade 4">Grade 4</option>
                      <option value="Grade 5">Grade 5</option>
                      <option value="Grade 6">Grade 6 (Middle School)</option>
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9 (High School)</option>
                      <option value="Grade 10">Grade 10</option>
                      <option value="Grade 11">Grade 11 (AP / Senior High)</option>
                      <option value="Grade 12">Grade 12</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Previous School Attended</label>
                    <input
                      type="text"
                      placeholder="e.g. St. Jude Academy"
                      value={previousSchool}
                      onChange={(e) => setPreviousSchool(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Specific Interests, Needs or Questions</label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about special academic interests, sports, arts, language preferences, or transport requests..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                    style={primaryStyle}
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Application...' : 'Submit Admission Application'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
