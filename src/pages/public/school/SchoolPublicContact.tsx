import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare, ExternalLink } from 'lucide-react';
import { SchoolWebsiteConfig, School } from '../../../types';
import { WebsiteCmsService } from '../../../services/websiteCmsService';
import { useToast } from '../../../contexts/ToastContext';

interface OutletContextType {
  school: School;
  config: SchoolWebsiteConfig;
}

export const SchoolPublicContact: React.FC = () => {
  const { school, config } = useOutletContext<OutletContextType>();
  const { success, error } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState<'ADMISSION' | 'GENERAL' | 'CAREER' | 'FEEDBACK'>('GENERAL');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const contact = config.contactConfig;
  const primaryStyle = { backgroundColor: config.primaryColor };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      error('Please provide your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await WebsiteCmsService.submitPublicInquiry(school.slug, {
        name,
        email,
        phone,
        subject,
        message: `Subject: ${subject || 'General Inquiry'}. Message: ${message}`,
      });

      setSubmitted(true);
      success('Your message has been received by the administration desk.');
    } catch (err: any) {
      error(err.message || 'Failed to submit message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 lg:py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100">
            <Mail className="w-3.5 h-3.5" />
            <span>Connect with Greenwood</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Contact & Campus Directory
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            We are here to assist with admissions inquiries, campus walkthroughs, transcript requests, and academic communications.
          </p>
        </div>

        {/* Contact Info Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Address */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={primaryStyle}>
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Campus Location</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {contact?.address || school.address}
              <br />
              {contact?.city || school.city}
            </p>
            <div className="pt-2">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${config.siteTitle} ${school.city}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                <span>Directions on Map</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Contact Numbers & Emails */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Telephone & Email</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Phone: {contact?.phone || school.phone}
              <br />
              Admissions: admissions@{school.slug || 'school'}.edu
              <br />
              General: {contact?.email || school.email}
            </p>
          </div>

          {/* Hours */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Visiting Hours</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {contact?.officeHours || 'Monday – Friday: 8:00 AM – 4:00 PM\nSaturday: 9:00 AM – 1:00 PM (By Appointment)\nSunday & National Holidays: Closed'}
            </p>
          </div>
        </div>

        {/* Contact Form & Department Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Department Directory */}
          <div className="lg:col-span-5 bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <h2 className="text-base font-bold text-slate-900">Department Directory</h2>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Admissions Registrar</h4>
                <p className="text-[11px] text-slate-500">For campus tours, entrance tests & enrollment inquiries</p>
                <div className="text-xs text-blue-600 font-semibold mt-1">admissions@{school.slug || 'school'}.edu</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Finance & Fee Desk</h4>
                <p className="text-[11px] text-slate-500">Tuition payments, receipts & financial assistance</p>
                <div className="text-xs text-blue-600 font-semibold mt-1">accounts@{school.slug || 'school'}.edu</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Academic Dean's Office</h4>
                <p className="text-[11px] text-slate-500">Curriculum, examination transcripts & academic records</p>
                <div className="text-xs text-blue-600 font-semibold mt-1">academics@{school.slug || 'school'}.edu</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Student Transportation & Safety</h4>
                <p className="text-[11px] text-slate-500">Bus routes, stop allocations & GPS monitoring</p>
                <div className="text-xs text-blue-600 font-semibold mt-1">transport@{school.slug || 'school'}.edu</div>
              </div>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-lg">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Send a Message</h2>
            <p className="text-xs text-slate-500 mb-6">Our administration team typically responds within 24 business hours.</p>

            {submitted ? (
              <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-emerald-950">Message Successfully Sent!</h3>
                <p className="text-xs text-emerald-800 max-w-md mx-auto">
                  Thank you for reaching out. A representative from the relevant department will follow up with you promptly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-xs font-bold shadow-xs hover:bg-emerald-100"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. john@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. +1 555 0192"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Purpose *</label>
                    <select
                      value={inquiryType}
                      onChange={(e: any) => setInquiryType(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600 bg-white"
                    >
                      <option value="GENERAL">General Information</option>
                      <option value="ADMISSION">Admission & Enrollment</option>
                      <option value="CAREER">Faculty & Staff Careers</option>
                      <option value="FEEDBACK">Feedback & Grievance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    placeholder="Brief description of your inquiry"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Please provide details about your question or request..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  style={primaryStyle}
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
