import {
  School,
  AppUser,
  Subscription,
  AuditLog,
  Student,
  StudentEnrollment,
  ParentInfo,
  StudentParentRelation,
  AcademicYear,
  SchoolClass,
  SchoolSection,
  Subject,
  ClassSubject,
  Teacher,
  TeacherAssignment,
  StudentAttendance,
  TeacherAttendance,
  AttendanceSettings,
  CalendarEvent,
  AttendanceCorrectionRequest,
  Exam,
  ExamSchedule,
  ExamMark,
  GradingScheme,
  MarkCorrectionRequest,
  ReportCardSnapshot,
  FeeCategory,
  FeeStructure,
  FeeComponent,
  StudentFeeAccount,
  Invoice,
  InvoiceLineItem,
  Discount,
  Scholarship,
  Installment,
  PaymentTransaction,
  FeeLedgerEntry,
  Receipt,
  RefundRecord,
  LateFeePolicy,
  FinancialAdjustment,
  ParentStudentLink,
  ProfileCorrectionRequest,
  SchoolNotice,
  PortalNotification,
  TimetableSlot,
  StudentAssignment,
  StudentOfficialDocument,
  Period,
  Room,
  TimetableEntry,
  SubstituteAssignment,
  Assignment,
  StudentAssignmentSubmission,
  AppNotification,
  NotificationPreference,
  SchoolWebsiteConfig,
  Facility,
  GalleryAlbum,
  GalleryMedia,
  SchoolEvent,
  SchoolNews,
  SchoolAchievement,
  SchoolVlog,
  SchoolFaq,
  SchoolDownload,
  SchoolDomain,
  PublicInquiry,
  TeacherPublicProfile,
  ContentVersion,
} from '../types';
import {
  thirdSchoolSeed,
  initialWebsiteConfigs,
  initialFacilities,
  initialGalleryAlbums,
  initialGalleryMedia,
  initialSchoolEvents,
  initialSchoolNews,
  initialSchoolAchievements,
  initialSchoolVlogs,
  initialSchoolFaqs,
  initialSchoolDownloads,
  initialSchoolDomains,
  initialPublicInquiries,
  initialTeacherPublicProfiles,
  initialContentVersions,
} from './websiteMockData';

export class MockDataStore {
  // 1. Schools
  private static schools: School[] = [
    {
      id: 'school_greenwood_01',
      name: 'Greenwood International Academy',
      slug: 'greenwood-academy',
      code: 'GIA-2026',
      logoUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      address: '742 Evergreen Terrace, Springfield',
      city: 'Springfield',
      state: 'Oregon',
      country: 'USA',
      postalCode: '97477',
      phone: '+1 (555) 382-9011',
      email: 'admin@greenwood.edu',
      website: 'https://greenwood.edu',
      currency: 'USD',
      currencySymbol: '$',
      decimalPlaces: 2,
      timezone: 'America/Los_Angeles',
      subscriptionPlan: 'ENTERPRISE',
      subscriptionStatus: 'ACTIVE',
      studentCapacity: 2500,
      currentStudentCount: 840,
      status: 'ACTIVE',
      createdAt: '2025-01-10T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'school_oakridge_02',
      name: 'Oakridge STEM High School',
      slug: 'oakridge-stem',
      code: 'OSH-2026',
      logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=128&auto=format&fit=crop&q=60',
      address: '104 Silicon Parkway',
      city: 'Austin',
      state: 'Texas',
      country: 'USA',
      postalCode: '78701',
      phone: '+1 (512) 555-0199',
      email: 'contact@oakridge.edu',
      website: 'https://oakridge.edu',
      currency: 'INR',
      currencySymbol: '₹',
      decimalPlaces: 2,
      timezone: 'America/Chicago',
      subscriptionPlan: 'PROFESSIONAL',
      subscriptionStatus: 'ACTIVE',
      studentCapacity: 1200,
      currentStudentCount: 450,
      status: 'ACTIVE',
      createdAt: '2025-03-15T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
    thirdSchoolSeed,
  ];

  // 2. Users
  private static users: AppUser[] = [
    {
      uid: 'user_super_admin',
      email: 'superadmin@edutenant.io',
      displayName: 'Alexandra Hayes (Global SaaS Admin)',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      createdAt: '2025-01-01T00:00:00Z',
    },
    {
      uid: 'user_greenwood_admin',
      email: 'admin@greenwood.edu',
      displayName: 'Principal Marcus Sterling',
      role: 'SCHOOL_ADMIN',
      schoolId: 'school_greenwood_01',
      phoneNumber: '+1 (555) 382-9012',
      status: 'ACTIVE',
      createdAt: '2025-01-10T08:00:00Z',
    },
    {
      uid: 'user_teacher_vance',
      email: 'arthur.vance@greenwood.edu',
      displayName: 'Dr. Arthur Vance',
      role: 'TEACHER',
      schoolId: 'school_greenwood_01',
      phoneNumber: '+1 (555) 382-9015',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
    },
    {
      uid: 'user_teacher_eleanor',
      email: 'eleanor.vance@greenwood.edu',
      displayName: 'Eleanor Vance',
      role: 'TEACHER',
      schoolId: 'school_greenwood_01',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
    },
    {
      uid: 'user_teacher_cooper',
      email: 'samuel.cooper@greenwood.edu',
      displayName: 'Samuel Cooper',
      role: 'TEACHER',
      schoolId: 'school_greenwood_01',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
    },
    {
      uid: 'user_student_lucas',
      email: 'lucas.vance@student.greenwood.edu',
      displayName: 'Lucas Vance',
      role: 'STUDENT',
      schoolId: 'school_greenwood_01',
      status: 'ACTIVE',
      createdAt: '2025-08-20T08:00:00Z',
    },
    {
      uid: 'user_parent_vance',
      email: 'parent.vance@gmail.com',
      displayName: 'Jonathan Vance (Guardian)',
      role: 'PARENT',
      schoolId: 'school_greenwood_01',
      status: 'ACTIVE',
      createdAt: '2025-08-20T08:00:00Z',
    },
    {
      uid: 'user_accountant_greenwood',
      email: 'accountant@greenwood.edu',
      displayName: 'Claire Higgins (Bursar & Accountant)',
      role: 'ACCOUNTANT',
      schoolId: 'school_greenwood_01',
      phoneNumber: '+1 (555) 382-9018',
      status: 'ACTIVE',
      createdAt: '2025-01-20T08:00:00Z',
    },
  ];

  // 3. Subscriptions
  private static subscriptions: Subscription[] = [
    {
      id: 'sub_greenwood_01',
      schoolId: 'school_greenwood_01',
      plan: 'ENTERPRISE',
      status: 'ACTIVE',
      maxStudents: 2500,
      billingCycle: 'ANNUAL',
      startDate: '2025-01-10T00:00:00Z',
      renewalDate: '2027-01-10T00:00:00Z',
      amount: 4999,
    },
    {
      id: 'sub_oakridge_02',
      schoolId: 'school_oakridge_02',
      plan: 'PROFESSIONAL',
      status: 'ACTIVE',
      maxStudents: 1200,
      billingCycle: 'MONTHLY',
      startDate: '2025-03-15T00:00:00Z',
      renewalDate: '2026-09-15T00:00:00Z',
      amount: 349,
    },
  ];

  // 4. Audit Logs
  private static auditLogs: AuditLog[] = [
    {
      id: 'log_001',
      schoolId: 'school_greenwood_01',
      userId: 'user_greenwood_admin',
      userEmail: 'admin@greenwood.edu',
      userRole: 'SCHOOL_ADMIN',
      action: 'ATTENDANCE_INITIALIZED',
      entityType: 'ATTENDANCE_SETTINGS',
      entityId: 'att_sett_greenwood',
      details: { policy: 'HOMEROOM_AND_PERIOD', warningThreshold: 85 },
      timestamp: '2026-08-26T10:00:00Z',
    },
  ];

  // 5. Academic Years
  private static academicYears: AcademicYear[] = [
    {
      id: 'ay_greenwood_2026',
      schoolId: 'school_greenwood_01',
      name: '2026-2027',
      startDate: '2026-08-01',
      endDate: '2027-06-30',
      status: 'ACTIVE',
      isCurrent: true,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'ay_greenwood_2025',
      schoolId: 'school_greenwood_01',
      name: '2025-2026',
      startDate: '2025-08-01',
      endDate: '2026-06-30',
      status: 'COMPLETED',
      isCurrent: false,
      createdAt: '2025-06-01T08:00:00Z',
      updatedAt: '2026-06-30T08:00:00Z',
    },
  ];

  // 6. Classes
  private static classes: SchoolClass[] = [
    {
      id: 'class_greenwood_g10',
      schoolId: 'school_greenwood_01',
      name: 'Grade 10',
      code: 'G10',
      displayOrder: 10,
      description: 'Sophomore High School Cohort',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'class_greenwood_g9',
      schoolId: 'school_greenwood_01',
      name: 'Grade 9',
      code: 'G9',
      displayOrder: 9,
      description: 'Freshman High School Cohort',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'class_greenwood_g11',
      schoolId: 'school_greenwood_01',
      name: 'Grade 11',
      code: 'G11',
      displayOrder: 11,
      description: 'Junior High School Cohort',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'class_greenwood_g12',
      schoolId: 'school_greenwood_01',
      name: 'Grade 12',
      code: 'G12',
      displayOrder: 12,
      description: 'Senior High School Cohort',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 7. Sections
  private static sections: SchoolSection[] = [
    {
      id: 'sec_greenwood_10a',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      name: 'Section A',
      capacity: 35,
      classTeacherId: 'user_teacher_vance',
      classTeacherName: 'Dr. Arthur Vance',
      roomNumber: 'Room 304',
      displayOrder: 1,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'sec_greenwood_10b',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      name: 'Section B',
      capacity: 35,
      classTeacherId: 'user_teacher_eleanor',
      classTeacherName: 'Eleanor Vance',
      roomNumber: 'Room 305',
      displayOrder: 2,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'sec_greenwood_9a',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g9',
      className: 'Grade 9',
      name: 'Section A',
      capacity: 35,
      classTeacherId: 'user_teacher_cooper',
      classTeacherName: 'Samuel Cooper',
      roomNumber: 'Room 201',
      displayOrder: 1,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 8. Subjects
  private static subjects: Subject[] = [
    {
      id: 'sub_greenwood_math10',
      schoolId: 'school_greenwood_01',
      name: 'Advanced Mathematics',
      code: 'MATH-10',
      type: 'THEORY',
      department: 'Mathematics',
      isElective: false,
      creditHours: 4,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'sub_greenwood_phys10',
      schoolId: 'school_greenwood_01',
      name: 'Physics & Chemistry Lab',
      code: 'SCI-10',
      type: 'BOTH',
      department: 'Science',
      isElective: false,
      creditHours: 4,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'sub_greenwood_eng10',
      schoolId: 'school_greenwood_01',
      name: 'Literature & Composition',
      code: 'ENG-10',
      type: 'THEORY',
      department: 'Humanities',
      isElective: false,
      creditHours: 3,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'sub_greenwood_hist10',
      schoolId: 'school_greenwood_01',
      name: 'World History & Civics',
      code: 'HIST-10',
      type: 'THEORY',
      department: 'Social Studies',
      isElective: false,
      creditHours: 3,
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 9. Class Subjects
  private static classSubjects: ClassSubject[] = [
    {
      id: 'cs_01',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      isCompulsory: true,
      weeklyPeriods: 5,
      createdAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'cs_02',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      isCompulsory: true,
      weeklyPeriods: 5,
      createdAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 10. Teachers
  private static teachers: Teacher[] = [
    {
      id: 'user_teacher_vance',
      schoolId: 'school_greenwood_01',
      userId: 'user_teacher_vance',
      employeeId: 'EMP-MATH-01',
      firstName: 'Arthur',
      lastName: 'Vance',
      fullName: 'Dr. Arthur Vance',
      email: 'arthur.vance@greenwood.edu',
      phone: '+1 (555) 382-9015',
      designation: 'Department Head & Senior Faculty',
      department: 'Mathematics',
      qualification: 'Ph.D. in Pure Mathematics (Stanford)',
      specialization: 'Calculus, Discrete Mathematics',
      joiningDate: '2020-08-15',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'user_teacher_eleanor',
      schoolId: 'school_greenwood_01',
      userId: 'user_teacher_eleanor',
      employeeId: 'EMP-ENG-02',
      firstName: 'Eleanor',
      lastName: 'Vance',
      fullName: 'Eleanor Vance',
      email: 'eleanor.vance@greenwood.edu',
      phone: '+1 (555) 382-9016',
      designation: 'Senior Faculty',
      department: 'Humanities',
      qualification: 'M.A. in English Literature (Columbia)',
      specialization: 'World Literature, Creative Writing',
      joiningDate: '2021-08-15',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'user_teacher_cooper',
      schoolId: 'school_greenwood_01',
      userId: 'user_teacher_cooper',
      employeeId: 'EMP-SCI-03',
      firstName: 'Samuel',
      lastName: 'Cooper',
      fullName: 'Samuel Cooper',
      email: 'samuel.cooper@greenwood.edu',
      phone: '+1 (555) 382-9017',
      designation: 'Faculty Instructor',
      department: 'Science',
      qualification: 'M.Sc. in Applied Physics (MIT)',
      specialization: 'Mechanics, Quantum Physics',
      joiningDate: '2022-08-15',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 11. Teacher Assignments
  private static teacherAssignments: TeacherAssignment[] = [
    {
      id: 'asgn_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      teacherEmail: 'arthur.vance@greenwood.edu',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      isPrimaryTeacher: true,
      hoursPerWeek: 5,
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'asgn_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      teacherEmail: 'eleanor.vance@greenwood.edu',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_eng10',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      isPrimaryTeacher: true,
      hoursPerWeek: 4,
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'asgn_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      teacherEmail: 'samuel.cooper@greenwood.edu',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      isPrimaryTeacher: true,
      hoursPerWeek: 5,
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
  ];

  // 12. Students
  private static students: Student[] = [
    {
      id: 'stu_greenwood_001',
      schoolId: 'school_greenwood_01',
      userId: 'user_student_lucas',
      admissionNumber: 'ADM-2026-0042',
      rollNumber: '10A-01',
      firstName: 'Lucas',
      lastName: 'Vance',
      fullName: 'Lucas Vance',
      dateOfBirth: '2010-04-12',
      gender: 'MALE',
      bloodGroup: 'O+',
      email: 'lucas.vance@student.greenwood.edu',
      phone: '+1 (555) 382-9099',
      address: '742 Evergreen Terrace',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'Jonathan Vance',
      emergencyContactPhone: '+1 (555) 382-9011',
      emergencyContactRelationship: 'Father',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'stu_greenwood_002',
      schoolId: 'school_greenwood_01',
      admissionNumber: 'ADM-2026-0043',
      rollNumber: '10A-02',
      firstName: 'Sophia',
      lastName: 'Martinez',
      fullName: 'Sophia Martinez',
      dateOfBirth: '2010-07-21',
      gender: 'FEMALE',
      bloodGroup: 'A+',
      email: 'sophia.martinez@student.greenwood.edu',
      phone: '+1 (555) 382-9101',
      address: '124 Elm Court',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'Elena Martinez',
      emergencyContactPhone: '+1 (555) 382-9100',
      emergencyContactRelationship: 'Mother',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'stu_greenwood_003',
      schoolId: 'school_greenwood_01',
      admissionNumber: 'ADM-2026-0044',
      rollNumber: '10A-03',
      firstName: 'Liam',
      lastName: 'Johnson',
      fullName: 'Liam Johnson',
      dateOfBirth: '2010-09-03',
      gender: 'MALE',
      bloodGroup: 'B+',
      email: 'liam.johnson@student.greenwood.edu',
      phone: '+1 (555) 382-9102',
      address: '88 Oak Ridge Way',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'Robert Johnson',
      emergencyContactPhone: '+1 (555) 382-9103',
      emergencyContactRelationship: 'Father',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'stu_greenwood_004',
      schoolId: 'school_greenwood_01',
      admissionNumber: 'ADM-2026-0045',
      rollNumber: '10A-04',
      firstName: 'Emma',
      lastName: 'Davis',
      fullName: 'Emma Davis',
      dateOfBirth: '2010-01-19',
      gender: 'FEMALE',
      bloodGroup: 'AB+',
      email: 'emma.davis@student.greenwood.edu',
      phone: '+1 (555) 382-9104',
      address: '344 Maple Avenue',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'Claire Davis',
      emergencyContactPhone: '+1 (555) 382-9105',
      emergencyContactRelationship: 'Mother',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'stu_greenwood_005',
      schoolId: 'school_greenwood_01',
      admissionNumber: 'ADM-2026-0046',
      rollNumber: '10A-05',
      firstName: 'Oliver',
      lastName: 'Brown',
      fullName: 'Oliver Brown',
      dateOfBirth: '2010-11-30',
      gender: 'MALE',
      bloodGroup: 'O-',
      email: 'oliver.brown@student.greenwood.edu',
      phone: '+1 (555) 382-9106',
      address: '512 Pinecrest Blvd',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'David Brown',
      emergencyContactPhone: '+1 (555) 382-9107',
      emergencyContactRelationship: 'Father',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'stu_greenwood_006',
      schoolId: 'school_greenwood_01',
      userId: 'user_student_maya',
      admissionNumber: 'ADM-2026-0048',
      rollNumber: '09A-08',
      firstName: 'Maya',
      lastName: 'Vance',
      fullName: 'Maya Vance',
      dateOfBirth: '2011-04-14',
      gender: 'FEMALE',
      bloodGroup: 'A+',
      email: 'maya.vance@student.greenwood.edu',
      phone: '+1 (555) 382-9118',
      address: '742 Evergreen Terrace',
      city: 'Springfield',
      state: 'Oregon',
      postalCode: '97477',
      admissionDate: '2026-08-15',
      studentStatus: 'ACTIVE',
      classId: 'class_greenwood_g9',
      className: 'Grade 9',
      sectionId: 'sec_greenwood_9a',
      sectionName: 'Section A',
      academicYearId: 'ay_greenwood_2026',
      emergencyContactName: 'Jonathan Vance',
      emergencyContactPhone: '+1 (555) 382-9011',
      emergencyContactRelationship: 'Father',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
  ];

  // 13. Student Enrollments
  private static studentEnrollments: StudentEnrollment[] = [
    {
      id: 'enr_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      rollNumber: '10A-01',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'enr_001_hist_2025',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2025',
      classId: 'class_greenwood_g9',
      sectionId: 'sec_greenwood_9a',
      rollNumber: '09A-04',
      enrollmentDate: '2025-08-15',
      status: 'COMPLETED',
      createdAt: '2025-08-15T08:00:00Z',
      updatedAt: '2026-06-15T08:00:00Z',
    },
    {
      id: 'enr_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_002',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      rollNumber: '10A-02',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'enr_003',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_003',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      rollNumber: '10A-03',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'enr_004',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_004',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      rollNumber: '10A-04',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'enr_005',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_005',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      rollNumber: '10A-05',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'enr_006',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_006',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g9',
      sectionId: 'sec_greenwood_9a',
      rollNumber: '09A-08',
      enrollmentDate: '2026-08-15',
      status: 'ACTIVE',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
  ];

  // 13b. Parents & Relationships
  private static parents: ParentInfo[] = [
    {
      id: 'par_001',
      schoolId: 'school_greenwood_01',
      userId: 'user_parent_vance',
      firstName: 'Jonathan',
      lastName: 'Vance',
      relationship: 'FATHER',
      email: 'parent.vance@gmail.com',
      phone: '+1 (555) 382-9011',
      isPrimaryContact: true,
      createdAt: '2026-08-15T08:00:00Z',
    },
  ];

  private static studentParentRelations: StudentParentRelation[] = [
    {
      id: 'spr_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      parentId: 'par_001',
      relationship: 'FATHER',
      isEmergencyContact: true,
    },
    {
      id: 'spr_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_006',
      parentId: 'par_001',
      relationship: 'FATHER',
      isEmergencyContact: true,
    },
  ];

  // 13c. Parent Student Links (Module 7 Unified Portal Verification)
  private static parentStudentLinks: ParentStudentLink[] = [
    {
      id: 'psl_gw_vance_lucas',
      schoolId: 'school_greenwood_01',
      parentId: 'par_001',
      parentUserId: 'user_parent_vance',
      studentId: 'stu_greenwood_001',
      relationship: 'FATHER',
      isPrimary: true,
      status: 'VERIFIED',
      verifiedAt: '2026-08-15T09:00:00Z',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T09:00:00Z',
    },
    {
      id: 'psl_gw_vance_maya',
      schoolId: 'school_greenwood_01',
      parentId: 'par_001',
      parentUserId: 'user_parent_vance',
      studentId: 'stu_greenwood_006',
      relationship: 'FATHER',
      isPrimary: true,
      status: 'VERIFIED',
      verifiedAt: '2026-08-15T09:00:00Z',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T09:00:00Z',
    },
    {
      id: 'psl_gw_vance_emma_pending',
      schoolId: 'school_greenwood_01',
      parentId: 'par_001',
      parentUserId: 'user_parent_vance',
      studentId: 'stu_greenwood_004',
      relationship: 'GUARDIAN',
      isPrimary: false,
      status: 'PENDING',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
    },
  ];

  // 14. Attendance Settings
  private static attendanceSettings: AttendanceSettings[] = [
    {
      id: 'att_sett_greenwood',
      schoolId: 'school_greenwood_01',
      attendanceType: 'BOTH',
      warningThreshold: 85,
      criticalThreshold: 75,
      allowTeacherEditWithinHours: 24,
      requireAdminApprovalForCorrection: true,
      defaultAttendanceStatus: 'PRESENT',
      autoAlertParentsOnAbsence: true,
      enableBiometricSync: false,
      updatedAt: '2026-08-20T08:00:00Z',
      updatedBy: 'Principal Marcus Sterling',
    },
    {
      id: 'att_sett_oakridge',
      schoolId: 'school_oakridge_02',
      attendanceType: 'DAILY_HOMEROOM',
      warningThreshold: 80,
      criticalThreshold: 70,
      allowTeacherEditWithinHours: 12,
      requireAdminApprovalForCorrection: false,
      defaultAttendanceStatus: 'PRESENT',
      autoAlertParentsOnAbsence: true,
      enableBiometricSync: true,
      updatedAt: '2026-08-20T08:00:00Z',
      updatedBy: 'Admin',
    },
  ];

  // 15. Student Attendance Records (Sample past and today dates)
  private static todayDateStr = new Date().toISOString().slice(0, 10);
  private static yesterdayDateStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  private static studentAttendance: StudentAttendance[] = [
    // Yesterday records
    {
      id: 'att_rec_yest_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_001',
      studentName: 'Lucas Vance',
      rollNumber: '10A-01',
      admissionNumber: 'ADM-2026-0042',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Dr. Arthur Vance',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'att_rec_maya_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_006',
      studentName: 'Maya Vance',
      rollNumber: '09A-08',
      admissionNumber: 'ADM-2026-0048',
      classId: 'class_greenwood_g9',
      className: 'Grade 9',
      sectionId: 'sec_greenwood_9a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Samuel Cooper',
      markedByUserId: 'user_teacher_cooper',
      markedByName: 'Samuel Cooper',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'att_rec_yest_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_002',
      studentName: 'Sophia Martinez',
      rollNumber: '10A-02',
      admissionNumber: 'ADM-2026-0043',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Dr. Arthur Vance',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'att_rec_yest_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_003',
      studentName: 'Liam Johnson',
      rollNumber: '10A-03',
      admissionNumber: 'ADM-2026-0044',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'ABSENT',
      remarks: 'Sick leave reported by parent',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Dr. Arthur Vance',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'att_rec_yest_04',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_004',
      studentName: 'Emma Davis',
      rollNumber: '10A-04',
      admissionNumber: 'ADM-2026-0045',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Dr. Arthur Vance',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'att_rec_yest_05',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_005',
      studentName: 'Oliver Brown',
      rollNumber: '10A-05',
      admissionNumber: 'ADM-2026-0046',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      status: 'LATE',
      remarks: 'Arrived 15 minutes late due to transit delay',
      isFinalized: true,
      finalizedAt: new Date(Date.now() - 86400000).toISOString(),
      finalizedBy: 'Dr. Arthur Vance',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    // Today's records
    {
      id: 'att_rec_today_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_001',
      studentName: 'Lucas Vance',
      rollNumber: '10A-01',
      admissionNumber: 'ADM-2026-0042',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date().toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: false,
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'att_rec_today_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_002',
      studentName: 'Sophia Martinez',
      rollNumber: '10A-02',
      admissionNumber: 'ADM-2026-0043',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date().toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: false,
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'att_rec_today_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_003',
      studentName: 'Liam Johnson',
      rollNumber: '10A-03',
      admissionNumber: 'ADM-2026-0044',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date().toISOString().slice(0, 10),
      status: 'ABSENT',
      remarks: 'Unexcused morning absence',
      isFinalized: false,
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'att_rec_today_04',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_004',
      studentName: 'Emma Davis',
      rollNumber: '10A-04',
      admissionNumber: 'ADM-2026-0045',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date().toISOString().slice(0, 10),
      status: 'PRESENT',
      isFinalized: false,
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'att_rec_today_05',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      studentId: 'stu_greenwood_005',
      studentName: 'Oliver Brown',
      rollNumber: '10A-05',
      admissionNumber: 'ADM-2026-0046',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      date: new Date().toISOString().slice(0, 10),
      status: 'LATE',
      remarks: 'Arrived at 08:25 AM',
      isFinalized: false,
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      markedByRole: 'TEACHER',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  // 16. Teacher Attendance
  private static teacherAttendance: TeacherAttendance[] = [
    {
      id: 't_att_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      employeeId: 'EMP-MATH-01',
      department: 'Mathematics',
      date: new Date().toISOString().slice(0, 10),
      status: 'PRESENT',
      checkInTime: '07:45:12',
      markedByUserId: 'user_teacher_vance',
      markedByName: 'Dr. Arthur Vance',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 't_att_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      employeeId: 'EMP-ENG-02',
      department: 'Humanities',
      date: new Date().toISOString().slice(0, 10),
      status: 'PRESENT',
      checkInTime: '07:50:00',
      markedByUserId: 'user_teacher_eleanor',
      markedByName: 'Eleanor Vance',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 't_att_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      employeeId: 'EMP-SCI-03',
      department: 'Science',
      date: new Date().toISOString().slice(0, 10),
      status: 'LATE',
      checkInTime: '08:15:30',
      lateMinutes: 15,
      remarks: 'Traffic congestion on bridge',
      markedByUserId: 'user_greenwood_admin',
      markedByName: 'Principal Marcus Sterling',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  // 17. Calendar Events
  private static calendarEvents: CalendarEvent[] = [
    {
      id: 'evt_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      title: 'National Science Discovery Day',
      type: 'SPECIAL_EVENT',
      startDate: '2026-09-12',
      endDate: '2026-09-12',
      isAttendanceCounted: true,
      description: 'Campus-wide STEM exhibitions and research poster presentations',
      createdAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'evt_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      title: 'Midterm Examination Week',
      type: 'EXAM_DAY',
      startDate: '2026-10-15',
      endDate: '2026-10-22',
      isAttendanceCounted: true,
      description: 'Official Fall Midterm Assessment Blocks',
      createdAt: '2026-08-01T08:00:00Z',
    },
    {
      id: 'evt_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      title: 'Fall Faculty In-Service Workshop',
      type: 'STAFF_ONLY',
      startDate: '2026-11-05',
      endDate: '2026-11-05',
      isAttendanceCounted: false,
      description: 'Student holiday; faculty professional pedagogy symposium',
      createdAt: '2026-08-01T08:00:00Z',
    },
  ];

  // 18. Attendance Correction Requests
  private static correctionRequests: AttendanceCorrectionRequest[] = [
    {
      id: 'req_01',
      schoolId: 'school_greenwood_01',
      attendanceId: 'att_rec_yest_03',
      studentId: 'stu_greenwood_003',
      studentName: 'Liam Johnson',
      className: 'Grade 10',
      sectionName: 'Section A',
      date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      oldStatus: 'ABSENT',
      newStatus: 'EXCUSED',
      reason: 'Medical certificate provided by guardian via doctor note',
      requestedByUserId: 'user_teacher_vance',
      requestedByName: 'Dr. Arthur Vance',
      status: 'PENDING',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ];

  // 19. Grading Schemes (Module 5)
  private static gradingSchemes: GradingScheme[] = [
    {
      id: 'scheme_greenwood_cbse',
      schoolId: 'school_greenwood_01',
      name: 'Standard Percentage & 10-Point Scale',
      description: 'Standard institutional grading criteria with GPA points',
      isDefault: true,
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      rules: [
        { id: 'gr_1', grade: 'A+', minPercentage: 90, maxPercentage: 100, gradePoint: 10.0, description: 'Outstanding Mastery' },
        { id: 'gr_2', grade: 'A', minPercentage: 80, maxPercentage: 89.99, gradePoint: 9.0, description: 'Excellent Comprehension' },
        { id: 'gr_3', grade: 'B+', minPercentage: 70, maxPercentage: 79.99, gradePoint: 8.0, description: 'Very Good' },
        { id: 'gr_4', grade: 'B', minPercentage: 60, maxPercentage: 69.99, gradePoint: 7.0, description: 'Good' },
        { id: 'gr_5', grade: 'C', minPercentage: 50, maxPercentage: 59.99, gradePoint: 6.0, description: 'Satisfactory' },
        { id: 'gr_6', grade: 'D', minPercentage: 40, maxPercentage: 49.99, gradePoint: 5.0, description: 'Passing' },
        { id: 'gr_7', grade: 'F', minPercentage: 0, maxPercentage: 39.99, gradePoint: 0.0, description: 'Needs Improvement / Fail' },
      ],
    },
    {
      id: 'scheme_greenwood_gpa4',
      schoolId: 'school_greenwood_01',
      name: 'US 4.0 GPA Honors System',
      description: 'Standard 4.0 collegiate scale',
      isDefault: false,
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      rules: [
        { id: 'gr_gpa_1', grade: 'A', minPercentage: 93, maxPercentage: 100, gradePoint: 4.0, description: 'Superior' },
        { id: 'gr_gpa_2', grade: 'A-', minPercentage: 90, maxPercentage: 92.99, gradePoint: 3.7, description: 'Excellent' },
        { id: 'gr_gpa_3', grade: 'B+', minPercentage: 87, maxPercentage: 89.99, gradePoint: 3.3, description: 'Very Good' },
        { id: 'gr_gpa_4', grade: 'B', minPercentage: 83, maxPercentage: 86.99, gradePoint: 3.0, description: 'Good' },
        { id: 'gr_gpa_5', grade: 'B-', minPercentage: 80, maxPercentage: 82.99, gradePoint: 2.7, description: 'Above Average' },
        { id: 'gr_gpa_6', grade: 'C+', minPercentage: 77, maxPercentage: 79.99, gradePoint: 2.3, description: 'Average' },
        { id: 'gr_gpa_7', grade: 'C', minPercentage: 70, maxPercentage: 76.99, gradePoint: 2.0, description: 'Satisfactory' },
        { id: 'gr_gpa_8', grade: 'F', minPercentage: 0, maxPercentage: 69.99, gradePoint: 0.0, description: 'Unsatisfactory' },
      ],
    },
  ];

  // 20. Exams (Module 5)
  private static exams: Exam[] = [
    {
      id: 'exam_gw_ut1_2026',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Unit Assessment 1 (Fall Term)',
      code: 'UT1-2026-G10',
      examType: 'UNIT_TEST',
      description: 'First official formative unit assessment covering curriculum modules 1-3.',
      startDate: '2026-09-10',
      endDate: '2026-09-15',
      status: 'PUBLISHED',
      classes: ['class_greenwood_g10', 'class_greenwood_g9'],
      gradingSchemeId: 'scheme_greenwood_cbse',
      weightage: 20,
      isRankingEnabled: true,
      rankingScope: 'BOTH',
      passCriteria: 'ALL_SUBJECTS',
      minOverallPercentage: 40,
      teacherRemarksEnabled: true,
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
      createdBy: 'user_school_admin_01',
    },
    {
      id: 'exam_gw_midterm_2026',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Mid-Term Comprehensive Assessment 2026',
      code: 'MID-2026-G10',
      examType: 'HALF_YEARLY',
      description: 'Mid-Year summative evaluation across all academic subjects and lab practicals.',
      startDate: '2026-10-15',
      endDate: '2026-10-22',
      status: 'ONGOING',
      classes: ['class_greenwood_g10', 'class_greenwood_g9'],
      gradingSchemeId: 'scheme_greenwood_cbse',
      weightage: 30,
      isRankingEnabled: true,
      rankingScope: 'BOTH',
      passCriteria: 'BOTH',
      minOverallPercentage: 45,
      isPracticalInternalSupported: true,
      teacherRemarksEnabled: true,
      createdAt: '2026-08-25T08:00:00Z',
      updatedAt: '2026-08-25T08:00:00Z',
      createdBy: 'user_school_admin_01',
    },
  ];

  // 21. Exam Schedules (Module 5)
  private static examSchedules: ExamSchedule[] = [
    // Schedules for UT1 (Published)
    {
      id: 'sch_gw_ut1_math10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      date: '2026-09-10',
      startTime: '09:00',
      endTime: '11:00',
      room: 'Hall A-101',
      maximumMarks: 50,
      passingMarks: 20,
      weightage: 20,
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      status: 'COMPLETED',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
    },
    {
      id: 'sch_gw_ut1_eng10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_eng10',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      date: '2026-09-12',
      startTime: '09:00',
      endTime: '11:00',
      room: 'Hall A-101',
      maximumMarks: 50,
      passingMarks: 20,
      weightage: 20,
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      status: 'COMPLETED',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
    },
    {
      id: 'sch_gw_ut1_phys10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      date: '2026-09-14',
      startTime: '09:00',
      endTime: '11:00',
      room: 'Science Lab 2',
      maximumMarks: 50,
      passingMarks: 20,
      weightage: 20,
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      status: 'COMPLETED',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
    },

    // Schedules for Midterm (Ongoing / Ready for entry)
    {
      id: 'sch_gw_mid_math10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_midterm_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      date: '2026-10-15',
      startTime: '09:00',
      endTime: '12:00',
      room: 'Auditorium West',
      maximumMarks: 100,
      passingMarks: 40,
      weightage: 30,
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      status: 'SCHEDULED',
      createdAt: '2026-08-25T08:00:00Z',
      updatedAt: '2026-08-25T08:00:00Z',
    },
    {
      id: 'sch_gw_mid_eng10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_midterm_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_eng10',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      date: '2026-10-17',
      startTime: '09:00',
      endTime: '12:00',
      room: 'Auditorium West',
      maximumMarks: 100,
      passingMarks: 40,
      weightage: 30,
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      status: 'SCHEDULED',
      createdAt: '2026-08-25T08:00:00Z',
      updatedAt: '2026-08-25T08:00:00Z',
    },
    {
      id: 'sch_gw_mid_phys10',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_midterm_2026',
      classId: 'class_greenwood_g10',
      className: 'Grade 10',
      sectionId: 'sec_greenwood_10a',
      sectionName: 'Section A',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      date: '2026-10-19',
      startTime: '09:00',
      endTime: '12:00',
      room: 'Science Lab 2',
      maximumMarks: 100,
      passingMarks: 40,
      weightage: 30,
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      status: 'SCHEDULED',
      createdAt: '2026-08-25T08:00:00Z',
      updatedAt: '2026-08-25T08:00:00Z',
    },
  ];

  // 22. Exam Marks (Module 5)
  private static examMarks: ExamMark[] = [
    // Published Marks for UT1 - Math 10 (Dr. Arthur Vance)
    {
      id: 'mk_ut1_math_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_math10',
      studentId: 'stu_greenwood_001',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 46,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A+',
      gradePoint: 10.0,
      remarks: 'Outstanding analytical proofs and algebra work.',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '10A-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_vance',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },
    {
      id: 'mk_ut1_math_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_math10',
      studentId: 'stu_greenwood_002',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 42,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A',
      gradePoint: 9.0,
      remarks: 'Strong comprehension of quadratic polynomial roots.',
      studentNameSnapshot: 'Sophia Martinez',
      admissionNumberSnapshot: 'ADM-2026-0043',
      rollNumberSnapshot: '10A-02',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_vance',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },
    {
      id: 'mk_ut1_math_03',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_math10',
      studentId: 'stu_greenwood_003',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 38,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'B+',
      gradePoint: 8.0,
      remarks: 'Good progress, focus on trigonometry proofs.',
      studentNameSnapshot: 'Liam Johnson',
      admissionNumberSnapshot: 'ADM-2026-0044',
      rollNumberSnapshot: '10A-03',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_vance',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },
    {
      id: 'mk_ut1_math_04',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_math10',
      studentId: 'stu_greenwood_004',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 47,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A+',
      gradePoint: 10.0,
      remarks: 'Exceptional calculation accuracy.',
      studentNameSnapshot: 'Emma Davis',
      admissionNumberSnapshot: 'ADM-2026-0045',
      rollNumberSnapshot: '10A-04',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_vance',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },
    {
      id: 'mk_ut1_math_05',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_math10',
      studentId: 'stu_greenwood_005',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 35,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'B+',
      gradePoint: 8.0,
      remarks: 'Satisfactory, extra tutoring recommended for factoring.',
      studentNameSnapshot: 'Noah Brown',
      admissionNumberSnapshot: 'ADM-2026-0046',
      rollNumberSnapshot: '10A-05',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_vance',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },

    // Published Marks for UT1 - English 10 (Lucas Vance)
    {
      id: 'mk_ut1_eng_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_eng10',
      studentId: 'stu_greenwood_001',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_eng10',
      teacherId: 'user_teacher_eleanor',
      marksObtained: 44,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A',
      gradePoint: 9.0,
      remarks: 'Articulate essay composition and critical literary commentary.',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '10A-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Literature & Composition',
      teacherNameSnapshot: 'Eleanor Vance',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_eleanor',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },

    // Published Marks for UT1 - Science 10 (Lucas Vance)
    {
      id: 'mk_ut1_sci_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_ut1_2026',
      examScheduleId: 'sch_gw_ut1_phys10',
      studentId: 'stu_greenwood_001',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_phys10',
      teacherId: 'user_teacher_cooper',
      marksObtained: 48,
      maximumMarks: 50,
      passingMarks: 20,
      status: 'PUBLISHED',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A+',
      gradePoint: 10.0,
      remarks: 'Exemplary scientific laboratory write-up and data accuracy.',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '10A-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Physics & Chemistry Lab',
      teacherNameSnapshot: 'Samuel Cooper',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      submittedAt: '2026-09-16T10:00:00Z',
      submittedBy: 'user_teacher_cooper',
      verifiedAt: '2026-09-17T11:00:00Z',
      verifiedBy: 'user_school_admin_01',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      createdAt: '2026-09-16T10:00:00Z',
      updatedAt: '2026-09-18T12:00:00Z',
    },

    // Draft / Ready Marks for Midterm Math 10 (Dr. Arthur Vance can edit/submit)
    {
      id: 'mk_mid_math_01',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_midterm_2026',
      examScheduleId: 'sch_gw_mid_math10',
      studentId: 'stu_greenwood_001',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 92,
      maximumMarks: 100,
      passingMarks: 40,
      status: 'DRAFT',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A+',
      gradePoint: 10.0,
      remarks: 'Outstanding speed in calculus integration.',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '10A-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Mid-Term Comprehensive Assessment 2026',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      createdAt: '2026-08-26T10:00:00Z',
      updatedAt: '2026-08-26T10:00:00Z',
    },
    {
      id: 'mk_mid_math_02',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      examId: 'exam_gw_midterm_2026',
      examScheduleId: 'sch_gw_mid_math10',
      studentId: 'stu_greenwood_002',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      marksObtained: 85,
      maximumMarks: 100,
      passingMarks: 40,
      status: 'DRAFT',
      attendanceStatus: 'PRESENT',
      isPassed: true,
      grade: 'A',
      gradePoint: 9.0,
      remarks: 'Great effort on geometry theorem proofs.',
      studentNameSnapshot: 'Sophia Martinez',
      admissionNumberSnapshot: 'ADM-2026-0043',
      rollNumberSnapshot: '10A-02',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      examNameSnapshot: 'Mid-Term Comprehensive Assessment 2026',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      createdAt: '2026-08-26T10:00:00Z',
      updatedAt: '2026-08-26T10:00:00Z',
    },
  ];

  // 23. Mark Correction Requests (Module 5)
  private static markCorrections: MarkCorrectionRequest[] = [];

  // 24. Report Card Snapshots (Module 5)
  private static reportCards: ReportCardSnapshot[] = [
    {
      id: 'rc_gw_ut1_lucas_v1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      examId: 'exam_gw_ut1_2026',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      studentId: 'stu_greenwood_001',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '10A-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      studentPhotoUrlSnapshot: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=128&auto=format&fit=crop&q=80',
      schoolNameSnapshot: 'Greenwood International Academy',
      schoolLogoUrlSnapshot: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      schoolAddressSnapshot: '742 Evergreen Terrace, Springfield, Oregon 97477',
      schoolPhoneSnapshot: '+1 (555) 382-9011',
      schoolEmailSnapshot: 'admin@greenwood.edu',
      principalNameSnapshot: 'Dr. Evelyn Montgomery, Ph.D.',
      subjects: [
        {
          subjectId: 'sub_greenwood_math10',
          subjectName: 'Advanced Mathematics',
          subjectCode: 'MATH-10',
          maximumMarks: 50,
          passingMarks: 20,
          marksObtained: 46,
          attendanceStatus: 'PRESENT',
          percentage: 92.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'Outstanding analytical proofs and algebra work.',
        },
        {
          subjectId: 'sub_greenwood_eng10',
          subjectName: 'Literature & Composition',
          subjectCode: 'ENG-10',
          maximumMarks: 50,
          passingMarks: 20,
          marksObtained: 44,
          attendanceStatus: 'PRESENT',
          percentage: 88.0,
          grade: 'A',
          gradePoint: 9.0,
          isPassed: true,
          remarks: 'Articulate essay composition and critical literary commentary.',
        },
        {
          subjectId: 'sub_greenwood_phys10',
          subjectName: 'Physics & Chemistry Lab',
          subjectCode: 'SCI-10',
          maximumMarks: 50,
          passingMarks: 20,
          marksObtained: 48,
          attendanceStatus: 'PRESENT',
          percentage: 96.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'Exemplary scientific laboratory write-up and data accuracy.',
        },
      ],
      totalMaximumMarks: 150,
      totalMarksObtained: 138,
      overallPercentage: 92.0,
      overallGrade: 'A+',
      overallGradePoint: 10.0,
      overallResult: 'PASS',
      classRank: 1,
      sectionRank: 1,
      totalClassStudents: 5,
      totalSectionStudents: 5,
      attendancePercentageSnapshot: 98.5,
      teacherRemarks: 'Lucas demonstrates exceptional scholastic diligence, critical thinking, and exemplary academic curiosity across all disciplines.',
      principalRemarks: 'Conferred with High Honors Distinction for academic excellence.',
      generatedAt: '2026-09-18T11:30:00Z',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      version: 1,
      isLatest: true,
      status: 'PUBLISHED',
    },
    // Historical 2025-2026 Annual Report Card for Lucas Vance
    {
      id: 'rc_gw_annual_2025_lucas_v1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2025',
      academicYearNameSnapshot: '2025-2026 Academic Year',
      examId: 'exam_gw_final_2025',
      examNameSnapshot: 'Annual Cumulative Assessment (Spring 2026)',
      studentId: 'stu_greenwood_001',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      rollNumberSnapshot: '09A-04',
      classNameSnapshot: 'Grade 9',
      sectionNameSnapshot: 'Section A',
      studentPhotoUrlSnapshot: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=128&auto=format&fit=crop&q=80',
      schoolNameSnapshot: 'Greenwood International Academy',
      schoolLogoUrlSnapshot: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      schoolAddressSnapshot: '742 Evergreen Terrace, Springfield, Oregon 97477',
      schoolPhoneSnapshot: '+1 (555) 382-9011',
      schoolEmailSnapshot: 'admin@greenwood.edu',
      principalNameSnapshot: 'Dr. Evelyn Montgomery, Ph.D.',
      subjects: [
        {
          subjectId: 'sub_greenwood_math9',
          subjectName: 'Foundations of Mathematics 9',
          subjectCode: 'MATH-09',
          maximumMarks: 100,
          passingMarks: 40,
          marksObtained: 95,
          attendanceStatus: 'PRESENT',
          percentage: 95.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'Mastery in algebraic proofs and linear equations.',
        },
        {
          subjectId: 'sub_greenwood_sci9',
          subjectName: 'Integrated General Science 9',
          subjectCode: 'SCI-09',
          maximumMarks: 100,
          passingMarks: 40,
          marksObtained: 91,
          attendanceStatus: 'PRESENT',
          percentage: 91.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'High performance in physics and chemical reaction mechanics.',
        },
      ],
      totalMaximumMarks: 200,
      totalMarksObtained: 186,
      overallPercentage: 93.0,
      overallGrade: 'A+',
      overallGradePoint: 10.0,
      overallResult: 'PASS',
      classRank: 2,
      sectionRank: 1,
      totalClassStudents: 28,
      totalSectionStudents: 14,
      attendancePercentageSnapshot: 97.2,
      teacherRemarks: 'Promoted to Grade 10 with High Distinction.',
      principalRemarks: 'Exemplary academic conduct throughout the 2025-2026 school session.',
      generatedAt: '2026-06-10T10:00:00Z',
      publishedAt: '2026-06-12T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      version: 1,
      isLatest: true,
      status: 'PUBLISHED',
    },
    // Published Report Card for Maya Vance (2026-2027)
    {
      id: 'rc_gw_ut1_maya_v1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      academicYearNameSnapshot: '2026-2027 Academic Year',
      examId: 'exam_gw_ut1_2026',
      examNameSnapshot: 'Unit Assessment 1 (Fall Term)',
      studentId: 'stu_greenwood_006',
      studentNameSnapshot: 'Maya Vance',
      admissionNumberSnapshot: 'ADM-2026-0048',
      rollNumberSnapshot: '09A-08',
      classNameSnapshot: 'Grade 9',
      sectionNameSnapshot: 'Section A',
      studentPhotoUrlSnapshot: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=128&auto=format&fit=crop&q=80',
      schoolNameSnapshot: 'Greenwood International Academy',
      schoolLogoUrlSnapshot: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      schoolAddressSnapshot: '742 Evergreen Terrace, Springfield, Oregon 97477',
      schoolPhoneSnapshot: '+1 (555) 382-9011',
      schoolEmailSnapshot: 'admin@greenwood.edu',
      principalNameSnapshot: 'Dr. Evelyn Montgomery, Ph.D.',
      subjects: [
        {
          subjectId: 'sub_greenwood_math9',
          subjectName: 'Foundations of Mathematics 9',
          subjectCode: 'MATH-09',
          maximumMarks: 50,
          passingMarks: 20,
          marksObtained: 47,
          attendanceStatus: 'PRESENT',
          percentage: 94.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'Consistent problem solving and diligent homework habits.',
        },
        {
          subjectId: 'sub_greenwood_eng9',
          subjectName: 'Language Arts & Literature 9',
          subjectCode: 'ENG-09',
          maximumMarks: 50,
          passingMarks: 20,
          marksObtained: 48,
          attendanceStatus: 'PRESENT',
          percentage: 96.0,
          grade: 'A+',
          gradePoint: 10.0,
          isPassed: true,
          remarks: 'Outstanding creative writing and presentation skills.',
        },
      ],
      totalMaximumMarks: 100,
      totalMarksObtained: 95,
      overallPercentage: 95.0,
      overallGrade: 'A+',
      overallGradePoint: 10.0,
      overallResult: 'PASS',
      classRank: 1,
      sectionRank: 1,
      totalClassStudents: 22,
      totalSectionStudents: 11,
      attendancePercentageSnapshot: 100.0,
      teacherRemarks: 'Maya exhibits exceptional dedication and academic focus.',
      principalRemarks: 'Commended for outstanding academic leadership.',
      generatedAt: '2026-09-18T11:30:00Z',
      publishedAt: '2026-09-18T12:00:00Z',
      publishedBy: 'user_school_admin_01',
      version: 1,
      isLatest: true,
      status: 'PUBLISHED',
    },
  ];

  // 25. School Circulars & Notices (Module 7)
  private static schoolNotices: SchoolNotice[] = [
    {
      id: 'not_gw_sci_fair_2026',
      schoolId: 'school_greenwood_01',
      title: 'Annual STEM & Innovation Showcase 2026',
      category: 'EVENT',
      description: 'The 2026 Annual Science & Technology Expo will be held in the campus auditorium on October 14. Students from Grades 9 through 12 are invited to present interactive scientific experiments, robotics demonstrations, and software models. Parents are welcome to attend the public exhibition from 1:00 PM to 4:30 PM.',
      targetAudience: 'ALL',
      priority: 'HIGH',
      isPublished: true,
      publishedAt: '2026-08-25T08:00:00Z',
      expiryDate: '2026-10-16T18:00:00Z',
    },
    {
      id: 'not_gw_midterm_schedule',
      schoolId: 'school_greenwood_01',
      title: 'Fall Mid-Term Examination Guidelines & Study Hall Timings',
      category: 'EXAM',
      description: 'Formal guidelines for the upcoming Mid-Term assessments are now available. Morning study halls will open at 7:30 AM in the central library. Scientific calculators are permitted exclusively for Physics, Chemistry, and Advanced Mathematics sessions.',
      targetAudience: 'STUDENTS',
      priority: 'MEDIUM',
      isPublished: true,
      publishedAt: '2026-08-26T09:00:00Z',
      expiryDate: '2026-10-30T18:00:00Z',
    },
    {
      id: 'not_gw_pt_conference',
      schoolId: 'school_greenwood_01',
      title: 'Parent-Teacher Progress Advisory Conference (Q1)',
      category: 'GENERAL',
      description: 'Individual 15-minute consultations between homeroom faculty and parents/guardians are scheduled for Saturday, October 24. Please verify that your emergency contacts and communications address in the portal are current.',
      targetAudience: 'PARENTS',
      priority: 'HIGH',
      isPublished: true,
      publishedAt: '2026-08-27T10:00:00Z',
      expiryDate: '2026-10-25T18:00:00Z',
    },
    // Isolated Oakridge notice
    {
      id: 'not_oak_01',
      schoolId: 'school_oakridge_02',
      title: 'Oakridge Robotics Invitational 2026',
      category: 'EVENT',
      description: 'Oakridge STEM Academy inter-school robotics scrimmage.',
      targetAudience: 'ALL',
      priority: 'MEDIUM',
      isPublished: true,
      publishedAt: '2026-08-25T08:00:00Z',
    },
  ];

  // 26. Portal Notifications (Module 7)
  private static portalNotifications: PortalNotification[] = [
    {
      id: 'pnot_001',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_student_lucas',
      recipientRole: 'STUDENT',
      category: 'EXAM',
      title: 'Unit Assessment 1 Report Card Published',
      message: 'Your official sealed report card for Fall Term Unit Assessment 1 is now available for download.',
      link: '/student/report-cards',
      isRead: false,
      createdAt: '2026-09-18T12:05:00Z',
    },
    {
      id: 'pnot_002',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_student_lucas',
      recipientRole: 'STUDENT',
      category: 'FEE',
      title: 'Term 2 Fee Installment Due',
      message: 'Invoice INV-2026-0002 has an outstanding balance of $800.00 due on September 15.',
      link: '/student/fees',
      isRead: false,
      createdAt: '2026-08-20T10:00:00Z',
    },
    {
      id: 'pnot_003',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_parent_vance',
      recipientRole: 'PARENT',
      category: 'ATTENDANCE',
      title: 'Lucas Vance: Daily Attendance Verified',
      message: 'Attendance for Lucas Vance was verified as PRESENT for the previous school session.',
      link: '/parent/attendance',
      isRead: true,
      createdAt: '2026-08-27T08:30:00Z',
    },
    {
      id: 'pnot_004',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_parent_vance',
      recipientRole: 'PARENT',
      category: 'EXAM',
      title: 'Maya Vance: Unit Assessment 1 Grades Published',
      message: 'Academic evaluation report card for Maya Vance (Grade 9-A) is ready for review.',
      link: '/parent/report-cards',
      isRead: false,
      createdAt: '2026-09-18T12:10:00Z',
    },
  ];

  // 27. Profile Correction Requests (Module 7)
  private static profileCorrections: ProfileCorrectionRequest[] = [
    {
      id: 'pcr_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      studentName: 'Lucas Vance',
      requestedBy: 'Lucas Vance',
      requestedByRole: 'STUDENT',
      field: 'emergencyContactPhone',
      currentValue: '+1 (555) 382-9011',
      requestedValue: '+1 (555) 382-9988',
      reason: 'Father updated secondary mobile line for daytime communications.',
      status: 'APPROVED',
      reviewNotes: 'Verified via guardian phone confirmation on Aug 18.',
      reviewedBy: 'user_greenwood_admin',
      reviewedAt: '2026-08-18T14:20:00Z',
      createdAt: '2026-08-18T10:00:00Z',
    },
  ];

  // 28. Class Timetable Slots (Module 7)
  private static timetableSlots: TimetableSlot[] = [
    // Grade 10-A
    {
      id: 'tt_10a_mon_1',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'MONDAY',
      periodNumber: 1,
      periodName: 'Period 1',
      startTime: '08:30',
      endTime: '09:25',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      roomNumber: 'Room 204',
    },
    {
      id: 'tt_10a_mon_2',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'MONDAY',
      periodNumber: 2,
      periodName: 'Period 2',
      startTime: '09:35',
      endTime: '10:30',
      subjectId: 'sub_greenwood_eng10',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      roomNumber: 'Room 108',
    },
    {
      id: 'tt_10a_mon_3',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'MONDAY',
      periodNumber: 3,
      periodName: 'Period 3',
      startTime: '10:45',
      endTime: '11:40',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      roomNumber: 'Lab Suite 2',
    },
    {
      id: 'tt_10a_mon_4',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'MONDAY',
      periodNumber: 4,
      periodName: 'Period 4',
      startTime: '12:30',
      endTime: '01:25',
      subjectId: 'sub_greenwood_hist10',
      subjectName: 'World History & Civilizations',
      subjectCode: 'HIST-10',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      roomNumber: 'Room 112',
    },
    {
      id: 'tt_10a_mon_5',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'MONDAY',
      periodNumber: 5,
      periodName: 'Period 5',
      startTime: '01:35',
      endTime: '02:30',
      subjectId: 'sub_greenwood_pe10',
      subjectName: 'Physical Education & Athletics',
      subjectCode: 'PE-10',
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      roomNumber: 'Gymnasium & Track',
    },
    // Tuesday Grade 10-A
    {
      id: 'tt_10a_tue_1',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'TUESDAY',
      periodNumber: 1,
      periodName: 'Period 1',
      startTime: '08:30',
      endTime: '09:25',
      subjectId: 'sub_greenwood_phys10',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      teacherId: 'user_teacher_cooper',
      teacherName: 'Samuel Cooper',
      roomNumber: 'Lab Suite 2',
    },
    {
      id: 'tt_10a_tue_2',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'TUESDAY',
      periodNumber: 2,
      periodName: 'Period 2',
      startTime: '09:35',
      endTime: '10:30',
      subjectId: 'sub_greenwood_math10',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      roomNumber: 'Room 204',
    },
    // Wednesday Grade 10-A
    {
      id: 'tt_10a_wed_1',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      day: 'WEDNESDAY',
      periodNumber: 1,
      periodName: 'Period 1',
      startTime: '08:30',
      endTime: '09:25',
      subjectId: 'sub_greenwood_eng10',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      roomNumber: 'Room 108',
    },
    // Grade 9-A (Maya Vance)
    {
      id: 'tt_9a_mon_1',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g9',
      sectionId: 'sec_greenwood_9a',
      day: 'MONDAY',
      periodNumber: 1,
      periodName: 'Period 1',
      startTime: '08:30',
      endTime: '09:25',
      subjectId: 'sub_greenwood_math9',
      subjectName: 'Foundations of Mathematics 9',
      subjectCode: 'MATH-09',
      teacherId: 'user_teacher_vance',
      teacherName: 'Dr. Arthur Vance',
      roomNumber: 'Room 101',
    },
    {
      id: 'tt_9a_mon_2',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g9',
      sectionId: 'sec_greenwood_9a',
      day: 'MONDAY',
      periodNumber: 2,
      periodName: 'Period 2',
      startTime: '09:35',
      endTime: '10:30',
      subjectId: 'sub_greenwood_eng9',
      subjectName: 'Language Arts & Literature 9',
      subjectCode: 'ENG-09',
      teacherId: 'user_teacher_eleanor',
      teacherName: 'Eleanor Vance',
      roomNumber: 'Room 103',
    },
  ];

  // 29. Student Assignments (Module 7)
  private static studentAssignments: StudentAssignment[] = [
    {
      id: 'asgn_math10_limits',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectName: 'Advanced Mathematics',
      subjectCode: 'MATH-10',
      title: 'Problem Set 4: Derivatives & Rate of Change Applications',
      description: 'Complete problems 1 through 18 in Chapter 4 of Thomas Calculus. Show step-by-step differentiation and algebraic justifications.',
      assignedDate: '2026-08-20',
      dueDate: '2026-09-05',
      teacherName: 'Dr. Arthur Vance',
      maxMarks: 50,
      status: 'SUBMITTED',
    },
    {
      id: 'asgn_eng10_essay',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectName: 'Literature & Composition',
      subjectCode: 'ENG-10',
      title: 'Critical Commentary: Symbolism in The Great Gatsby',
      description: 'Submit an 800-1200 word MLA formatted essay analyzing the green light motif and socioeconomic disillusionment.',
      assignedDate: '2026-08-24',
      dueDate: '2026-09-12',
      teacherName: 'Eleanor Vance',
      maxMarks: 50,
      status: 'PENDING',
    },
    {
      id: 'asgn_sci10_optics',
      schoolId: 'school_greenwood_01',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectName: 'Physics & Chemistry Lab',
      subjectCode: 'SCI-10',
      title: 'Lab Notebook: Refraction & Snell’s Law Verification',
      description: 'Include graph calculations of refractive indices and calculate percentage error relative to theoretical constants.',
      assignedDate: '2026-08-26',
      dueDate: '2026-09-18',
      teacherName: 'Samuel Cooper',
      maxMarks: 25,
      status: 'PENDING',
    },
  ];

  // 30. Official Documents (Module 7)
  private static officialDocuments: StudentOfficialDocument[] = [
    {
      id: 'doc_gw_bonafide_lucas',
      title: 'Institutional Bonafide & Enrollment Certificate',
      category: 'CERTIFICATE',
      issueDate: '2026-08-16',
      issuer: 'Office of Admissions & Records',
      fileSize: '412 KB',
      referenceNumber: 'GWA-BONA-2026-8841',
      downloadFileName: 'Bonafide_Certificate_Lucas_Vance.pdf',
      isOfficialSnapshot: true,
    },
    {
      id: 'doc_gw_transcript_g9_lucas',
      title: 'Official Academic Transcript (Grade 9 Sealed)',
      category: 'TRANSCRIPT',
      issueDate: '2026-06-20',
      issuer: 'Examination Board & Registrar',
      fileSize: '1.2 MB',
      referenceNumber: 'GWA-TRNS-2025-0194',
      downloadFileName: 'Transcript_Grade9_Lucas_Vance.pdf',
      isOfficialSnapshot: true,
    },
    {
      id: 'doc_gw_clearance_lucas',
      title: 'Annual Account Clearance & Fee Statement',
      category: 'RECEIPT',
      issueDate: '2026-08-10',
      issuer: 'Bursar & Accounts Office',
      fileSize: '340 KB',
      referenceNumber: 'GWA-FEE-2026-5512',
      downloadFileName: 'Fee_Clearance_Statement_Lucas_Vance.pdf',
      isOfficialSnapshot: true,
    },
    {
      id: 'doc_gw_handbook',
      title: 'Institutional Code of Conduct & Honor Principles',
      category: 'POLICY',
      issueDate: '2026-08-15',
      issuer: 'Dean of Student Affairs',
      fileSize: '2.4 MB',
      referenceNumber: 'GWA-HND-2026-0001',
      downloadFileName: 'Student_Code_of_Conduct_Handbook.pdf',
      isOfficialSnapshot: true,
    },
  ];

  // 31. Rooms (Module 8)
  private static rooms: Room[] = [
    {
      id: 'room_gw_101',
      schoolId: 'school_greenwood_01',
      name: 'Room 101 (General Classroom)',
      code: 'RM-101',
      building: 'Academic Hall A',
      floor: 'Floor 1',
      capacity: 35,
      roomType: 'CLASSROOM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_103',
      schoolId: 'school_greenwood_01',
      name: 'Room 103 (English Studio)',
      code: 'RM-103',
      building: 'Academic Hall A',
      floor: 'Floor 1',
      capacity: 35,
      roomType: 'CLASSROOM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_108',
      schoolId: 'school_greenwood_01',
      name: 'Room 108 (Humanities & Lit Suite)',
      code: 'RM-108',
      building: 'Academic Hall A',
      floor: 'Floor 1',
      capacity: 30,
      roomType: 'CLASSROOM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_112',
      schoolId: 'school_greenwood_01',
      name: 'Room 112 (History & Social Sciences)',
      code: 'RM-112',
      building: 'Academic Hall A',
      floor: 'Floor 1',
      capacity: 32,
      roomType: 'CLASSROOM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_204',
      schoolId: 'school_greenwood_01',
      name: 'Room 204 (Advanced Mathematics Hall)',
      code: 'RM-204',
      building: 'Science & Math Wing B',
      floor: 'Floor 2',
      capacity: 40,
      roomType: 'CLASSROOM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_lab2',
      schoolId: 'school_greenwood_01',
      name: 'Science & Physics Laboratory Suite 2',
      code: 'LAB-02',
      building: 'Laboratory Complex C',
      floor: 'Floor 1',
      capacity: 28,
      roomType: 'LAB',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_gym',
      schoolId: 'school_greenwood_01',
      name: 'Main Gymnasium & Athletic Track',
      code: 'GYM-01',
      building: 'Athletics & Recreation Complex',
      floor: 'Ground Level',
      capacity: 150,
      roomType: 'SPORTS',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'room_gw_lib',
      schoolId: 'school_greenwood_01',
      name: 'Grand Central Library & Research Commons',
      code: 'LIB-01',
      building: 'Information Center',
      floor: 'Floor 1',
      capacity: 80,
      roomType: 'LIBRARY',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 32. Periods (Module 8)
  private static periods: Period[] = [
    {
      id: 'per_gw_p1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Period 1',
      periodNumber: 1,
      startTime: '08:30',
      endTime: '09:25',
      type: 'REGULAR',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_p2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Period 2',
      periodNumber: 2,
      startTime: '09:35',
      endTime: '10:30',
      type: 'REGULAR',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_break',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Morning Recess',
      periodNumber: 3,
      startTime: '10:30',
      endTime: '10:45',
      type: 'BREAK',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_p3',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Period 3',
      periodNumber: 4,
      startTime: '10:45',
      endTime: '11:40',
      type: 'REGULAR',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_lunch',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Lunch & Student Commons',
      periodNumber: 5,
      startTime: '11:40',
      endTime: '12:30',
      type: 'LUNCH',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_p4',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Period 4',
      periodNumber: 6,
      startTime: '12:30',
      endTime: '13:25',
      type: 'REGULAR',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'per_gw_p5',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Period 5',
      periodNumber: 7,
      startTime: '13:35',
      endTime: '14:30',
      type: 'REGULAR',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
    },
  ];

  // 33. Authoritative Timetable Entries (Module 8)
  private static timetableEntries: TimetableEntry[] = [
    // Grade 10-A Monday
    {
      id: 'tte_10a_mon_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'MONDAY',
      periodId: 'per_gw_p1',
      startTime: '08:30',
      endTime: '09:25',
      roomId: 'room_gw_204',
      roomNameSnapshot: 'Room 204 (Advanced Mathematics Hall)',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_mon_2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_eng10',
      teacherId: 'user_teacher_eleanor',
      dayOfWeek: 'MONDAY',
      periodId: 'per_gw_p2',
      startTime: '09:35',
      endTime: '10:30',
      roomId: 'room_gw_108',
      roomNameSnapshot: 'Room 108 (Humanities & Lit Suite)',
      subjectNameSnapshot: 'Literature & Composition',
      teacherNameSnapshot: 'Eleanor Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_mon_3',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_phys10',
      teacherId: 'user_teacher_cooper',
      dayOfWeek: 'MONDAY',
      periodId: 'per_gw_p3',
      startTime: '10:45',
      endTime: '11:40',
      roomId: 'room_gw_lab2',
      roomNameSnapshot: 'Science & Physics Laboratory Suite 2',
      subjectNameSnapshot: 'Physics & Chemistry Lab',
      teacherNameSnapshot: 'Samuel Cooper',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_mon_4',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_hist10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'MONDAY',
      periodId: 'per_gw_p4',
      startTime: '12:30',
      endTime: '13:25',
      roomId: 'room_gw_112',
      roomNameSnapshot: 'Room 112 (History & Social Sciences)',
      subjectNameSnapshot: 'World History & Civics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Grade 10-A Tuesday
    {
      id: 'tte_10a_tue_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_phys10',
      teacherId: 'user_teacher_cooper',
      dayOfWeek: 'TUESDAY',
      periodId: 'per_gw_p1',
      startTime: '08:30',
      endTime: '09:25',
      roomId: 'room_gw_lab2',
      roomNameSnapshot: 'Science & Physics Laboratory Suite 2',
      subjectNameSnapshot: 'Physics & Chemistry Lab',
      teacherNameSnapshot: 'Samuel Cooper',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_tue_2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'TUESDAY',
      periodId: 'per_gw_p2',
      startTime: '09:35',
      endTime: '10:30',
      roomId: 'room_gw_204',
      roomNameSnapshot: 'Room 204 (Advanced Mathematics Hall)',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Grade 10-A Wednesday
    {
      id: 'tte_10a_wed_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_eng10',
      teacherId: 'user_teacher_eleanor',
      dayOfWeek: 'WEDNESDAY',
      periodId: 'per_gw_p1',
      startTime: '08:30',
      endTime: '09:25',
      roomId: 'room_gw_108',
      roomNameSnapshot: 'Room 108 (Humanities & Lit Suite)',
      subjectNameSnapshot: 'Literature & Composition',
      teacherNameSnapshot: 'Eleanor Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_wed_2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'WEDNESDAY',
      periodId: 'per_gw_p2',
      startTime: '09:35',
      endTime: '10:30',
      roomId: 'room_gw_204',
      roomNameSnapshot: 'Room 204 (Advanced Mathematics Hall)',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Grade 10-A Thursday
    {
      id: 'tte_10a_thu_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'THURSDAY',
      periodId: 'per_gw_p1',
      startTime: '08:30',
      endTime: '09:25',
      roomId: 'room_gw_204',
      roomNameSnapshot: 'Room 204 (Advanced Mathematics Hall)',
      subjectNameSnapshot: 'Advanced Mathematics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_thu_2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_phys10',
      teacherId: 'user_teacher_cooper',
      dayOfWeek: 'THURSDAY',
      periodId: 'per_gw_p2',
      startTime: '09:35',
      endTime: '10:30',
      roomId: 'room_gw_lab2',
      roomNameSnapshot: 'Science & Physics Laboratory Suite 2',
      subjectNameSnapshot: 'Physics & Chemistry Lab',
      teacherNameSnapshot: 'Samuel Cooper',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Grade 10-A Friday
    {
      id: 'tte_10a_fri_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_eng10',
      teacherId: 'user_teacher_eleanor',
      dayOfWeek: 'FRIDAY',
      periodId: 'per_gw_p1',
      startTime: '08:30',
      endTime: '09:25',
      roomId: 'room_gw_108',
      roomNameSnapshot: 'Room 108 (Humanities & Lit Suite)',
      subjectNameSnapshot: 'Literature & Composition',
      teacherNameSnapshot: 'Eleanor Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'tte_10a_fri_2',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_hist10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'FRIDAY',
      periodId: 'per_gw_p2',
      startTime: '09:35',
      endTime: '10:30',
      roomId: 'room_gw_112',
      roomNameSnapshot: 'Room 112 (History & Social Sciences)',
      subjectNameSnapshot: 'World History & Civics',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Grade 9-A Monday
    {
      id: 'tte_9a_mon_1',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      classId: 'class_greenwood_g9',
      sectionId: 'sec_greenwood_9a',
      subjectId: 'sub_greenwood_math10',
      teacherId: 'user_teacher_vance',
      dayOfWeek: 'MONDAY',
      periodId: 'per_gw_p3',
      startTime: '10:45',
      endTime: '11:40',
      roomId: 'room_gw_101',
      roomNameSnapshot: 'Room 101 (General Classroom)',
      subjectNameSnapshot: 'Foundations of Mathematics 9',
      teacherNameSnapshot: 'Dr. Arthur Vance',
      classNameSnapshot: 'Grade 9',
      sectionNameSnapshot: 'Section A',
      status: 'ACTIVE',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
  ];

  // 34. Substitute Assignments (Module 8)
  private static substituteAssignments: SubstituteAssignment[] = [
    {
      id: 'sub_asgn_001',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      date: new Date().toISOString().slice(0, 10),
      periodId: 'per_gw_p4',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_hist10',
      originalTeacherId: 'user_teacher_vance',
      originalTeacherNameSnapshot: 'Dr. Arthur Vance',
      substituteTeacherId: 'user_teacher_cooper',
      substituteTeacherNameSnapshot: 'Samuel Cooper',
      reason: 'Department Chair Senate Committee Meeting',
      status: 'ASSIGNED',
      createdAt: '2026-08-25T08:00:00Z',
      createdBy: 'user_greenwood_admin',
    },
  ];

  // 35. Complete Production Assignments (Module 8)
  private static assignments: Assignment[] = [
    {
      id: 'asgn_math10_derivatives',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_vance',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      title: 'Problem Set 4: Derivatives & Rate of Change Applications',
      description: 'Complete problems 1 through 18 in Chapter 4 of Thomas Calculus. Show step-by-step differentiation and algebraic justifications.',
      instructions: 'Submit your handwritten solutions scanned into a single PDF document or upload your LaTeX formatted paper. Ensure all graph sketches include labeled axes, inflection points, and tangent slopes.',
      assignmentType: 'HOMEWORK',
      attachmentReferences: [
        {
          fileId: 'att_ps4_pdf',
          storagePath: '/assignments/math10/Problem_Set_4_Reference.pdf',
          fileName: 'Problem_Set_4_Reference.pdf',
          mimeType: 'application/pdf',
          size: 420000,
          uploadedBy: 'user_teacher_vance',
          uploadedAt: '2026-08-20T08:00:00Z',
        },
      ],
      assignedAt: '2026-08-20T08:00:00Z',
      dueDate: '2026-09-05T23:59:59Z',
      maxMarks: 50,
      status: 'PUBLISHED',
      allowLateSubmission: true,
      teacherNameSnapshot: 'Dr. Arthur Vance',
      subjectNameSnapshot: 'Advanced Mathematics',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      createdAt: '2026-08-20T08:00:00Z',
      updatedAt: '2026-08-20T08:00:00Z',
      createdBy: 'user_teacher_vance',
      updatedBy: 'user_teacher_vance',
    },
    {
      id: 'asgn_eng10_essay',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_eleanor',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_eng10',
      title: 'Critical Commentary: Symbolism in The Great Gatsby',
      description: 'Submit an 800-1200 word MLA formatted essay analyzing the green light motif, the Valley of Ashes, and socioeconomic disillusionment in the Roaring Twenties.',
      instructions: 'Standard MLA 9th Edition format: 12pt Times New Roman, double-spaced, 1-inch margins. Include at least 3 direct textual citations with parenthetical page references.',
      assignmentType: 'HOMEWORK',
      attachmentReferences: [
        {
          fileId: 'att_gatsby_rubric',
          storagePath: '/assignments/eng10/Gatsby_Essay_Rubric_2026.pdf',
          fileName: 'Gatsby_Essay_Rubric_2026.pdf',
          mimeType: 'application/pdf',
          size: 215000,
          uploadedBy: 'user_teacher_eleanor',
          uploadedAt: '2026-08-24T08:00:00Z',
        },
      ],
      assignedAt: '2026-08-24T08:00:00Z',
      dueDate: '2026-09-12T23:59:59Z',
      maxMarks: 50,
      status: 'PUBLISHED',
      allowLateSubmission: true,
      teacherNameSnapshot: 'Eleanor Vance',
      subjectNameSnapshot: 'Literature & Composition',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      createdAt: '2026-08-24T08:00:00Z',
      updatedAt: '2026-08-24T08:00:00Z',
      createdBy: 'user_teacher_eleanor',
      updatedBy: 'user_teacher_eleanor',
    },
    {
      id: 'asgn_sci10_optics',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_cooper',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_phys10',
      title: 'Lab Notebook: Refraction & Snell’s Law Verification',
      description: 'Include empirical graph calculations of refractive indices for acrylic glass and distilled water. Calculate percentage error relative to theoretical constants.',
      instructions: 'Upload raw data tables, optical bench diagram photographs, and linear regression charts plotting sin(θ₁) vs sin(θ₂).',
      assignmentType: 'PRACTICAL',
      attachmentReferences: [
        {
          fileId: 'att_optics_template',
          storagePath: '/assignments/sci10/Optics_Lab_Template.xlsx',
          fileName: 'Optics_Lab_Template.xlsx',
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          size: 180000,
          uploadedBy: 'user_teacher_cooper',
          uploadedAt: '2026-08-26T08:00:00Z',
        },
      ],
      assignedAt: '2026-08-26T08:00:00Z',
      dueDate: '2026-09-18T23:59:59Z',
      maxMarks: 25,
      status: 'PUBLISHED',
      allowLateSubmission: false,
      teacherNameSnapshot: 'Samuel Cooper',
      subjectNameSnapshot: 'Physics & Chemistry Lab',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      createdAt: '2026-08-26T08:00:00Z',
      updatedAt: '2026-08-26T08:00:00Z',
      createdBy: 'user_teacher_cooper',
      updatedBy: 'user_teacher_cooper',
    },
    {
      id: 'asgn_math10_integrals_draft',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      teacherId: 'user_teacher_vance',
      classId: 'class_greenwood_g10',
      sectionId: 'sec_greenwood_10a',
      subjectId: 'sub_greenwood_math10',
      title: 'Draft Project: Numerical Integration & Riemann Sums in Engineering',
      description: 'Exploratory modeling assignment examining trapezoidal and Simpson approximations for fluid dynamics modeling.',
      assignmentType: 'PROJECT',
      attachmentReferences: [],
      assignedAt: '2026-09-01T08:00:00Z',
      dueDate: '2026-09-30T23:59:59Z',
      maxMarks: 100,
      status: 'DRAFT',
      allowLateSubmission: true,
      teacherNameSnapshot: 'Dr. Arthur Vance',
      subjectNameSnapshot: 'Advanced Mathematics',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      createdAt: '2026-08-28T08:00:00Z',
      updatedAt: '2026-08-28T08:00:00Z',
      createdBy: 'user_teacher_vance',
      updatedBy: 'user_teacher_vance',
    },
  ];

  // 36. Assignment Submissions (Module 8)
  private static assignmentSubmissions: StudentAssignmentSubmission[] = [
    {
      id: 'subm_math10_lucas',
      schoolId: 'school_greenwood_01',
      assignmentId: 'asgn_math10_derivatives',
      studentId: 'stu_greenwood_001',
      studentNameSnapshot: 'Lucas Vance',
      rollNumberSnapshot: '10A-01',
      submissionFiles: [
        {
          fileId: 'sub_f_lucas_calc',
          storagePath: '/submissions/math10/Lucas_Vance_ProblemSet4_Complete.pdf',
          fileName: 'Lucas_Vance_ProblemSet4_Complete.pdf',
          mimeType: 'application/pdf',
          size: 850000,
          uploadedBy: 'user_student_lucas',
          uploadedAt: '2026-08-28T14:20:00Z',
        },
      ],
      responseText: 'All 18 problems completed with full algebraic steps. For question 14, used chain rule and implicit differentiation.',
      submittedAt: '2026-08-28T14:20:00Z',
      isLate: false,
      status: 'GRADED',
      marksObtained: 48,
      grade: 'A',
      feedback: 'Outstanding mathematical rigor and pristine step notation. Minor arithmetic oversight on question 4 sign simplification, otherwise exemplary work!',
      gradedBy: 'Dr. Arthur Vance',
      gradedAt: '2026-08-29T10:00:00Z',
    },
    {
      id: 'subm_math10_sophia',
      schoolId: 'school_greenwood_01',
      assignmentId: 'asgn_math10_derivatives',
      studentId: 'stu_greenwood_002',
      studentNameSnapshot: 'Sophia Martinez',
      rollNumberSnapshot: '10A-02',
      submissionFiles: [
        {
          fileId: 'sub_f_sophia_calc',
          storagePath: '/submissions/math10/Sophia_Martinez_ProblemSet4.pdf',
          fileName: 'Sophia_Martinez_ProblemSet4.pdf',
          mimeType: 'application/pdf',
          size: 720000,
          uploadedBy: 'user_student_sophia',
          uploadedAt: '2026-08-28T16:45:00Z',
        },
      ],
      responseText: 'Completed problem set 4.',
      submittedAt: '2026-08-28T16:45:00Z',
      isLate: false,
      status: 'SUBMITTED',
    },
    {
      id: 'subm_math10_liam',
      schoolId: 'school_greenwood_01',
      assignmentId: 'asgn_math10_derivatives',
      studentId: 'stu_greenwood_003',
      studentNameSnapshot: 'Liam Johnson',
      rollNumberSnapshot: '10A-03',
      submissionFiles: [
        {
          fileId: 'sub_f_liam_calc',
          storagePath: '/submissions/math10/Liam_Johnson_ProblemSet4.pdf',
          fileName: 'Liam_Johnson_ProblemSet4.pdf',
          mimeType: 'application/pdf',
          size: 610000,
          uploadedBy: 'user_student_liam',
          uploadedAt: '2026-08-27T19:00:00Z',
        },
      ],
      responseText: 'Submitted ahead of schedule.',
      submittedAt: '2026-08-27T19:00:00Z',
      isLate: false,
      status: 'GRADED',
      marksObtained: 44,
      grade: 'B+',
      feedback: 'Good work on curve sketching. Re-check the quotient rule application in question 11.',
      gradedBy: 'Dr. Arthur Vance',
      gradedAt: '2026-08-29T10:15:00Z',
    },
  ];

  // 37. App Notifications (Module 8 Centralized Engine)
  private static appNotifications: AppNotification[] = [
    {
      id: 'notif_001',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_student_lucas',
      recipientRole: 'STUDENT',
      type: 'ASSIGNMENT_GRADED',
      title: 'Assignment Graded: Problem Set 4',
      body: 'Dr. Arthur Vance evaluated your submission. You scored 48/50 (A). Check feedback in your portal.',
      entityType: 'ASSIGNMENT',
      entityId: 'asgn_math10_derivatives',
      priority: 'MEDIUM',
      status: 'UNREAD',
      link: '/student/assignments',
      createdAt: '2026-08-29T10:00:00Z',
    },
    {
      id: 'notif_002',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_parent_vance',
      recipientRole: 'PARENT',
      type: 'ASSIGNMENT_GRADED',
      title: 'Academic Update: Lucas Vance',
      body: 'Lucas received 48/50 (A) on Problem Set 4 (Advanced Mathematics). Feedback has been published.',
      entityType: 'ASSIGNMENT',
      entityId: 'asgn_math10_derivatives',
      priority: 'MEDIUM',
      status: 'UNREAD',
      link: '/parent/assignments',
      createdAt: '2026-08-29T10:00:00Z',
    },
    {
      id: 'notif_003',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_student_lucas',
      recipientRole: 'STUDENT',
      type: 'ASSIGNMENT_PUBLISHED',
      title: 'New Homework: Literature & Composition',
      body: 'Eleanor Vance posted "Critical Commentary: Symbolism in The Great Gatsby". Due September 12.',
      entityType: 'ASSIGNMENT',
      entityId: 'asgn_eng10_essay',
      priority: 'MEDIUM',
      status: 'UNREAD',
      link: '/student/assignments',
      createdAt: '2026-08-24T08:00:00Z',
    },
    {
      id: 'notif_004',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_teacher_vance',
      recipientRole: 'TEACHER',
      type: 'SYSTEM',
      title: 'Substitute Coverage Assigned',
      body: 'Samuel Cooper has been assigned to cover your Period 4 History session on 2026-09-02.',
      entityType: 'TIMETABLE',
      entityId: 'sub_asgn_001',
      priority: 'HIGH',
      status: 'UNREAD',
      link: '/teacher/timetable',
      createdAt: '2026-08-25T08:00:00Z',
    },
    {
      id: 'notif_005',
      schoolId: 'school_greenwood_01',
      recipientUserId: 'user_greenwood_admin',
      recipientRole: 'SCHOOL_ADMIN',
      type: 'PAYMENT_SUCCESS',
      title: 'Fee Payment Verified: REC-2026-0001',
      body: 'Lucas Vance (Grade 10-A) completed $1,300.00 online tuition installment payment.',
      entityType: 'FEE',
      entityId: 'rec_greenwood_001',
      priority: 'LOW',
      status: 'READ',
      link: '/admin/financial-ledger',
      createdAt: '2026-08-10T14:30:00Z',
    },
  ];

  // 38. Notification Preferences (Module 8)
  private static notificationPreferences: NotificationPreference[] = [
    {
      id: 'pref_user_lucas',
      schoolId: 'school_greenwood_01',
      userId: 'user_student_lucas',
      channels: {
        inApp: true,
        email: true,
        sms: false,
        whatsapp: false,
        push: true,
      },
      categories: {
        attendance: true,
        assignments: true,
        exams: true,
        fees: true,
        notices: true,
        events: true,
      },
      updatedAt: '2026-08-20T08:00:00Z',
    },
    {
      id: 'pref_user_parent_vance',
      schoolId: 'school_greenwood_01',
      userId: 'user_parent_vance',
      channels: {
        inApp: true,
        email: true,
        sms: true,
        whatsapp: false,
        push: true,
      },
      categories: {
        attendance: true,
        assignments: true,
        exams: true,
        fees: true,
        notices: true,
        events: true,
      },
      updatedAt: '2026-08-20T08:00:00Z',
    },
  ];


  // Schools
  static getSchools(): School[] {
    return [...this.schools];
  }

  static addSchool(school: School) {
    this.schools.push(school);
  }

  static updateSchool(school: School) {
    const idx = this.schools.findIndex((s) => s.id === school.id);
    if (idx >= 0) this.schools[idx] = school;
  }

  // Users
  static getUsers(): AppUser[] {
    return [...this.users];
  }

  static addUser(user: AppUser) {
    this.users.push(user);
  }

  static updateUser(user: AppUser) {
    const idx = this.users.findIndex((u) => u.uid === user.uid);
    if (idx >= 0) this.users[idx] = user;
  }

  // Subscriptions
  static getSubscriptions(): Subscription[] {
    return [...this.subscriptions];
  }

  // Audit Logs
  static getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  static addAuditLog(log: AuditLog) {
    this.auditLogs.unshift(log);
  }

  // Academic Years
  static getAcademicYears(): AcademicYear[] {
    return [...this.academicYears];
  }

  static addAcademicYear(year: AcademicYear) {
    this.academicYears.push(year);
  }

  static updateAcademicYear(year: AcademicYear) {
    const idx = this.academicYears.findIndex((y) => y.id === year.id);
    if (idx >= 0) this.academicYears[idx] = year;
  }

  // Classes
  static getClasses(): SchoolClass[] {
    return [...this.classes];
  }

  static addClass(cls: SchoolClass) {
    this.classes.push(cls);
  }

  static updateClass(cls: SchoolClass) {
    const idx = this.classes.findIndex((c) => c.id === cls.id);
    if (idx >= 0) this.classes[idx] = cls;
  }

  static deleteClass(id: string) {
    const isReferenced =
      this.studentEnrollments.some((e) => e.classId === id) ||
      this.studentAttendance.some((a) => a.classId === id) ||
      this.students.some((s) => s.classId === id) ||
      this.teacherAssignments.some((t) => t.classId === id) ||
      this.sections.some((s) => s.classId === id);

    if (isReferenced) {
      const cls = this.classes.find((c) => c.id === id);
      if (cls) cls.status = 'ARCHIVED';
      return;
    }
    this.classes = this.classes.filter((c) => c.id !== id);
  }

  // Sections
  static getSections(): SchoolSection[] {
    return [...this.sections];
  }

  static addSection(sec: SchoolSection) {
    this.sections.push(sec);
  }

  static updateSection(sec: SchoolSection) {
    const idx = this.sections.findIndex((s) => s.id === sec.id);
    if (idx >= 0) this.sections[idx] = sec;
  }

  static deleteSection(id: string) {
    const isReferenced =
      this.studentEnrollments.some((e) => e.sectionId === id) ||
      this.studentAttendance.some((a) => a.sectionId === id) ||
      this.students.some((s) => s.sectionId === id) ||
      this.teacherAssignments.some((t) => t.sectionId === id);

    if (isReferenced) {
      const sec = this.sections.find((s) => s.id === id);
      if (sec) sec.status = 'ARCHIVED';
      return;
    }
    this.sections = this.sections.filter((s) => s.id !== id);
  }

  // Subjects
  static getSubjects(): Subject[] {
    return [...this.subjects];
  }

  static addSubject(sub: Subject) {
    this.subjects.push(sub);
  }

  static updateSubject(sub: Subject) {
    const idx = this.subjects.findIndex((s) => s.id === sub.id);
    if (idx >= 0) this.subjects[idx] = sub;
  }

  static deleteSubject(id: string) {
    const isReferenced =
      this.studentAttendance.some((a) => a.subjectId === id) ||
      this.teacherAssignments.some((t) => t.subjectId === id);

    if (isReferenced) {
      const sub = this.subjects.find((s) => s.id === id);
      if (sub) sub.status = 'ARCHIVED';
      return;
    }
    this.subjects = this.subjects.filter((s) => s.id !== id);
  }

  // Class Subjects
  static getClassSubjects(): ClassSubject[] {
    return [...this.classSubjects];
  }

  static addClassSubject(cs: ClassSubject) {
    this.classSubjects.push(cs);
  }

  static deleteClassSubject(id: string) {
    this.classSubjects = this.classSubjects.filter((c) => c.id !== id);
  }

  // Teachers
  static getTeachers(): Teacher[] {
    return [...this.teachers];
  }

  static addTeacher(t: Teacher) {
    this.teachers.push(t);
  }

  static updateTeacher(t: Teacher) {
    const idx = this.teachers.findIndex((teacher) => teacher.id === t.id);
    if (idx >= 0) this.teachers[idx] = t;
  }

  static deleteTeacher(id: string) {
    const isReferenced =
      this.teacherAssignments.some((t) => t.teacherId === id) ||
      this.teacherAttendance.some((ta) => ta.teacherId === id) ||
      this.studentAttendance.some((sa) => sa.markedByUserId === id);

    if (isReferenced) {
      const t = this.teachers.find((teacher) => teacher.id === id);
      if (t) t.status = 'ARCHIVED';
      return;
    }
    this.teachers = this.teachers.filter((t) => t.id !== id);
  }

  // Teacher Assignments
  static getTeacherAssignments(): TeacherAssignment[] {
    return [...this.teacherAssignments];
  }

  static addTeacherAssignment(asgn: TeacherAssignment) {
    this.teacherAssignments.push(asgn);
  }

  static updateTeacherAssignment(asgn: TeacherAssignment) {
    const idx = this.teacherAssignments.findIndex((a) => a.id === asgn.id);
    if (idx >= 0) this.teacherAssignments[idx] = asgn;
  }

  static deleteTeacherAssignment(id: string) {
    const asgn = this.teacherAssignments.find((a) => a.id === id);
    if (asgn) {
      asgn.status = 'ARCHIVED';
    }
  }

  // Students
  static getStudents(): Student[] {
    return [...this.students];
  }

  static addStudent(st: Student) {
    this.students.push(st);
  }

  static updateStudent(st: Student) {
    const idx = this.students.findIndex((s) => s.id === st.id);
    if (idx >= 0) this.students[idx] = st;
  }

  static deleteStudent(id: string) {
    const isReferenced =
      this.studentEnrollments.some((e) => e.studentId === id) ||
      this.studentAttendance.some((a) => a.studentId === id);

    if (isReferenced) {
      const st = this.students.find((s) => s.id === id);
      if (st) st.studentStatus = 'WITHDRAWN';
      return;
    }
    this.students = this.students.filter((s) => s.id !== id);
  }

  // Enrollments
  static getStudentEnrollments(): StudentEnrollment[] {
    return [...this.studentEnrollments];
  }

  static addStudentEnrollment(enr: StudentEnrollment) {
    this.studentEnrollments.push(enr);
  }

  // Parents
  static getParents(): ParentInfo[] {
    return [...this.parents];
  }

  static getStudentParentRelations(): StudentParentRelation[] {
    return [...this.studentParentRelations];
  }

  // Attendance Settings
  static getAttendanceSettings(): AttendanceSettings[] {
    return [...this.attendanceSettings];
  }

  static saveAttendanceSettings(settings: AttendanceSettings) {
    const idx = this.attendanceSettings.findIndex((s) => s.schoolId === settings.schoolId);
    if (idx >= 0) {
      this.attendanceSettings[idx] = settings;
    } else {
      this.attendanceSettings.push(settings);
    }
  }

  // Student Attendance
  static getStudentAttendance(): StudentAttendance[] {
    return [...this.studentAttendance];
  }

  static saveStudentAttendanceRecord(rec: StudentAttendance) {
    const idx = this.studentAttendance.findIndex((r) => r.id === rec.id);
    if (idx >= 0) {
      this.studentAttendance[idx] = rec;
    } else {
      this.studentAttendance.push(rec);
    }
  }

  // Teacher Attendance
  static getTeacherAttendance(): TeacherAttendance[] {
    return [...this.teacherAttendance];
  }

  static saveTeacherAttendance(rec: TeacherAttendance) {
    const idx = this.teacherAttendance.findIndex((r) => r.id === rec.id);
    if (idx >= 0) {
      this.teacherAttendance[idx] = rec;
    } else {
      this.teacherAttendance.push(rec);
    }
  }

  // Calendar Events
  static getCalendarEvents(): CalendarEvent[] {
    return [...this.calendarEvents];
  }

  static addCalendarEvent(evt: CalendarEvent) {
    this.calendarEvents.push(evt);
  }

  static deleteCalendarEvent(id: string) {
    this.calendarEvents = this.calendarEvents.filter((e) => e.id !== id);
  }

  // Correction Requests
  static getCorrectionRequests(): AttendanceCorrectionRequest[] {
    return [...this.correctionRequests];
  }

  static addCorrectionRequest(req: AttendanceCorrectionRequest) {
    this.correctionRequests.push(req);
  }

  static updateCorrectionRequest(req: AttendanceCorrectionRequest) {
    const idx = this.correctionRequests.findIndex((r) => r.id === req.id);
    if (idx >= 0) this.correctionRequests[idx] = req;
  }

  // --------------------------------------------------------------------------
  // MODULE 5: EXAMINATION, MARKS, REPORT CARDS & GRADING
  // --------------------------------------------------------------------------

  // Grading Schemes
  static getGradingSchemes(): GradingScheme[] {
    return [...this.gradingSchemes];
  }

  static addGradingScheme(scheme: GradingScheme) {
    this.gradingSchemes.push(scheme);
  }

  static updateGradingScheme(scheme: GradingScheme) {
    const idx = this.gradingSchemes.findIndex((s) => s.id === scheme.id);
    if (idx >= 0) this.gradingSchemes[idx] = scheme;
  }

  static deleteGradingScheme(id: string) {
    // Check if referenced by any exam
    const isReferenced = this.exams.some((e) => e.gradingSchemeId === id);
    if (isReferenced) {
      throw new Error('Cannot delete grading scheme referenced by existing historical exams.');
    }
    this.gradingSchemes = this.gradingSchemes.filter((s) => s.id !== id);
  }

  // Exams
  static getExams(): Exam[] {
    return [...this.exams];
  }

  static addExam(exam: Exam) {
    this.exams.push(exam);
  }

  static updateExam(exam: Exam) {
    const idx = this.exams.findIndex((e) => e.id === exam.id);
    if (idx >= 0) this.exams[idx] = exam;
  }

  static archiveExam(id: string) {
    const exam = this.exams.find((e) => e.id === id);
    if (exam) {
      exam.status = 'ARCHIVED';
      exam.updatedAt = new Date().toISOString();
    }
  }

  static deleteExam(id: string) {
    const isReferenced =
      this.examMarks.some((m) => m.examId === id) ||
      this.reportCards.some((r) => r.examId === id) ||
      this.examSchedules.some((s) => s.examId === id && s.status === 'COMPLETED');

    if (isReferenced) {
      // Historical references exist -> ARCHIVE ONLY, never hard delete
      this.archiveExam(id);
      return;
    }
    this.exams = this.exams.filter((e) => e.id !== id);
  }

  // Exam Schedules
  static getExamSchedules(): ExamSchedule[] {
    return [...this.examSchedules];
  }

  static addExamSchedule(schedule: ExamSchedule) {
    this.examSchedules.push(schedule);
  }

  static updateExamSchedule(schedule: ExamSchedule) {
    const idx = this.examSchedules.findIndex((s) => s.id === schedule.id);
    if (idx >= 0) this.examSchedules[idx] = schedule;
  }

  static deleteExamSchedule(id: string) {
    const isReferenced = this.examMarks.some((m) => m.examScheduleId === id);
    if (isReferenced) {
      const schedule = this.examSchedules.find((s) => s.id === id);
      if (schedule) schedule.status = 'ARCHIVED';
      return;
    }
    this.examSchedules = this.examSchedules.filter((s) => s.id !== id);
  }

  // Exam Marks
  static getExamMarks(): ExamMark[] {
    return [...this.examMarks];
  }

  static addExamMark(mark: ExamMark) {
    this.examMarks.push(mark);
  }

  static saveExamMarksBatch(marks: ExamMark[]) {
    for (const m of marks) {
      const idx = this.examMarks.findIndex((existing) => existing.id === m.id);
      if (idx >= 0) {
        this.examMarks[idx] = m;
      } else {
        this.examMarks.push(m);
      }
    }
  }

  static updateExamMark(mark: ExamMark) {
    const idx = this.examMarks.findIndex((m) => m.id === mark.id);
    if (idx >= 0) this.examMarks[idx] = mark;
  }

  static voidExamMark(id: string) {
    const mark = this.examMarks.find((m) => m.id === id);
    if (mark) {
      mark.status = 'VOID';
      mark.updatedAt = new Date().toISOString();
    }
  }

  // Mark Correction Requests
  static getMarkCorrectionRequests(): MarkCorrectionRequest[] {
    return [...this.markCorrections];
  }

  static addMarkCorrectionRequest(req: MarkCorrectionRequest) {
    this.markCorrections.push(req);
  }

  static updateMarkCorrectionRequest(req: MarkCorrectionRequest) {
    const idx = this.markCorrections.findIndex((r) => r.id === req.id);
    if (idx >= 0) this.markCorrections[idx] = req;
  }

  // Report Card Snapshots
  static getReportCards(): ReportCardSnapshot[] {
    return [...this.reportCards];
  }

  static addReportCard(rc: ReportCardSnapshot) {
    this.reportCards.push(rc);
  }

  static saveReportCardsBatch(cards: ReportCardSnapshot[]) {
    for (const card of cards) {
      const idx = this.reportCards.findIndex((existing) => existing.id === card.id);
      if (idx >= 0) {
        this.reportCards[idx] = card;
      } else {
        this.reportCards.push(card);
      }
    }
  }

  static updateReportCard(rc: ReportCardSnapshot) {
    const idx = this.reportCards.findIndex((c) => c.id === rc.id);
    if (idx >= 0) this.reportCards[idx] = rc;
  }

  // ----------------------------------------------------
  // Module 6: Financial Subsystem Mock Collections
  // ----------------------------------------------------

  // 17. Fee Categories
  private static feeCategories: FeeCategory[] = [
    {
      id: 'fc_greenwood_tuition',
      schoolId: 'school_greenwood_01',
      name: 'Tuition & Core Instruction',
      code: 'TUIT',
      description: 'Standard academic curriculum and classroom instruction',
      categoryType: 'TUITION',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_admission',
      schoolId: 'school_greenwood_01',
      name: 'Annual Admission & Registration',
      code: 'ADMN',
      description: 'Enrollment processing, student records and identity setup',
      categoryType: 'ADMISSION',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_lab',
      schoolId: 'school_greenwood_01',
      name: 'Science & Computing Laboratories',
      code: 'LAB',
      description: 'Practical lab equipment, consumables, and software licensing',
      categoryType: 'LAB',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_library',
      schoolId: 'school_greenwood_01',
      name: 'Digital & Print Library Access',
      code: 'LIB',
      description: 'Library database subscriptions, physical archives, and research databases',
      categoryType: 'LIBRARY',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_sports',
      schoolId: 'school_greenwood_01',
      name: 'Athletics & Physical Education',
      code: 'SPORTS',
      description: 'Gymnasium upkeep, inter-school tournament transport and sports kit',
      categoryType: 'SPORTS',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_transport',
      schoolId: 'school_greenwood_01',
      name: 'Campus Transit & Bus Route',
      code: 'TRNSP',
      description: 'Optional GPS-tracked bus transit coverage',
      categoryType: 'TRANSPORT',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fc_greenwood_exam',
      schoolId: 'school_greenwood_01',
      name: 'Term Examination & Evaluation',
      code: 'EXAM',
      description: 'Secure paper printing, evaluation moderation and report production',
      categoryType: 'EXAM',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Isolated Category for Oakridge to test tenant isolation
    {
      id: 'fc_oakridge_tuition',
      schoolId: 'school_oakridge_02',
      name: 'Oakridge STEM Comprehensive Tuition',
      code: 'STEM-TUIT',
      description: 'High school STEM robotics and advanced curriculum',
      categoryType: 'TUITION',
      status: 'ACTIVE',
      createdAt: '2026-06-01T08:00:00Z',
      updatedAt: '2026-06-01T08:00:00Z',
      createdBy: 'user_oakridge_admin',
      updatedBy: 'user_oakridge_admin',
    },
  ];

  // 18. Fee Structures
  private static feeStructures: FeeStructure[] = [
    {
      id: 'fs_greenwood_g10_2026',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Grade 10 Standard Annual Structure (2026-2027)',
      classId: 'class_greenwood_g10',
      applicableTo: 'ALL',
      status: 'ACTIVE',
      createdAt: '2026-06-15T08:00:00Z',
      updatedAt: '2026-06-15T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    {
      id: 'fs_greenwood_g11_2026',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      name: 'Grade 11 Senior High Structure (2026-2027)',
      classId: 'class_greenwood_g11',
      applicableTo: 'ALL',
      status: 'ACTIVE',
      createdAt: '2026-06-15T08:00:00Z',
      updatedAt: '2026-06-15T08:00:00Z',
      createdBy: 'user_greenwood_admin',
      updatedBy: 'user_greenwood_admin',
    },
    // Oakridge structure for isolation
    {
      id: 'fs_oakridge_g10_2026',
      schoolId: 'school_oakridge_02',
      academicYearId: 'ay_greenwood_2026',
      name: 'Oakridge STEM Grade 10 Cohort',
      classId: 'class_greenwood_g10',
      applicableTo: 'ALL',
      status: 'ACTIVE',
      createdAt: '2026-06-15T08:00:00Z',
      updatedAt: '2026-06-15T08:00:00Z',
      createdBy: 'user_oakridge_admin',
      updatedBy: 'user_oakridge_admin',
    },
  ];

  // 19. Fee Components
  private static feeComponents: FeeComponent[] = [
    {
      id: 'comp_g10_tuit',
      schoolId: 'school_greenwood_01',
      feeStructureId: 'fs_greenwood_g10_2026',
      feeCategoryId: 'fc_greenwood_tuition',
      name: 'Quarterly Tuition Charge',
      amount: 1000,
      frequency: 'QUARTERLY',
      dueDay: 10,
      isMandatory: true,
      allowPartialPayment: true,
      sequence: 1,
      status: 'ACTIVE',
    },
    {
      id: 'comp_g10_admn',
      schoolId: 'school_greenwood_01',
      feeStructureId: 'fs_greenwood_g10_2026',
      feeCategoryId: 'fc_greenwood_admission',
      name: 'Annual Registration Fee',
      amount: 250,
      frequency: 'ONE_TIME',
      dueDay: 1,
      isMandatory: true,
      allowPartialPayment: false,
      sequence: 2,
      status: 'ACTIVE',
    },
    {
      id: 'comp_g10_lab',
      schoolId: 'school_greenwood_01',
      feeStructureId: 'fs_greenwood_g10_2026',
      feeCategoryId: 'fc_greenwood_lab',
      name: 'Physics & Computer Lab Fee',
      amount: 150,
      frequency: 'ANNUAL',
      dueDay: 15,
      isMandatory: true,
      allowPartialPayment: true,
      sequence: 3,
      status: 'ACTIVE',
    },
    {
      id: 'comp_g10_lib',
      schoolId: 'school_greenwood_01',
      feeStructureId: 'fs_greenwood_g10_2026',
      feeCategoryId: 'fc_greenwood_library',
      name: 'Digital Library & Research License',
      amount: 100,
      frequency: 'ANNUAL',
      dueDay: 15,
      isMandatory: true,
      allowPartialPayment: true,
      sequence: 4,
      status: 'ACTIVE',
    },
    {
      id: 'comp_g10_trnsp',
      schoolId: 'school_greenwood_01',
      feeStructureId: 'fs_greenwood_g10_2026',
      feeCategoryId: 'fc_greenwood_transport',
      name: 'Optional Campus Transit',
      amount: 200,
      frequency: 'MONTHLY',
      dueDay: 5,
      isMandatory: false,
      allowPartialPayment: true,
      sequence: 5,
      status: 'ACTIVE',
    },
  ];

  // 20. Student Fee Accounts (Assignments)
  private static studentFeeAccounts: StudentFeeAccount[] = [
    {
      id: 'sfa_lucas_2026',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      feeStructureId: 'fs_greenwood_g10_2026',
      optedComponents: ['comp_g10_tuit', 'comp_g10_admn', 'comp_g10_lab', 'comp_g10_lib'],
      scholarshipId: 'sch_greenwood_001',
      status: 'ACTIVE',
      assignedAt: '2026-07-01T08:00:00Z',
      assignedBy: 'user_greenwood_admin',
    },
    {
      id: 'sfa_sophia_2026',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_002',
      academicYearId: 'ay_greenwood_2026',
      feeStructureId: 'fs_greenwood_g10_2026',
      optedComponents: ['comp_g10_tuit', 'comp_g10_admn', 'comp_g10_lab', 'comp_g10_lib', 'comp_g10_trnsp'],
      status: 'ACTIVE',
      assignedAt: '2026-07-01T08:00:00Z',
      assignedBy: 'user_greenwood_admin',
    },
    {
      id: 'sfa_liam_2026',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_003',
      academicYearId: 'ay_greenwood_2026',
      feeStructureId: 'fs_greenwood_g10_2026',
      optedComponents: ['comp_g10_tuit', 'comp_g10_admn', 'comp_g10_lab', 'comp_g10_lib'],
      status: 'ACTIVE',
      assignedAt: '2026-07-01T08:00:00Z',
      assignedBy: 'user_greenwood_admin',
    },
  ];

  // 21. Invoices
  private static invoices: Invoice[] = [
    {
      id: 'inv_greenwood_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceNumber: 'INV-2026-0001',
      title: 'Term 1 Tuition & Registration Dues',
      issueDate: '2026-08-01',
      dueDate: '2026-08-15',
      status: 'PAID',
      subtotal: 1500,
      discountAmount: 200,
      lateFeeAmount: 0,
      taxAmount: 0,
      totalAmount: 1300,
      paidAmount: 1300,
      balanceAmount: 0,
      currency: 'USD',
      currencySymbol: '$',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      notes: 'Includes STEM Merit Scholarship offset of $200',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-10T14:30:00Z',
    },
    {
      id: 'inv_greenwood_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceNumber: 'INV-2026-0002',
      title: 'Term 2 Academic & Laboratory Dues',
      issueDate: '2026-08-15',
      dueDate: '2026-09-15',
      status: 'PARTIALLY_PAID',
      subtotal: 1400,
      discountAmount: 100,
      lateFeeAmount: 0,
      taxAmount: 0,
      totalAmount: 1300,
      paidAmount: 500,
      balanceAmount: 800,
      currency: 'USD',
      currencySymbol: '$',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      notes: 'First installment received via bank wire. Balance due Sept 15.',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-20T11:00:00Z',
    },
    {
      id: 'inv_greenwood_maya_01',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_006',
      academicYearId: 'ay_greenwood_2026',
      invoiceNumber: 'INV-2026-0048',
      title: 'Grade 9 Fall Term Tuition & Academic Activity Fee',
      issueDate: '2026-08-15',
      dueDate: '2026-09-20',
      status: 'ISSUED',
      subtotal: 950,
      discountAmount: 0,
      lateFeeAmount: 0,
      taxAmount: 0,
      totalAmount: 950,
      paidAmount: 0,
      balanceAmount: 950,
      currency: 'USD',
      currencySymbol: '$',
      studentNameSnapshot: 'Maya Vance',
      admissionNumberSnapshot: 'ADM-2026-0048',
      classNameSnapshot: 'Grade 9',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      notes: 'Standard Grade 9 Fall session tuition charge.',
      createdAt: '2026-08-15T08:00:00Z',
      updatedAt: '2026-08-15T08:00:00Z',
    },
    {
      id: 'inv_greenwood_003',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_002',
      academicYearId: 'ay_greenwood_2026',
      invoiceNumber: 'INV-2026-0003',
      title: 'Term 1 Comprehensive Instruction & Transit',
      issueDate: '2026-08-01',
      dueDate: '2026-08-10',
      status: 'OVERDUE',
      subtotal: 1650,
      discountAmount: 0,
      lateFeeAmount: 50,
      taxAmount: 0,
      totalAmount: 1700,
      paidAmount: 0,
      balanceAmount: 1700,
      currency: 'USD',
      currencySymbol: '$',
      studentNameSnapshot: 'Sophia Martinez',
      admissionNumberSnapshot: 'ADM-2026-0043',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      notes: 'Late fee applied after 5-day grace period expired.',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-16T08:00:00Z',
    },
    // Oakridge invoice for isolation testing
    {
      id: 'inv_oakridge_001',
      schoolId: 'school_oakridge_02',
      studentId: 'stu_oakridge_999',
      academicYearId: 'ay_greenwood_2026',
      invoiceNumber: 'INV-OSH-001',
      title: 'Term 1 STEM Tuition',
      issueDate: '2026-08-01',
      dueDate: '2026-08-25',
      status: 'ISSUED',
      subtotal: 45000,
      discountAmount: 0,
      lateFeeAmount: 0,
      taxAmount: 0,
      totalAmount: 45000,
      paidAmount: 0,
      balanceAmount: 45000,
      currency: 'INR',
      currencySymbol: '₹',
      studentNameSnapshot: 'Rahul Sharma',
      admissionNumberSnapshot: 'ADM-OSH-01',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Oakridge STEM High School',
      createdAt: '2026-08-01T08:00:00Z',
      updatedAt: '2026-08-01T08:00:00Z',
    },
  ];

  // 22. Invoice Line Items
  private static invoiceLineItems: InvoiceLineItem[] = [
    {
      id: 'item_inv1_1',
      schoolId: 'school_greenwood_01',
      invoiceId: 'inv_greenwood_001',
      studentId: 'stu_greenwood_001',
      feeCategoryId: 'fc_greenwood_tuition',
      feeCategoryNameSnapshot: 'Tuition & Core Instruction',
      description: 'Term 1 Core Academic Instruction',
      quantity: 1,
      unitAmount: 1000,
      discountAmount: 200,
      taxAmount: 0,
      totalAmount: 800,
    },
    {
      id: 'item_inv1_2',
      schoolId: 'school_greenwood_01',
      invoiceId: 'inv_greenwood_001',
      studentId: 'stu_greenwood_001',
      feeCategoryId: 'fc_greenwood_admission',
      feeCategoryNameSnapshot: 'Annual Admission & Registration',
      description: 'One-Time Annual Matriculation Fee',
      quantity: 1,
      unitAmount: 250,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: 250,
    },
    {
      id: 'item_inv1_3',
      schoolId: 'school_greenwood_01',
      invoiceId: 'inv_greenwood_001',
      studentId: 'stu_greenwood_001',
      feeCategoryId: 'fc_greenwood_lab',
      feeCategoryNameSnapshot: 'Science & Computing Laboratories',
      description: 'Practical Lab Facilities & Software Tools',
      quantity: 1,
      unitAmount: 150,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: 150,
    },
    {
      id: 'item_inv1_4',
      schoolId: 'school_greenwood_01',
      invoiceId: 'inv_greenwood_001',
      studentId: 'stu_greenwood_001',
      feeCategoryId: 'fc_greenwood_library',
      feeCategoryNameSnapshot: 'Digital & Print Library Access',
      description: 'Library Archival & Research Portal Access',
      quantity: 1,
      unitAmount: 100,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: 100,
    },
  ];

  // 23. Discounts
  private static discounts: Discount[] = [
    {
      id: 'disc_greenwood_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_002',
      type: 'MERIT',
      value: 100,
      reason: 'Academic Excellence in Term 1 evaluation',
      approvedBy: 'user_greenwood_admin',
      createdAt: '2026-08-15T08:00:00Z',
    },
  ];

  // 24. Scholarships
  private static scholarships: Scholarship[] = [
    {
      id: 'sch_greenwood_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      name: 'Presidential STEM Merit Scholarship',
      type: 'FIXED_AMOUNT',
      value: 200,
      startDate: '2026-08-01',
      endDate: '2027-06-30',
      approvedBy: 'user_greenwood_admin',
      reason: 'Top 1% score in Regional Mathematics Olympiad',
      status: 'ACTIVE',
      createdAt: '2026-07-20T08:00:00Z',
      updatedAt: '2026-07-20T08:00:00Z',
    },
  ];

  // 25. Installments
  private static installments: Installment[] = [
    {
      id: 'inst_inv2_1',
      invoiceId: 'inv_greenwood_002',
      installmentNumber: 1,
      dueDate: '2026-08-20',
      amount: 500,
      paidAmount: 500,
      status: 'PAID',
    },
    {
      id: 'inst_inv2_2',
      invoiceId: 'inv_greenwood_002',
      installmentNumber: 2,
      dueDate: '2026-09-15',
      amount: 800,
      paidAmount: 0,
      status: 'PENDING',
    },
  ];

  // 26. Payment Transactions
  private static paymentTransactions: PaymentTransaction[] = [
    {
      id: 'pay_greenwood_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      invoiceId: 'inv_greenwood_001',
      paymentReference: 'PAY-2026-0001',
      gatewayTransactionId: 'gw_sbx_984124982',
      gatewayOrderId: 'order_sbx_8841',
      amount: 1300,
      currency: 'USD',
      paymentMethod: 'ONLINE_GATEWAY',
      status: 'SUCCESS',
      initiatedAt: '2026-08-10T14:25:00Z',
      verifiedAt: '2026-08-10T14:30:00Z',
      idempotencyKey: 'idemp_sbx_pay_001',
      createdAt: '2026-08-10T14:25:00Z',
      updatedAt: '2026-08-10T14:30:00Z',
    },
    {
      id: 'pay_greenwood_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      invoiceId: 'inv_greenwood_002',
      paymentReference: 'PAY-2026-0002',
      amount: 500,
      currency: 'USD',
      paymentMethod: 'BANK_TRANSFER',
      status: 'SUCCESS',
      initiatedAt: '2026-08-20T10:45:00Z',
      verifiedAt: '2026-08-20T11:00:00Z',
      receivedBy: 'user_accountant_greenwood',
      chequeOrRefNumber: 'WIRE-US-948102',
      offlineNotes: 'Official bank wire deposit confirmed at Bursar counter.',
      createdAt: '2026-08-20T10:45:00Z',
      updatedAt: '2026-08-20T11:00:00Z',
    },
  ];

  // 27. Authoritative Financial Ledger Entries (Append-Only)
  private static feeLedgerEntries: FeeLedgerEntry[] = [
    // Lucas Vance - Invoice 1
    {
      id: 'ledg_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_001',
      entryType: 'CHARGE',
      amount: 1500,
      direction: 'DEBIT',
      description: 'Term 1 Tuition & Registration Charge (INV-2026-0001)',
      referenceId: 'inv_greenwood_001',
      createdAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
    },
    {
      id: 'ledg_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_001',
      entryType: 'SCHOLARSHIP',
      amount: 200,
      direction: 'CREDIT',
      description: 'Presidential STEM Merit Scholarship Applied',
      referenceId: 'sch_greenwood_001',
      createdAt: '2026-08-01T08:05:00Z',
      createdBy: 'user_greenwood_admin',
    },
    {
      id: 'ledg_003',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_001',
      paymentId: 'pay_greenwood_001',
      entryType: 'PAYMENT',
      amount: 1300,
      direction: 'CREDIT',
      description: 'Online Verified Payment (PAY-2026-0001)',
      referenceId: 'pay_greenwood_001',
      createdAt: '2026-08-10T14:30:00Z',
      createdBy: 'system_gateway',
    },
    // Lucas Vance - Invoice 2
    {
      id: 'ledg_004',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_002',
      entryType: 'CHARGE',
      amount: 1400,
      direction: 'DEBIT',
      description: 'Term 2 Academic & Lab Charge (INV-2026-0002)',
      referenceId: 'inv_greenwood_002',
      createdAt: '2026-08-15T08:00:00Z',
      createdBy: 'user_greenwood_admin',
    },
    {
      id: 'ledg_005',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_002',
      entryType: 'DISCOUNT',
      amount: 100,
      direction: 'CREDIT',
      description: 'Approved Merit Discount (Term 1 Honors)',
      referenceId: 'disc_greenwood_001',
      createdAt: '2026-08-15T08:05:00Z',
      createdBy: 'user_greenwood_admin',
    },
    {
      id: 'ledg_006',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_002',
      paymentId: 'pay_greenwood_002',
      entryType: 'PAYMENT',
      amount: 500,
      direction: 'CREDIT',
      description: 'Bursar Bank Wire Receipt (PAY-2026-0002)',
      referenceId: 'pay_greenwood_002',
      createdAt: '2026-08-20T11:00:00Z',
      createdBy: 'user_accountant_greenwood',
    },
    // Sophia Martinez - Invoice 3
    {
      id: 'ledg_007',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_002',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_003',
      entryType: 'CHARGE',
      amount: 1650,
      direction: 'DEBIT',
      description: 'Term 1 Instruction & Transit Charge (INV-2026-0003)',
      referenceId: 'inv_greenwood_003',
      createdAt: '2026-08-01T08:00:00Z',
      createdBy: 'user_greenwood_admin',
    },
    {
      id: 'ledg_008',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_002',
      academicYearId: 'ay_greenwood_2026',
      invoiceId: 'inv_greenwood_003',
      entryType: 'LATE_FEE',
      amount: 50,
      direction: 'DEBIT',
      description: 'Grace Period Expired Late Penalty (10 Days @ $5/day)',
      referenceId: 'pol_greenwood_001',
      createdAt: '2026-08-16T08:00:00Z',
      createdBy: 'system_cron',
    },
  ];

  // 28. Receipts (Immutable with permanent snapshots)
  private static receipts: Receipt[] = [
    {
      id: 'rec_greenwood_001',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      invoiceId: 'inv_greenwood_001',
      paymentId: 'pay_greenwood_001',
      receiptNumber: 'REC-2026-0001',
      receiptDate: '2026-08-10',
      amount: 1300,
      currency: 'USD',
      currencySymbol: '$',
      paymentMethod: 'ONLINE_GATEWAY',
      transactionReference: 'PAY-2026-0001',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      schoolLogoUrlSnapshot: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      schoolAddressSnapshot: '742 Evergreen Terrace, Springfield, Oregon 97477',
      schoolPhoneSnapshot: '+1 (555) 382-9011',
      schoolEmailSnapshot: 'bursar@greenwood.edu',
      feeItemsSnapshot: [
        { categoryName: 'Tuition & Core Instruction', amount: 800, description: 'Net of $200 STEM Scholarship' },
        { categoryName: 'Annual Admission & Registration', amount: 250, description: 'One-Time Matriculation' },
        { categoryName: 'Science & Computing Laboratories', amount: 150 },
        { categoryName: 'Digital & Print Library Access', amount: 100 },
      ],
      generatedAt: '2026-08-10T14:30:00Z',
      generatedBy: 'system_gateway',
    },
    {
      id: 'rec_greenwood_002',
      schoolId: 'school_greenwood_01',
      studentId: 'stu_greenwood_001',
      invoiceId: 'inv_greenwood_002',
      paymentId: 'pay_greenwood_002',
      receiptNumber: 'REC-2026-0002',
      receiptDate: '2026-08-20',
      amount: 500,
      currency: 'USD',
      currencySymbol: '$',
      paymentMethod: 'BANK_TRANSFER',
      transactionReference: 'PAY-2026-0002',
      studentNameSnapshot: 'Lucas Vance',
      admissionNumberSnapshot: 'ADM-2026-0042',
      classNameSnapshot: 'Grade 10',
      sectionNameSnapshot: 'Section A',
      schoolNameSnapshot: 'Greenwood International Academy',
      schoolLogoUrlSnapshot: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      schoolAddressSnapshot: '742 Evergreen Terrace, Springfield, Oregon 97477',
      schoolPhoneSnapshot: '+1 (555) 382-9011',
      schoolEmailSnapshot: 'bursar@greenwood.edu',
      feeItemsSnapshot: [
        { categoryName: 'Tuition & Core Instruction (Partial)', amount: 500, description: 'Installment 1 of 2' },
      ],
      generatedAt: '2026-08-20T11:00:00Z',
      generatedBy: 'user_accountant_greenwood',
    },
  ];

  // 29. Refund Records
  private static refundRecords: RefundRecord[] = [];

  // 30. Late Fee Policy
  private static lateFeePolicies: LateFeePolicy[] = [
    {
      id: 'pol_greenwood_001',
      schoolId: 'school_greenwood_01',
      academicYearId: 'ay_greenwood_2026',
      type: 'PER_DAY',
      value: 5,
      gracePeriodDays: 5,
      maximumCap: 100,
      isActive: true,
    },
  ];

  // 31. Financial Adjustments & Waivers
  private static financialAdjustments: FinancialAdjustment[] = [];

  // ----------------------------------------------------
  // Accessors & Mutators for Module 6
  // ----------------------------------------------------

  static getFeeCategories(): FeeCategory[] {
    return [...this.feeCategories];
  }

  static addFeeCategory(cat: FeeCategory): void {
    this.feeCategories.push(cat);
  }

  static updateFeeCategory(cat: FeeCategory): void {
    const idx = this.feeCategories.findIndex((c) => c.id === cat.id);
    if (idx >= 0) this.feeCategories[idx] = cat;
  }

  static archiveFeeCategory(id: string): void {
    const cat = this.feeCategories.find((c) => c.id === id);
    if (cat) {
      cat.status = 'ARCHIVED';
      cat.updatedAt = new Date().toISOString();
    }
  }

  static getFeeStructures(): FeeStructure[] {
    return [...this.feeStructures];
  }

  static addFeeStructure(fs: FeeStructure): void {
    this.feeStructures.push(fs);
  }

  static updateFeeStructure(fs: FeeStructure): void {
    const idx = this.feeStructures.findIndex((s) => s.id === fs.id);
    if (idx >= 0) this.feeStructures[idx] = fs;
  }

  static getFeeComponents(): FeeComponent[] {
    return [...this.feeComponents];
  }

  static addFeeComponent(fc: FeeComponent): void {
    this.feeComponents.push(fc);
  }

  static updateFeeComponent(fc: FeeComponent): void {
    const idx = this.feeComponents.findIndex((c) => c.id === fc.id);
    if (idx >= 0) this.feeComponents[idx] = fc;
  }

  static getStudentFeeAccounts(): StudentFeeAccount[] {
    return [...this.studentFeeAccounts];
  }

  static addStudentFeeAccount(sfa: StudentFeeAccount): void {
    this.studentFeeAccounts.push(sfa);
  }

  static updateStudentFeeAccount(sfa: StudentFeeAccount): void {
    const idx = this.studentFeeAccounts.findIndex((a) => a.id === sfa.id);
    if (idx >= 0) this.studentFeeAccounts[idx] = sfa;
  }

  static getInvoices(): Invoice[] {
    return [...this.invoices];
  }

  static addInvoice(inv: Invoice): void {
    this.invoices.push(inv);
  }

  static updateInvoice(inv: Invoice): void {
    const idx = this.invoices.findIndex((i) => i.id === inv.id);
    if (idx >= 0) this.invoices[idx] = inv;
  }

  static voidInvoice(id: string, reason: string, voidedBy: string): void {
    const inv = this.invoices.find((i) => i.id === id);
    if (inv) {
      inv.status = 'VOID';
      inv.voidedAt = new Date().toISOString();
      inv.voidReason = reason;
      inv.voidedBy = voidedBy;
      inv.updatedAt = new Date().toISOString();
    }
  }

  static getInvoiceLineItems(): InvoiceLineItem[] {
    return [...this.invoiceLineItems];
  }

  static addInvoiceLineItem(item: InvoiceLineItem): void {
    this.invoiceLineItems.push(item);
  }

  static addInvoiceLineItemsBatch(items: InvoiceLineItem[]): void {
    this.invoiceLineItems.push(...items);
  }

  static getDiscounts(): Discount[] {
    return [...this.discounts];
  }

  static addDiscount(disc: Discount): void {
    this.discounts.push(disc);
  }

  static getScholarships(): Scholarship[] {
    return [...this.scholarships];
  }

  static addScholarship(sch: Scholarship): void {
    this.scholarships.push(sch);
  }

  static updateScholarship(sch: Scholarship): void {
    const idx = this.scholarships.findIndex((s) => s.id === sch.id);
    if (idx >= 0) this.scholarships[idx] = sch;
  }

  static getInstallments(): Installment[] {
    return [...this.installments];
  }

  static addInstallmentsBatch(insts: Installment[]): void {
    this.installments.push(...insts);
  }

  static updateInstallment(inst: Installment): void {
    const idx = this.installments.findIndex((i) => i.id === inst.id);
    if (idx >= 0) this.installments[idx] = inst;
  }

  static getPaymentTransactions(): PaymentTransaction[] {
    return [...this.paymentTransactions];
  }

  static addPaymentTransaction(pay: PaymentTransaction): void {
    this.paymentTransactions.push(pay);
  }

  static updatePaymentTransaction(pay: PaymentTransaction): void {
    const idx = this.paymentTransactions.findIndex((p) => p.id === pay.id);
    if (idx >= 0) this.paymentTransactions[idx] = pay;
  }

  static getFeeLedgerEntries(): FeeLedgerEntry[] {
    return [...this.feeLedgerEntries];
  }

  static addFeeLedgerEntry(entry: FeeLedgerEntry): void {
    this.feeLedgerEntries.push(entry);
  }

  static getReceipts(): Receipt[] {
    return [...this.receipts];
  }

  static addReceipt(rec: Receipt): void {
    this.receipts.push(rec);
  }

  static getRefundRecords(): RefundRecord[] {
    return [...this.refundRecords];
  }

  static addRefundRecord(ref: RefundRecord): void {
    this.refundRecords.push(ref);
  }

  static updateRefundRecord(ref: RefundRecord): void {
    const idx = this.refundRecords.findIndex((r) => r.id === ref.id);
    if (idx >= 0) this.refundRecords[idx] = ref;
  }

  static getLateFeePolicies(): LateFeePolicy[] {
    return [...this.lateFeePolicies];
  }

  static addLateFeePolicy(pol: LateFeePolicy): void {
    this.lateFeePolicies.push(pol);
  }

  static updateLateFeePolicy(pol: LateFeePolicy): void {
    const idx = this.lateFeePolicies.findIndex((p) => p.id === pol.id);
    if (idx >= 0) this.lateFeePolicies[idx] = pol;
  }

  static getFinancialAdjustments(): FinancialAdjustment[] {
    return [...this.financialAdjustments];
  }

  static addFinancialAdjustment(adj: FinancialAdjustment): void {
    this.financialAdjustments.push(adj);
  }

  // Module 7: Parent-Student Links
  static getParentStudentLinks(): ParentStudentLink[] {
    return [...this.parentStudentLinks];
  }

  static addParentStudentLink(link: ParentStudentLink): void {
    this.parentStudentLinks.push(link);
  }

  static updateParentStudentLink(link: ParentStudentLink): void {
    const idx = this.parentStudentLinks.findIndex((l) => l.id === link.id);
    if (idx >= 0) this.parentStudentLinks[idx] = link;
  }

  // Module 7: School Notices
  static getSchoolNotices(): SchoolNotice[] {
    return [...this.schoolNotices];
  }

  static addSchoolNotice(notice: SchoolNotice): void {
    this.schoolNotices.push(notice);
  }

  static updateSchoolNotice(notice: SchoolNotice): void {
    const idx = this.schoolNotices.findIndex((n) => n.id === notice.id);
    if (idx >= 0) this.schoolNotices[idx] = notice;
  }

  // Module 7: Portal Notifications
  static getPortalNotifications(): PortalNotification[] {
    return [...this.portalNotifications];
  }

  static addPortalNotification(notif: PortalNotification): void {
    this.portalNotifications.push(notif);
  }

  static updatePortalNotification(notif: PortalNotification): void {
    const idx = this.portalNotifications.findIndex((n) => n.id === notif.id);
    if (idx >= 0) this.portalNotifications[idx] = notif;
  }

  // Module 7: Profile Corrections
  static getProfileCorrections(): ProfileCorrectionRequest[] {
    return [...this.profileCorrections];
  }

  static addProfileCorrection(pcr: ProfileCorrectionRequest): void {
    this.profileCorrections.push(pcr);
  }

  static updateProfileCorrection(pcr: ProfileCorrectionRequest): void {
    const idx = this.profileCorrections.findIndex((p) => p.id === pcr.id);
    if (idx >= 0) this.profileCorrections[idx] = pcr;
  }

  // Module 7: Timetable Slots
  static getTimetableSlots(): TimetableSlot[] {
    return [...this.timetableSlots];
  }

  static addTimetableSlot(slot: TimetableSlot): void {
    this.timetableSlots.push(slot);
  }

  // Module 7: Student Assignments
  static getStudentAssignments(): StudentAssignment[] {
    return [...this.studentAssignments];
  }

  static addStudentAssignment(asgn: StudentAssignment): void {
    this.studentAssignments.push(asgn);
  }

  static updateStudentAssignment(asgn: StudentAssignment): void {
    const idx = this.studentAssignments.findIndex((a) => a.id === asgn.id);
    if (idx >= 0) this.studentAssignments[idx] = asgn;
  }

  // Module 7: Official Documents
  static getOfficialDocuments(): StudentOfficialDocument[] {
    return [...this.officialDocuments];
  }

  static addOfficialDocument(doc: StudentOfficialDocument): void {
    this.officialDocuments.push(doc);
  }

  // ----------------------------------------------------
  // Module 8: Rooms
  // ----------------------------------------------------
  static getRooms(): Room[] {
    return [...this.rooms];
  }

  static addRoom(room: Room): void {
    this.rooms.push(room);
  }

  static updateRoom(room: Room): void {
    const idx = this.rooms.findIndex((r) => r.id === room.id);
    if (idx >= 0) this.rooms[idx] = room;
  }

  static deleteRoom(id: string): void {
    this.rooms = this.rooms.filter((r) => r.id !== id);
  }

  // ----------------------------------------------------
  // Module 8: Periods
  // ----------------------------------------------------
  static getPeriods(): Period[] {
    return [...this.periods];
  }

  static addPeriod(period: Period): void {
    this.periods.push(period);
  }

  static updatePeriod(period: Period): void {
    const idx = this.periods.findIndex((p) => p.id === period.id);
    if (idx >= 0) this.periods[idx] = period;
  }

  static deletePeriod(id: string): void {
    this.periods = this.periods.filter((p) => p.id !== id);
  }

  // ----------------------------------------------------
  // Module 8: Timetable Entries
  // ----------------------------------------------------
  static getTimetableEntries(): TimetableEntry[] {
    return [...this.timetableEntries];
  }

  static addTimetableEntry(entry: TimetableEntry): void {
    this.timetableEntries.push(entry);
  }

  static updateTimetableEntry(entry: TimetableEntry): void {
    const idx = this.timetableEntries.findIndex((e) => e.id === entry.id);
    if (idx >= 0) this.timetableEntries[idx] = entry;
  }

  static deleteTimetableEntry(id: string): void {
    this.timetableEntries = this.timetableEntries.filter((e) => e.id !== id);
  }

  // ----------------------------------------------------
  // Module 8: Substitute Assignments
  // ----------------------------------------------------
  static getSubstituteAssignments(): SubstituteAssignment[] {
    return [...this.substituteAssignments];
  }

  static addSubstituteAssignment(sub: SubstituteAssignment): void {
    this.substituteAssignments.push(sub);
  }

  static updateSubstituteAssignment(sub: SubstituteAssignment): void {
    const idx = this.substituteAssignments.findIndex((s) => s.id === sub.id);
    if (idx >= 0) this.substituteAssignments[idx] = sub;
  }

  // ----------------------------------------------------
  // Module 8: Assignments
  // ----------------------------------------------------
  static getAssignments(): Assignment[] {
    return [...this.assignments];
  }

  static addAssignment(asgn: Assignment): void {
    this.assignments.push(asgn);
  }

  static updateAssignment(asgn: Assignment): void {
    const idx = this.assignments.findIndex((a) => a.id === asgn.id);
    if (idx >= 0) this.assignments[idx] = asgn;
  }

  static deleteAssignment(id: string): void {
    this.assignments = this.assignments.filter((a) => a.id !== id);
  }

  // ----------------------------------------------------
  // Module 8: Student Assignment Submissions
  // ----------------------------------------------------
  static getAssignmentSubmissions(): StudentAssignmentSubmission[] {
    return [...this.assignmentSubmissions];
  }

  static addAssignmentSubmission(sub: StudentAssignmentSubmission): void {
    this.assignmentSubmissions.push(sub);
  }

  static updateAssignmentSubmission(sub: StudentAssignmentSubmission): void {
    const idx = this.assignmentSubmissions.findIndex((s) => s.id === sub.id);
    if (idx >= 0) this.assignmentSubmissions[idx] = sub;
  }

  // ----------------------------------------------------
  // Module 8: Centralized Notifications
  // ----------------------------------------------------
  static getAppNotifications(): AppNotification[] {
    return [...this.appNotifications];
  }

  static addAppNotification(notif: AppNotification): void {
    this.appNotifications.unshift(notif); // latest first
  }

  static updateAppNotification(notif: AppNotification): void {
    const idx = this.appNotifications.findIndex((n) => n.id === notif.id);
    if (idx >= 0) this.appNotifications[idx] = notif;
  }

  static markNotificationAsRead(id: string): void {
    const notif = this.appNotifications.find((n) => n.id === id);
    if (notif) {
      notif.status = 'READ';
      notif.readAt = new Date().toISOString();
    }
  }

  static markAllNotificationsAsRead(userId: string): void {
    const now = new Date().toISOString();
    this.appNotifications.forEach((n) => {
      if (n.recipientUserId === userId && n.status === 'UNREAD') {
        n.status = 'READ';
        n.readAt = now;
      }
    });
  }

  // ----------------------------------------------------
  // Module 8: Notification Preferences
  // ----------------------------------------------------
  static getNotificationPreferences(): NotificationPreference[] {
    return [...this.notificationPreferences];
  }

  static getNotificationPreferenceForUser(schoolId: string, userId: string): NotificationPreference {
    const existing = this.notificationPreferences.find(
      (p) => p.schoolId === schoolId && p.userId === userId
    );
    if (existing) return { ...existing };
    // Return default preferences
    return {
      id: `pref_${userId}`,
      schoolId,
      userId,
      channels: { inApp: true, email: true, sms: false, whatsapp: false, push: true },
      categories: { attendance: true, assignments: true, exams: true, fees: true, notices: true, events: true },
      updatedAt: new Date().toISOString(),
    };
  }

  static updateNotificationPreference(pref: NotificationPreference): void {
    const idx = this.notificationPreferences.findIndex(
      (p) => p.schoolId === pref.schoolId && p.userId === pref.userId
    );
    if (idx >= 0) {
      this.notificationPreferences[idx] = pref;
    } else {
      this.notificationPreferences.push(pref);
    }
  }

  // ----------------------------------------------------
  // Module 9: Public Website & CMS Data Collections
  // ----------------------------------------------------
  private static websiteConfigs: SchoolWebsiteConfig[] = [...initialWebsiteConfigs];
  private static facilities: Facility[] = [...initialFacilities];
  private static galleryAlbums: GalleryAlbum[] = [...initialGalleryAlbums];
  private static galleryMedia: GalleryMedia[] = [...initialGalleryMedia];
  private static schoolEvents: SchoolEvent[] = [...initialSchoolEvents];
  private static schoolNews: SchoolNews[] = [...initialSchoolNews];
  private static schoolAchievements: SchoolAchievement[] = [...initialSchoolAchievements];
  private static schoolVlogs: SchoolVlog[] = [...initialSchoolVlogs];
  private static schoolFaqs: SchoolFaq[] = [...initialSchoolFaqs];
  private static schoolDownloads: SchoolDownload[] = [...initialSchoolDownloads];
  private static schoolDomains: SchoolDomain[] = [...initialSchoolDomains];
  private static publicInquiries: PublicInquiry[] = [...initialPublicInquiries];
  private static teacherPublicProfiles: TeacherPublicProfile[] = [...initialTeacherPublicProfiles];
  private static contentVersions: ContentVersion[] = [...initialContentVersions];

  // 1. Website Configs
  static getWebsiteConfig(schoolId: string): SchoolWebsiteConfig | undefined {
    return this.websiteConfigs.find((c) => c.schoolId === schoolId);
  }

  static saveWebsiteConfig(config: SchoolWebsiteConfig): void {
    const idx = this.websiteConfigs.findIndex((c) => c.schoolId === config.schoolId);
    if (idx >= 0) {
      this.websiteConfigs[idx] = config;
    } else {
      this.websiteConfigs.push(config);
    }
  }

  static createDefaultWebsiteConfig(school: School): SchoolWebsiteConfig {
    const newConfig: SchoolWebsiteConfig = {
      id: `webcfg_${school.id}`,
      schoolId: school.id,
      siteTitle: school.name,
      tagline: 'Empowering Knowledge, Character, and Community',
      description: `${school.name} is a premier educational institution providing world-class academic programs and character building.`,
      logoUrl: school.logoUrl || 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=128&auto=format&fit=crop&q=60',
      heroBannerUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80',
      primaryColor: '#1d4ed8',
      secondaryColor: '#0f172a',
      accentColor: '#f59e0b',
      fontFamily: 'Plus Jakarta Sans',
      theme: 'MODERN',
      headerStyle: 'STICKY',
      footerStyle: 'EXPANDED',
      showHero: true,
      showWelcome: true,
      showStats: true,
      showAbout: true,
      showAcademics: true,
      showFaculty: true,
      showFacilities: true,
      showAchievements: true,
      showGallery: true,
      showEvents: true,
      showNews: true,
      showNotices: true,
      showStudentLife: true,
      showVlogs: true,
      showTestimonials: true,
      showAdmissions: true,
      showDownloads: true,
      showFaq: true,
      showContact: true,
      heroTitle: `Welcome to ${school.name}`,
      heroSubtitle: `Cultivating excellence, innovation, and character in a vibrant learning community.`,
      heroCtaText: 'Apply for Admission',
      heroCtaLink: `/school/${school.slug}/admissions`,
      heroSecondaryCtaText: 'Explore Campus',
      heroSecondaryCtaLink: `/school/${school.slug}/facilities`,
      aboutSummary: `${school.name} provides a nurturing and rigorous environment for students to excel academically and socially.`,
      mission: `To provide transformative education that empowers students to reach their highest potential.`,
      vision: `To lead as an exemplary center for academic rigor and character excellence.`,
      values: [
        { id: 'v1', title: 'Excellence', description: 'Striving for highest quality in all pursuits.' },
        { id: 'v2', title: 'Integrity', description: 'Upholding honesty and ethical conduct.' },
      ],
      principalName: 'School Leadership',
      principalTitle: 'Principal',
      principalMessage: `We welcome you to explore the myriad opportunities at ${school.name}.`,
      stats: [
        { id: 's1', label: 'Students', value: `${school.currentStudentCount}+` },
        { id: 's2', label: 'Faculty', value: '45+' },
      ],
      testimonials: [],
      studentLifeItems: [],
      admissionConfig: {
        isAdmissionOpen: true,
        academicYear: '2026-2027',
        eligibility: 'Open to eligible candidates meeting entrance criteria.',
        ageCriteria: 'As per board norms.',
        applicationProcess: 'Submit online inquiry and schedule assessment.',
        importantDates: [],
        requiredDocuments: ['Birth Certificate', 'Previous Transcripts'],
        feeOverviewNote: 'Transparent published fee structures.',
        contactEmail: school.email,
        contactPhone: school.phone,
      },
      contactConfig: {
        address: school.address,
        city: school.city,
        state: school.state,
        country: school.country,
        postalCode: school.postalCode,
        phone: school.phone,
        email: school.email,
        officeHours: 'Monday to Friday, 8:00 AM - 4:00 PM',
      },
      socialLinks: {},
      homepageSectionsOrder: [
        'hero',
        'welcome',
        'stats',
        'about',
        'academics',
        'facilities',
        'principal',
        'achievements',
        'news',
        'events',
        'gallery',
        'admissions_cta',
        'faq',
        'contact',
      ],
      seoTitle: `${school.name} | Official Website`,
      seoDescription: `Official portal for ${school.name}, offering comprehensive educational programs and admissions.`,
      seoKeywords: [school.name, 'School Website', 'Admissions'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.websiteConfigs.push(newConfig);
    return newConfig;
  }

  // 2. Facilities
  static getFacilities(): Facility[] {
    return [...this.facilities];
  }

  static addFacility(facility: Facility): void {
    this.facilities.push(facility);
  }

  static updateFacility(facility: Facility): void {
    const idx = this.facilities.findIndex((f) => f.id === facility.id && f.schoolId === facility.schoolId);
    if (idx >= 0) this.facilities[idx] = facility;
  }

  static deleteFacility(schoolId: string, id: string): void {
    this.facilities = this.facilities.filter((f) => !(f.id === id && f.schoolId === schoolId));
  }

  // 3. Gallery
  static getGalleryAlbums(): GalleryAlbum[] {
    return [...this.galleryAlbums];
  }

  static addGalleryAlbum(album: GalleryAlbum): void {
    this.galleryAlbums.push(album);
  }

  static updateGalleryAlbum(album: GalleryAlbum): void {
    const idx = this.galleryAlbums.findIndex((a) => a.id === album.id && a.schoolId === album.schoolId);
    if (idx >= 0) this.galleryAlbums[idx] = album;
  }

  static deleteGalleryAlbum(schoolId: string, id: string): void {
    this.galleryAlbums = this.galleryAlbums.filter((a) => !(a.id === id && a.schoolId === schoolId));
    this.galleryMedia = this.galleryMedia.filter((m) => !(m.albumId === id && m.schoolId === schoolId));
  }

  static getGalleryMedia(): GalleryMedia[] {
    return [...this.galleryMedia];
  }

  static addGalleryMedia(media: GalleryMedia): void {
    this.galleryMedia.push(media);
  }

  static deleteGalleryMedia(schoolId: string, id: string): void {
    this.galleryMedia = this.galleryMedia.filter((m) => !(m.id === id && m.schoolId === schoolId));
  }

  // 4. Events
  static getSchoolEvents(): SchoolEvent[] {
    return [...this.schoolEvents];
  }

  static addSchoolEvent(event: SchoolEvent): void {
    this.schoolEvents.push(event);
  }

  static updateSchoolEvent(event: SchoolEvent): void {
    const idx = this.schoolEvents.findIndex((e) => e.id === event.id && e.schoolId === event.schoolId);
    if (idx >= 0) this.schoolEvents[idx] = event;
  }

  static deleteSchoolEvent(schoolId: string, id: string): void {
    this.schoolEvents = this.schoolEvents.filter((e) => !(e.id === id && e.schoolId === schoolId));
  }

  // 5. News
  static getSchoolNews(): SchoolNews[] {
    return [...this.schoolNews];
  }

  static addSchoolNews(news: SchoolNews): void {
    this.schoolNews.push(news);
  }

  static updateSchoolNews(news: SchoolNews): void {
    const idx = this.schoolNews.findIndex((n) => n.id === news.id && n.schoolId === news.schoolId);
    if (idx >= 0) this.schoolNews[idx] = news;
  }

  static deleteSchoolNews(schoolId: string, id: string): void {
    this.schoolNews = this.schoolNews.filter((n) => !(n.id === id && n.schoolId === schoolId));
  }

  // 6. Achievements
  static getSchoolAchievements(): SchoolAchievement[] {
    return [...this.schoolAchievements];
  }

  static addSchoolAchievement(ach: SchoolAchievement): void {
    this.schoolAchievements.push(ach);
  }

  static updateSchoolAchievement(ach: SchoolAchievement): void {
    const idx = this.schoolAchievements.findIndex((a) => a.id === ach.id && a.schoolId === ach.schoolId);
    if (idx >= 0) this.schoolAchievements[idx] = ach;
  }

  static deleteSchoolAchievement(schoolId: string, id: string): void {
    this.schoolAchievements = this.schoolAchievements.filter((a) => !(a.id === id && a.schoolId === schoolId));
  }

  // 7. Vlogs
  static getSchoolVlogs(): SchoolVlog[] {
    return [...this.schoolVlogs];
  }

  static addSchoolVlog(vlog: SchoolVlog): void {
    this.schoolVlogs.push(vlog);
  }

  static updateSchoolVlog(vlog: SchoolVlog): void {
    const idx = this.schoolVlogs.findIndex((v) => v.id === vlog.id && v.schoolId === vlog.schoolId);
    if (idx >= 0) this.schoolVlogs[idx] = vlog;
  }

  static deleteSchoolVlog(schoolId: string, id: string): void {
    this.schoolVlogs = this.schoolVlogs.filter((v) => !(v.id === id && v.schoolId === schoolId));
  }

  // 8. FAQs
  static getSchoolFaqs(): SchoolFaq[] {
    return [...this.schoolFaqs];
  }

  static addSchoolFaq(faq: SchoolFaq): void {
    this.schoolFaqs.push(faq);
  }

  static updateSchoolFaq(faq: SchoolFaq): void {
    const idx = this.schoolFaqs.findIndex((f) => f.id === faq.id && f.schoolId === faq.schoolId);
    if (idx >= 0) this.schoolFaqs[idx] = faq;
  }

  static deleteSchoolFaq(schoolId: string, id: string): void {
    this.schoolFaqs = this.schoolFaqs.filter((f) => !(f.id === id && f.schoolId === schoolId));
  }

  // 9. Downloads
  static getSchoolDownloads(): SchoolDownload[] {
    return [...this.schoolDownloads];
  }

  static addSchoolDownload(download: SchoolDownload): void {
    this.schoolDownloads.push(download);
  }

  static updateSchoolDownload(download: SchoolDownload): void {
    const idx = this.schoolDownloads.findIndex((d) => d.id === download.id && d.schoolId === download.schoolId);
    if (idx >= 0) this.schoolDownloads[idx] = download;
  }

  static deleteSchoolDownload(schoolId: string, id: string): void {
    this.schoolDownloads = this.schoolDownloads.filter((d) => !(d.id === id && d.schoolId === schoolId));
  }

  // 10. Domains
  static getSchoolDomains(): SchoolDomain[] {
    return [...this.schoolDomains];
  }

  static addSchoolDomain(domain: SchoolDomain): void {
    this.schoolDomains.push(domain);
  }

  static updateSchoolDomain(domain: SchoolDomain): void {
    const idx = this.schoolDomains.findIndex((d) => d.id === domain.id && d.schoolId === domain.schoolId);
    if (idx >= 0) this.schoolDomains[idx] = domain;
  }

  static deleteSchoolDomain(schoolId: string, id: string): void {
    this.schoolDomains = this.schoolDomains.filter((d) => !(d.id === id && d.schoolId === schoolId));
  }

  // 11. Public Inquiries
  static getPublicInquiries(): PublicInquiry[] {
    return [...this.publicInquiries];
  }

  static addPublicInquiry(inquiry: PublicInquiry): void {
    this.publicInquiries.push(inquiry);
  }

  static updatePublicInquiry(inquiry: PublicInquiry): void {
    const idx = this.publicInquiries.findIndex((i) => i.id === inquiry.id && i.schoolId === inquiry.schoolId);
    if (idx >= 0) this.publicInquiries[idx] = inquiry;
  }

  // 12. Teacher Public Profiles
  static getTeacherPublicProfiles(): TeacherPublicProfile[] {
    return [...this.teacherPublicProfiles];
  }

  static saveTeacherPublicProfile(profile: TeacherPublicProfile): void {
    const idx = this.teacherPublicProfiles.findIndex(
      (p) => p.teacherId === profile.teacherId && p.schoolId === profile.schoolId
    );
    if (idx >= 0) {
      this.teacherPublicProfiles[idx] = profile;
    } else {
      this.teacherPublicProfiles.push(profile);
    }
  }

  // 13. Content Versions
  static getContentVersions(schoolId: string, entityType?: string, entityId?: string): ContentVersion[] {
    let list = this.contentVersions.filter((v) => v.schoolId === schoolId);
    if (entityType) list = list.filter((v) => v.entityType === entityType);
    if (entityId) list = list.filter((v) => v.entityId === entityId);
    return list.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  }

  static addContentVersion(version: ContentVersion): void {
    this.contentVersions.push(version);
  }
}

