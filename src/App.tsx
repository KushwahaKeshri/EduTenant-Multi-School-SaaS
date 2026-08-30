import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SchoolProvider } from './contexts/SchoolContext';
import { ToastProvider } from './contexts/ToastContext';
import { DashboardLayout } from './layouts/DashboardLayout';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';

// Super Admin Pages
import { SuperAdminDashboard } from './pages/super-admin/SuperAdminDashboard';
import { TenantManagementPage } from './pages/super-admin/TenantManagementPage';
import { GlobalAuditPage } from './pages/super-admin/GlobalAuditPage';

// Multi-Tenant Public School Website Pages (Module 9)
import { SchoolWebsiteLayout } from './pages/public/school/SchoolWebsiteLayout';
import { SchoolPublicHome } from './pages/public/school/SchoolPublicHome';
import { SchoolPublicAbout } from './pages/public/school/SchoolPublicAbout';
import { SchoolPublicAcademics } from './pages/public/school/SchoolPublicAcademics';
import { SchoolPublicFaculty } from './pages/public/school/SchoolPublicFaculty';
import { SchoolPublicFacilities } from './pages/public/school/SchoolPublicFacilities';
import { SchoolPublicGallery } from './pages/public/school/SchoolPublicGallery';
import { SchoolPublicEvents } from './pages/public/school/SchoolPublicEvents';
import { SchoolPublicNews } from './pages/public/school/SchoolPublicNews';
import { SchoolPublicAchievements } from './pages/public/school/SchoolPublicAchievements';
import { SchoolPublicStudentLife } from './pages/public/school/SchoolPublicStudentLife';
import { SchoolPublicAdmissions } from './pages/public/school/SchoolPublicAdmissions';
import { SchoolPublicDownloads } from './pages/public/school/SchoolPublicDownloads';
import { SchoolPublicContact } from './pages/public/school/SchoolPublicContact';

// School Admin CMS Studio Pages (Module 9)
import { SchoolCmsDashboard } from './pages/school-admin/website/SchoolCmsDashboard';
import { CmsFacilitiesManager } from './pages/school-admin/website/CmsFacilitiesManager';
import { CmsNewsManager } from './pages/school-admin/website/CmsNewsManager';
import { CmsInquiriesManager } from './pages/school-admin/website/CmsInquiriesManager';

// School Admin Pages
import { SchoolAdminDashboard } from './pages/school-admin/SchoolAdminDashboard';
import { StudentAdmissionsPage } from './pages/students/StudentAdmissionsPage';
import { AcademicStructurePage } from './pages/academics/AcademicStructurePage';
import { TeacherWorkloadPage } from './pages/teachers/TeacherWorkloadPage';
import { AttendanceManagementPage } from './pages/attendance/AttendanceManagementPage';
import { ExamManagementPage } from './pages/exams/ExamManagementPage';
import { SchoolSettingsPage } from './pages/school-admin/SchoolSettingsPage';
import { FeeManagementPage } from './pages/fees/FeeManagementPage';
import { AdminTimetablePage } from './pages/timetable/AdminTimetablePage';
import { AdminRoomsPage } from './pages/timetable/AdminRoomsPage';

// Teacher Pages
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherAttendancePage } from './pages/teacher/TeacherAttendancePage';
import { TeacherMarksEntryPage } from './pages/teacher/TeacherMarksEntryPage';
import { TeacherTimetablePage } from './pages/teacher/TeacherTimetablePage';
import { TeacherAssignmentsPage } from './pages/teacher/TeacherAssignmentsPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentReportCardsPage } from './pages/student/StudentReportCardsPage';
import { StudentFeesPage } from './pages/student/StudentFeesPage';

// Parent Pages
import { ParentDashboard } from './pages/parent/ParentDashboard';
import { ParentAttendancePage } from './pages/parent/ParentAttendancePage';

// Unified Portal Pages (Module 7)
import { PortalProvider } from './contexts/PortalContext';
import { StudentProfilePage } from './pages/portal/StudentProfilePage';
import { TimetablePage } from './pages/portal/TimetablePage';
import { AssignmentsPage } from './pages/portal/AssignmentsPage';
import { NoticesPage } from './pages/portal/NoticesPage';
import { OfficialDocumentsPage } from './pages/portal/OfficialDocumentsPage';
import { NotificationsPage } from './pages/portal/NotificationsPage';

const AppRoutes: React.FC = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-4" />
        <span className="text-xs font-semibold text-slate-400">Bootstrapping EduTenant SaaS Partition...</span>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Landing & Persona Switcher */}
      <Route path="/" element={<LandingPage />} />

      {/* Super Admin Platform */}
      <Route
        path="/super-admin/dashboard"
        element={
          <DashboardLayout>
            <SuperAdminDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/super-admin/tenants"
        element={
          <DashboardLayout>
            <TenantManagementPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/super-admin/audit"
        element={
          <DashboardLayout>
            <GlobalAuditPage />
          </DashboardLayout>
        }
      />

      {/* School Admin Portal */}
      <Route
        path="/admin/dashboard"
        element={
          <DashboardLayout>
            <SchoolAdminDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/students"
        element={
          <DashboardLayout>
            <StudentAdmissionsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/academics"
        element={
          <DashboardLayout>
            <AcademicStructurePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/teachers"
        element={
          <DashboardLayout>
            <TeacherWorkloadPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/attendance"
        element={
          <DashboardLayout>
            <AttendanceManagementPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/exams"
        element={
          <DashboardLayout>
            <ExamManagementPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/timetable"
        element={
          <DashboardLayout>
            <AdminTimetablePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/rooms"
        element={
          <DashboardLayout>
            <AdminRoomsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/fees"
        element={
          <DashboardLayout>
            <FeeManagementPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/fees"
        element={
          <DashboardLayout>
            <FeeManagementPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <DashboardLayout>
            <SchoolSettingsPage />
          </DashboardLayout>
        }
      />

      {/* School Admin CMS Studio (Module 9) */}
      <Route
        path="/admin/cms"
        element={
          <DashboardLayout>
            <SchoolCmsDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/cms/facilities"
        element={
          <DashboardLayout>
            <CmsFacilitiesManager />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/cms/news"
        element={
          <DashboardLayout>
            <CmsNewsManager />
          </DashboardLayout>
        }
      />
      <Route
        path="/admin/cms/inquiries"
        element={
          <DashboardLayout>
            <CmsInquiriesManager />
          </DashboardLayout>
        }
      />

      {/* Faculty / Teacher Portal */}
      <Route
        path="/teacher/dashboard"
        element={
          <DashboardLayout>
            <TeacherDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/teacher/timetable"
        element={
          <DashboardLayout>
            <TeacherTimetablePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/teacher/assignments"
        element={
          <DashboardLayout>
            <TeacherAssignmentsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/teacher/attendance"
        element={
          <DashboardLayout>
            <TeacherAttendancePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/teacher/exams"
        element={
          <DashboardLayout>
            <TeacherMarksEntryPage />
          </DashboardLayout>
        }
      />

      {/* Student Portal */}
      <Route
        path="/student/dashboard"
        element={
          <DashboardLayout>
            <StudentDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/timetable"
        element={
          <DashboardLayout>
            <TimetablePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/assignments"
        element={
          <DashboardLayout>
            <AssignmentsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/attendance"
        element={
          <DashboardLayout>
            <StudentAttendancePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/exams"
        element={
          <DashboardLayout>
            <StudentReportCardsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/fees"
        element={
          <DashboardLayout>
            <StudentFeesPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/documents"
        element={
          <DashboardLayout>
            <OfficialDocumentsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/notices"
        element={
          <DashboardLayout>
            <NoticesPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/profile"
        element={
          <DashboardLayout>
            <StudentProfilePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/student/notifications"
        element={
          <DashboardLayout>
            <NotificationsPage />
          </DashboardLayout>
        }
      />

      {/* Parent Portal */}
      <Route
        path="/parent/dashboard"
        element={
          <DashboardLayout>
            <ParentDashboard />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/timetable"
        element={
          <DashboardLayout>
            <TimetablePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/assignments"
        element={
          <DashboardLayout>
            <AssignmentsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/attendance"
        element={
          <DashboardLayout>
            <ParentAttendancePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/exams"
        element={
          <DashboardLayout>
            <StudentReportCardsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/fees"
        element={
          <DashboardLayout>
            <StudentFeesPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/documents"
        element={
          <DashboardLayout>
            <OfficialDocumentsPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/notices"
        element={
          <DashboardLayout>
            <NoticesPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/profile"
        element={
          <DashboardLayout>
            <StudentProfilePage />
          </DashboardLayout>
        }
      />
      <Route
        path="/parent/notifications"
        element={
          <DashboardLayout>
            <NotificationsPage />
          </DashboardLayout>
        }
      />

      {/* Multi-Tenant Public School Websites (Module 9) */}
      <Route path="/school/:slug" element={<SchoolWebsiteLayout />}>
        <Route index element={<SchoolPublicHome />} />
        <Route path="about" element={<SchoolPublicAbout />} />
        <Route path="academics" element={<SchoolPublicAcademics />} />
        <Route path="faculty" element={<SchoolPublicFaculty />} />
        <Route path="facilities" element={<SchoolPublicFacilities />} />
        <Route path="gallery" element={<SchoolPublicGallery />} />
        <Route path="events" element={<SchoolPublicEvents />} />
        <Route path="news" element={<SchoolPublicNews />} />
        <Route path="news/:newsSlug" element={<SchoolPublicNews />} />
        <Route path="achievements" element={<SchoolPublicAchievements />} />
        <Route path="student-life" element={<SchoolPublicStudentLife />} />
        <Route path="admissions" element={<SchoolPublicAdmissions />} />
        <Route path="downloads" element={<SchoolPublicDownloads />} />
        <Route path="contact" element={<SchoolPublicContact />} />
        <Route path="faq" element={<SchoolPublicHome />} />
      </Route>

      {/* Catch-all redirect to Landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <SchoolProvider>
          <PortalProvider>
            <Router>
              <AppRoutes />
            </Router>
          </PortalProvider>
        </SchoolProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
