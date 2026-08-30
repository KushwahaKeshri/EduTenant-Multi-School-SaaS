// ----------------------------------------------------
// User Roles & Authentication Types
// ----------------------------------------------------
export type UserRole =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'
  | 'ACCOUNTANT'
  | 'STAFF';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  schoolId?: string;
  phoneNumber?: string;
  photoURL?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt?: string;
  updatedAt?: string;
}

// ----------------------------------------------------
// School & Tenant Management Types (Module 1)
// ----------------------------------------------------
export interface School {
  id: string;
  name: string;
  slug: string;
  code: string;
  logoUrl?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  website?: string;
  currency: string;
  currencySymbol?: string;
  decimalPlaces?: number;
  timezone: string;
  subscriptionPlan: 'FREE_TRIAL' | 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  subscriptionStatus: 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'CANCELED' | 'INACTIVE';
  studentCapacity: number;
  currentStudentCount: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'PROVISIONING';
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  schoolId: string;
  plan: 'FREE_TRIAL' | 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  status: 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'CANCELED' | 'INACTIVE';
  maxStudents: number;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  startDate: string;
  renewalDate: string;
  amount: number;
}

export interface AuditLog {
  id: string;
  schoolId?: string;
  userId: string;
  userEmail: string;
  userRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | string;
  ipAddress?: string;
  timestamp: string;
}

// ----------------------------------------------------
// Student Management Types (Module 2)
// ----------------------------------------------------
export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'PROMOTED' | 'TRANSFERRED' | 'GRADUATED' | 'DROPPED' | 'ARCHIVED' | 'WITHDRAWN' | 'SUSPENDED';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface Student {
  id: string;
  schoolId: string;
  userId?: string;
  admissionNumber: string;
  rollNumber?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName?: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  nationalId?: string;
  admissionDate: string;
  studentStatus: StudentStatus;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  academicYearId: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  medicalConditions?: string;
  allergies?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface StudentEnrollment {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  rollNumber?: string;
  enrollmentDate: string;
  status: 'ACTIVE' | 'PROMOTED' | 'TRANSFERRED' | 'COMPLETED' | 'REPEATED';
  promotionRemarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParentInfo {
  id: string;
  schoolId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  relationship: 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'OTHER';
  occupation?: string;
  email: string;
  phone: string;
  address?: string;
  isPrimaryContact: boolean;
  createdAt: string;
}

export interface StudentParentRelation {
  id: string;
  schoolId: string;
  studentId: string;
  parentId: string;
  relationship: 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'OTHER';
  isEmergencyContact: boolean;
}

// ----------------------------------------------------
// Academic Structure & Faculty Management (Module 3)
// ----------------------------------------------------
export type AcademicYearStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface AcademicYear {
  id: string;
  schoolId: string;
  name: string; // e.g. "2026-2027"
  startDate: string;
  endDate: string;
  status: AcademicYearStatus;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SchoolClass {
  id: string;
  schoolId: string;
  name: string; // e.g. "Grade 10"
  code: string; // e.g. "G10"
  displayOrder: number;
  description?: string;
  status?: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface SchoolSection {
  id: string;
  schoolId: string;
  classId: string;
  className?: string;
  name: string; // e.g. "Section A"
  capacity: number;
  classTeacherId?: string;
  classTeacherName?: string;
  roomNumber?: string;
  displayOrder: number;
  status?: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export type SubjectType = 'THEORY' | 'PRACTICAL' | 'BOTH';

export interface Subject {
  id: string;
  schoolId: string;
  name: string; // e.g. "Advanced Mathematics"
  code: string; // e.g. "MATH-10"
  type: SubjectType;
  department?: string;
  isElective: boolean;
  creditHours?: number;
  description?: string;
  status?: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface ClassSubject {
  id: string;
  schoolId: string;
  classId: string;
  className?: string;
  subjectId: string;
  subjectName?: string;
  subjectCode?: string;
  isCompulsory: boolean;
  weeklyPeriods?: number;
  createdAt: string;
}

export interface Teacher {
  id: string;
  schoolId: string;
  userId?: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone: string;
  designation: string; // e.g. "Senior Lecturer"
  department: string; // e.g. "Science"
  qualification: string;
  specialization?: string;
  joiningDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'TERMINATED' | 'ARCHIVED';
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherAssignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  teacherId: string;
  teacherName?: string;
  teacherEmail?: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  subjectId: string;
  subjectName?: string;
  subjectCode?: string;
  isPrimaryTeacher: boolean;
  hoursPerWeek?: number;
  status?: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

// ----------------------------------------------------
// Real-Time Attendance Management (Module 4)
// ----------------------------------------------------
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'EXCUSED';

export interface StudentAttendance {
  id: string;
  schoolId: string;
  academicYearId: string;
  studentId: string;
  studentName?: string;
  rollNumber?: string;
  admissionNumber?: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  subjectId?: string;
  subjectName?: string;
  periodId?: string | null;
  periodName?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
  isFinalized: boolean;
  finalizedAt?: string;
  finalizedBy?: string;
  markedByUserId: string;
  markedByName?: string;
  markedByRole?: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherAttendance {
  id: string;
  schoolId: string;
  academicYearId?: string;
  teacherId: string;
  teacherName: string;
  employeeId?: string;
  department?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime?: string; // HH:mm:ss
  checkOutTime?: string; // HH:mm:ss
  lateMinutes?: number;
  remarks?: string;
  markedByUserId: string;
  markedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSettings {
  id: string;
  schoolId: string;
  attendanceType: 'DAILY_HOMEROOM' | 'PERIOD_WISE' | 'BOTH';
  warningThreshold: number; // e.g. 85%
  criticalThreshold: number; // e.g. 75%
  allowTeacherEditWithinHours: number; // e.g. 24 hours
  requireAdminApprovalForCorrection: boolean;
  defaultAttendanceStatus: AttendanceStatus; // e.g. PRESENT
  autoAlertParentsOnAbsence: boolean;
  enableBiometricSync: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export interface CalendarEvent {
  id: string;
  schoolId: string;
  academicYearId: string;
  title: string;
  type: 'HOLIDAY' | 'WORKING_DAY' | 'EXAM_DAY' | 'SPORTS' | 'SPECIAL_EVENT' | 'STAFF_ONLY';
  startDate: string;
  endDate: string;
  isAttendanceCounted: boolean;
  description?: string;
  createdAt: string;
}

export interface AttendanceCorrectionRequest {
  id: string;
  schoolId: string;
  attendanceId: string;
  studentId: string;
  studentName?: string;
  className?: string;
  sectionName?: string;
  date: string;
  oldStatus: AttendanceStatus;
  newStatus: AttendanceStatus;
  reason: string;
  requestedByUserId: string;
  requestedByName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedByUserId?: string;
  reviewedByName?: string;
  reviewRemarks?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface LowAttendanceAlert {
  studentId: string;
  studentName: string;
  rollNumber?: string;
  className: string;
  sectionName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  attendancePercentage: number;
  warningStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  noticeDispatched?: boolean;
}

export interface StudentAttendanceStats {
  studentId: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  halfDays: number;
  excusedDays: number;
  attendancePercentage: number;
  warningStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
  monthlyBreakdown: Array<{
    month: string;
    total: number;
    present: number;
    percentage: number;
  }>;
}

export interface DailyAttendanceSummary {
  date: string;
  totalStudents: number;
  markedStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  halfDayCount: number;
  excusedCount: number;
  attendancePercentage: number;
  unmarkedCount: number;
  staffTotal: number;
  staffPresent: number;
  staffAbsent: number;
  staffLate: number;
}

// ----------------------------------------------------
// Examination & Marks Management Types (Module 5)
// ----------------------------------------------------
export type ExamType =
  | 'UNIT_TEST'
  | 'PERIODIC_TEST'
  | 'QUARTERLY'
  | 'HALF_YEARLY'
  | 'PRE_FINAL'
  | 'ANNUAL'
  | 'BOARD'
  | 'PRACTICAL'
  | 'INTERNAL'
  | 'CUSTOM';

export type ExamStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'RESULT_PROCESSING'
  | 'PUBLISHED'
  | 'ARCHIVED';

export interface Exam {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string;
  code: string;
  examType: ExamType | string;
  description?: string;
  startDate: string;
  endDate: string;
  status: ExamStatus;
  classes: string[]; // classIds included in this exam
  gradingSchemeId?: string;
  weightage?: number; // e.g., 20 for 20%
  isRankingEnabled: boolean;
  rankingScope?: 'CLASS' | 'SECTION' | 'BOTH';
  passCriteria: 'ALL_SUBJECTS' | 'OVERALL_PERCENTAGE' | 'BOTH';
  minOverallPercentage?: number; // e.g. 40%
  isPracticalInternalSupported?: boolean;
  teacherRemarksEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface ExamSchedule {
  id: string;
  schoolId: string;
  academicYearId: string;
  examId: string;
  classId: string;
  className?: string;
  sectionId: string;
  sectionName?: string;
  subjectId: string;
  subjectName?: string;
  subjectCode?: string;
  date: string;
  startTime: string;
  endTime: string;
  room?: string;
  maximumMarks: number;
  passingMarks: number;
  weightage: number;
  teacherId?: string;
  teacherName?: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export type MarkStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'PUBLISHED'
  | 'CORRECTION_REQUESTED'
  | 'VOID';

export type StudentAttendanceExamStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'NOT_APPEARED'
  | 'EXEMPTED';

export interface ExamMark {
  id: string;
  schoolId: string;
  academicYearId: string;
  examId: string;
  examScheduleId: string;
  studentId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId?: string;
  marksObtained?: number; // null/undefined if ABSENT/EXEMPTED
  maximumMarks: number;
  passingMarks: number;
  status: MarkStatus;
  attendanceStatus: StudentAttendanceExamStatus;
  remarks?: string;
  isPassed?: boolean;
  grade?: string;
  gradePoint?: number;
  percentage?: number;
  // Historical Snapshots
  studentNameSnapshot: string;
  admissionNumberSnapshot: string;
  rollNumberSnapshot?: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  subjectNameSnapshot: string;
  teacherNameSnapshot?: string;
  examNameSnapshot: string;
  academicYearNameSnapshot: string;
  submittedAt?: string;
  submittedBy?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  publishedAt?: string;
  publishedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GradeRule {
  id: string;
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  gradePoint: number;
  description: string;
}

export interface GradingScheme {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  isDefault: boolean;
  rules: GradeRule[];
  createdAt: string;
  updatedAt: string;
}

export interface MarkCorrectionRequest {
  id: string;
  schoolId: string;
  markId: string;
  examId: string;
  examScheduleId: string;
  studentId: string;
  studentName: string;
  subjectName: string;
  oldMarks?: number;
  oldAttendanceStatus: StudentAttendanceExamStatus;
  newMarks?: number;
  newAttendanceStatus: StudentAttendanceExamStatus;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  adminRemarks?: string;
}

export interface SubjectResultItem {
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  maximumMarks: number;
  passingMarks: number;
  marksObtained?: number;
  attendanceStatus: StudentAttendanceExamStatus;
  percentage: number;
  grade: string;
  gradePoint: number;
  isPassed: boolean;
  remarks?: string;
}

export interface ReportCardSnapshot {
  id: string;
  schoolId: string;
  academicYearId: string;
  academicYearNameSnapshot: string;
  examId: string;
  examNameSnapshot: string;
  studentId: string;
  studentNameSnapshot: string;
  admissionNumberSnapshot: string;
  rollNumberSnapshot?: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  studentPhotoUrlSnapshot?: string;
  schoolNameSnapshot: string;
  schoolLogoUrlSnapshot?: string;
  schoolAddressSnapshot?: string;
  schoolPhoneSnapshot?: string;
  schoolEmailSnapshot?: string;
  principalNameSnapshot?: string;
  subjects: SubjectResultItem[];
  totalMaximumMarks: number;
  totalMarksObtained: number;
  overallPercentage: number;
  overallGrade: string;
  overallGradePoint: number;
  overallResult: 'PASS' | 'FAIL' | 'WITHHELD';
  classRank?: number;
  sectionRank?: number;
  totalClassStudents?: number;
  totalSectionStudents?: number;
  attendancePercentageSnapshot?: number;
  teacherRemarks?: string;
  principalRemarks?: string;
  generatedAt: string;
  publishedAt: string;
  publishedBy: string;
  version: number;
  isLatest: boolean;
  status: 'PUBLISHED' | 'SUPERSEDED' | 'REVOKED';
}

export interface ExamOverviewStats {
  totalExams: number;
  activeExams: number;
  completedExams: number;
  pendingTeacherSubmissions: number;
  readyForVerification: number;
  publishedResults: number;
  pendingCorrectionRequests: number;
}

export interface TeacherExamStats {
  assignedSchedules: number;
  pendingEntries: number;
  submittedEntries: number;
  verifiedEntries: number;
  publishedEntries: number;
}

// ----------------------------------------------------
// Fees, Billing & Financial Ledger Types (Module 6)
// ----------------------------------------------------

export type FeeCategoryType =
  | 'TUITION'
  | 'ADMISSION'
  | 'TRANSPORT'
  | 'HOSTEL'
  | 'LIBRARY'
  | 'LAB'
  | 'SPORTS'
  | 'ACTIVITY'
  | 'EXAM'
  | 'UNIFORM'
  | 'DEVELOPMENT'
  | 'OTHER';

export type FeeCategoryStatus = 'ACTIVE' | 'ARCHIVED';

export interface FeeCategory {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  description?: string;
  categoryType: FeeCategoryType | string;
  status: FeeCategoryStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export type FeeStructureStatus = 'ACTIVE' | 'ARCHIVED';

export interface FeeStructure {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string;
  classId: string;
  applicableTo: 'ALL' | 'NEW_ADMISSIONS' | 'EXISTING' | string;
  status: FeeStructureStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export type FeeFrequency =
  | 'ONE_TIME'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'HALF_YEARLY'
  | 'ANNUAL'
  | 'CUSTOM';

export interface FeeComponent {
  id: string;
  schoolId: string;
  feeStructureId: string;
  feeCategoryId: string;
  name: string;
  amount: number; // validated >= 0
  frequency: FeeFrequency;
  dueDay: number; // e.g. 10th of the month
  isMandatory: boolean;
  allowPartialPayment: boolean;
  sequence: number;
  status: 'ACTIVE' | 'ARCHIVED';
}

export interface StudentFeeAccount {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  feeStructureId: string;
  optedComponents?: string[]; // Optional components like transport, hostel
  customDiscountId?: string;
  scholarshipId?: string;
  customAdjustments?: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'SETTLED';
  assignedAt: string;
  assignedBy: string;
  updatedAt?: string;
}

export type InvoiceStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED'
  | 'VOID';

export interface Invoice {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  invoiceNumber: string; // Unique within school (e.g. INV-2026-0001)
  title: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  subtotal: number;
  discountAmount: number;
  lateFeeAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  currency: string;
  currencySymbol: string;
  // Historical Snapshots
  studentNameSnapshot: string;
  admissionNumberSnapshot: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  schoolNameSnapshot: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  voidedAt?: string;
  voidReason?: string;
  voidedBy?: string;
}

export interface InvoiceLineItem {
  id: string;
  schoolId: string;
  invoiceId: string;
  studentId: string;
  feeCategoryId: string;
  feeCategoryNameSnapshot: string;
  description: string;
  quantity: number;
  unitAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export type DiscountType =
  | 'FIXED_AMOUNT'
  | 'PERCENTAGE'
  | 'SCHOLARSHIP'
  | 'SIBLING'
  | 'MERIT'
  | 'STAFF_CHILD'
  | 'CUSTOM';

export interface Discount {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  invoiceId?: string;
  type: DiscountType;
  value: number; // Fixed amount or percentage (0-100)
  reason: string;
  approvedBy: string;
  createdAt: string;
}

export type ScholarshipType = 'FIXED_AMOUNT' | 'PERCENTAGE';
export type ScholarshipStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export interface Scholarship {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  name: string;
  type: ScholarshipType;
  value: number;
  startDate: string;
  endDate: string;
  approvedBy: string;
  reason: string;
  status: ScholarshipStatus;
  createdAt: string;
  updatedAt: string;
}

export type InstallmentStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'WAIVED';

export interface Installment {
  id: string;
  invoiceId: string;
  installmentNumber: number;
  dueDate: string;
  amount: number;
  paidAmount: number;
  status: InstallmentStatus;
}

export type PaymentMethod =
  | 'CASH'
  | 'CHEQUE'
  | 'BANK_TRANSFER'
  | 'UPI'
  | 'CARD'
  | 'NET_BANKING'
  | 'ONLINE_GATEWAY'
  | 'OTHER';

export type PaymentTransactionStatus =
  | 'INITIATED'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export interface PaymentTransaction {
  id: string;
  schoolId: string;
  studentId: string;
  invoiceId: string;
  paymentReference: string; // Unique transaction ref (e.g. PAY-2026-0001)
  gatewayTransactionId?: string;
  gatewayOrderId?: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentTransactionStatus;
  initiatedAt: string;
  verifiedAt?: string;
  receivedBy?: string; // For offline cash/cheque payments
  offlineNotes?: string;
  chequeOrRefNumber?: string;
  failureReason?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

export type FeeLedgerEntryType =
  | 'CHARGE'
  | 'PAYMENT'
  | 'DISCOUNT'
  | 'SCHOLARSHIP'
  | 'ADJUSTMENT'
  | 'REFUND'
  | 'LATE_FEE'
  | 'WAIVER'
  | 'REVERSAL';

export type LedgerDirection = 'DEBIT' | 'CREDIT';

export interface FeeLedgerEntry {
  id: string;
  schoolId: string;
  studentId: string;
  academicYearId: string;
  invoiceId?: string;
  paymentId?: string;
  entryType: FeeLedgerEntryType;
  amount: number; // positive number
  direction: LedgerDirection; // DEBIT = charges/penalties; CREDIT = payments/discounts/waivers
  description: string;
  referenceId?: string;
  createdAt: string;
  createdBy: string;
}

export interface ReceiptItemSnapshot {
  categoryName: string;
  amount: number;
  description?: string;
}

export interface Receipt {
  id: string;
  schoolId: string;
  studentId: string;
  invoiceId: string;
  paymentId: string;
  receiptNumber: string; // Unique receipt number (e.g. REC-2026-0001)
  receiptDate: string;
  amount: number;
  currency: string;
  currencySymbol: string;
  paymentMethod: string;
  transactionReference: string;
  // Snapshots for permanent historical integrity
  studentNameSnapshot: string;
  admissionNumberSnapshot: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  schoolNameSnapshot: string;
  schoolLogoUrlSnapshot?: string;
  schoolAddressSnapshot?: string;
  schoolPhoneSnapshot?: string;
  schoolEmailSnapshot?: string;
  feeItemsSnapshot: ReceiptItemSnapshot[];
  generatedAt: string;
  generatedBy: string;
}

export type RefundType = 'FULL_REFUND' | 'PARTIAL_REFUND';
export type RefundStatus = 'REQUESTED' | 'APPROVED' | 'COMPLETED' | 'REJECTED';

export interface RefundRecord {
  id: string;
  schoolId: string;
  studentId: string;
  invoiceId: string;
  originalPaymentId: string;
  refundReference: string;
  gatewayRefundId?: string;
  amount: number;
  type: RefundType;
  reason: string;
  approvedBy: string;
  status: RefundStatus;
  createdAt: string;
  processedAt?: string;
}

export type LateFeeType = 'FIXED_AMOUNT' | 'PERCENTAGE' | 'PER_DAY';

export interface LateFeePolicy {
  id: string;
  schoolId: string;
  academicYearId: string;
  type: LateFeeType;
  value: number;
  gracePeriodDays: number;
  maximumCap?: number;
  isActive: boolean;
}

export type FinancialAdjustmentType = 'WAIVER' | 'ADJUSTMENT' | 'REVERSAL';

export interface FinancialAdjustment {
  id: string;
  schoolId: string;
  studentId: string;
  invoiceId: string;
  type: FinancialAdjustmentType;
  amount: number;
  direction: LedgerDirection;
  reason: string;
  authorizedBy: string;
  createdAt: string;
}

export type FinancialPermission =
  | 'fees.read'
  | 'fees.manage'
  | 'fees.create_invoice'
  | 'fees.record_payment'
  | 'fees.manage_discounts'
  | 'fees.manage_scholarships'
  | 'fees.process_refund'
  | 'fees.view_reports'
  | 'fees.read_own'
  | 'fees.read_linked';

export interface FinancialDashboardStats {
  todayCollection: number;
  thisMonthCollection: number;
  totalOutstanding: number;
  totalOverdueAmount: number;
  totalInvoicesCount: number;
  paidInvoicesCount: number;
  pendingInvoicesCount: number;
  partiallyPaidInvoicesCount: number;
  overdueInvoicesCount: number;
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    collectedAmount: number;
    outstandingAmount: number;
  }>;
}

// ----------------------------------------------------
// Unified Student & Parent Portal (Module 7)
// ----------------------------------------------------

export type ParentRelationshipType = 'FATHER' | 'MOTHER' | 'GUARDIAN' | 'OTHER';
export type ParentLinkStatus = 'PENDING' | 'VERIFIED' | 'REVOKED';

export interface ParentStudentLink {
  id: string;
  schoolId: string;
  parentId: string; // References ParentInfo id
  parentUserId?: string; // Firebase user UID
  studentId: string;
  relationship: ParentRelationshipType;
  isPrimary: boolean;
  status: ParentLinkStatus;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileCorrectionRequest {
  id: string;
  schoolId: string;
  studentId: string;
  studentName?: string;
  field: string;
  currentValue: string;
  requestedValue: string;
  reason: string;
  requestedBy: string; // Name or UID
  requestedByRole: 'STUDENT' | 'PARENT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export type NoticeCategory = 'ACADEMIC' | 'ADMINISTRATIVE' | 'EXAM' | 'FEE' | 'EVENT' | 'HOLIDAY' | 'GENERAL';
export type NoticePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface SchoolNotice {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  publishedAt: string;
  category: NoticeCategory;
  attachmentUrl?: string;
  attachmentName?: string;
  priority: NoticePriority;
  expiryDate?: string;
  targetAudience: 'ALL' | 'STUDENTS' | 'PARENTS' | 'FACULTY';
  isPublished: boolean;
}

export type NotificationCategory = 'ATTENDANCE' | 'EXAM' | 'FEE' | 'NOTICE' | 'ASSIGNMENT' | 'EVENT' | 'SYSTEM';

export interface PortalNotification {
  id: string;
  schoolId: string;
  recipientUserId: string; // or studentId/parentId
  recipientRole: 'STUDENT' | 'PARENT' | 'ALL';
  category: NotificationCategory;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface TimetableSlot {
  id: string;
  schoolId: string;
  classId: string;
  sectionId: string;
  day: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';
  periodNumber: number;
  periodName: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherId: string;
  teacherName: string;
  roomNumber: string;
}

export interface StudentAssignment {
  id: string;
  schoolId: string;
  classId: string;
  sectionId: string;
  subjectName: string;
  subjectCode: string;
  title: string;
  description: string;
  assignedDate: string;
  dueDate: string;
  teacherName: string;
  maxMarks: number;
  status: 'PENDING' | 'SUBMITTED' | 'GRADED';
}

export interface StudentOfficialDocument {
  id: string;
  title: string;
  category: 'TRANSCRIPT' | 'RECEIPT' | 'CERTIFICATE' | 'POLICY' | 'CIRCULAR';
  issueDate: string;
  issuer: string;
  fileSize: string;
  referenceNumber: string;
  downloadFileName: string;
  isOfficialSnapshot: boolean;
}

export type StudentPermission =
  | 'student.profile.read'
  | 'student.attendance.read'
  | 'student.exams.read'
  | 'student.fees.read'
  | 'student.payments.create'
  | 'student.reportcards.read'
  | 'student.notices.read'
  | 'student.events.read'
  | 'student.notifications.read'
  | 'student.timetable.read'
  | 'student.assignments.read'
  | 'student.assignments.submit';

export type ParentPermission =
  | 'parent.profile.read'
  | 'parent.children.read'
  | 'parent.attendance.read'
  | 'parent.exams.read'
  | 'parent.fees.read'
  | 'parent.payments.create'
  | 'parent.reportcards.read'
  | 'parent.notices.read'
  | 'parent.events.read'
  | 'parent.notifications.read'
  | 'parent.timetable.read'
  | 'parent.assignments.read';

// ----------------------------------------------------
// Module 8: Timetable, Homework/Assignments & Notifications
// ----------------------------------------------------

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export type PeriodType = 'REGULAR' | 'BREAK' | 'LUNCH' | 'ASSEMBLY' | 'ACTIVITY' | 'OTHER';
export type RoomType = 'CLASSROOM' | 'LAB' | 'LIBRARY' | 'AUDITORIUM' | 'SPORTS' | 'OTHER';
export type TimetableStatus = 'ACTIVE' | 'CANCELLED' | 'ARCHIVED';

export interface Period {
  id: string;
  schoolId: string;
  academicYearId: string;
  name: string;
  periodNumber: number;
  startTime: string; // e.g. "08:30"
  endTime: string;   // e.g. "09:25"
  type: PeriodType;
  status: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  building: string;
  floor: string;
  capacity: number;
  roomType: RoomType;
  status: 'ACTIVE' | 'MAINTENANCE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface TimetableEntry {
  id: string;
  schoolId: string;
  academicYearId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  dayOfWeek: DayOfWeek;
  periodId: string;
  startTime: string;
  endTime: string;
  roomId: string;
  roomNameSnapshot: string;
  subjectNameSnapshot: string;
  teacherNameSnapshot: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  status: TimetableStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface SubstituteAssignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  date: string; // YYYY-MM-DD
  periodId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  originalTeacherId: string;
  originalTeacherNameSnapshot: string;
  substituteTeacherId: string;
  substituteTeacherNameSnapshot: string;
  reason: string;
  status: 'ASSIGNED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
  createdBy: string;
}

export type AssignmentType = 'HOMEWORK' | 'CLASSWORK' | 'PROJECT' | 'PRACTICAL' | 'READING' | 'REVISION' | 'OTHER';
export type AssignmentStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';

export interface AssignmentAttachment {
  fileId: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Assignment {
  id: string;
  schoolId: string;
  academicYearId: string;
  teacherId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  title: string;
  description: string;
  instructions?: string;
  assignmentType: AssignmentType;
  attachmentReferences: AssignmentAttachment[];
  assignedAt: string;
  dueDate: string;
  maxMarks: number;
  status: AssignmentStatus;
  allowLateSubmission: boolean;
  teacherNameSnapshot: string;
  subjectNameSnapshot: string;
  classNameSnapshot: string;
  sectionNameSnapshot: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export type SubmissionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'LATE' | 'GRADED' | 'RETURNED';

export interface StudentAssignmentSubmission {
  id: string;
  schoolId: string;
  assignmentId: string;
  studentId: string;
  studentNameSnapshot: string;
  rollNumberSnapshot: string;
  submissionFiles: AssignmentAttachment[];
  responseText?: string;
  submittedAt: string;
  isLate: boolean;
  status: SubmissionStatus;
  marksObtained?: number;
  grade?: string;
  feedback?: string;
  gradedBy?: string;
  gradedAt?: string;
  resubmissionRequested?: boolean;
}

export type NotificationType =
  | 'ASSIGNMENT_PUBLISHED'
  | 'ASSIGNMENT_DUE_SOON'
  | 'ASSIGNMENT_OVERDUE'
  | 'ASSIGNMENT_GRADED'
  | 'ATTENDANCE_ABSENT'
  | 'ATTENDANCE_LOW'
  | 'EXAM_SCHEDULED'
  | 'EXAM_RESULT_PUBLISHED'
  | 'FEE_DUE'
  | 'FEE_OVERDUE'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'SCHOOL_NOTICE'
  | 'EVENT_REMINDER'
  | 'SYSTEM';

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type NotificationRecipientRole = 'STUDENT' | 'PARENT' | 'TEACHER' | 'SCHOOL_ADMIN' | 'ALL';
export type NotificationDeliveryStatus = 'UNREAD' | 'READ' | 'ARCHIVED';

export interface AppNotification {
  id: string;
  schoolId: string;
  recipientUserId: string;
  recipientRole: NotificationRecipientRole;
  type: NotificationType;
  title: string;
  body: string;
  entityType?: string;
  entityId?: string;
  priority: NotificationPriority;
  status: NotificationDeliveryStatus;
  idempotencyKey?: string;
  createdAt: string;
  readAt?: string;
  expiresAt?: string;
  link?: string;
}

export interface NotificationPreference {
  id: string;
  schoolId: string;
  userId: string;
  channels: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
  };
  categories: {
    attendance: boolean;
    assignments: boolean;
    exams: boolean;
    fees: boolean;
    notices: boolean;
    events: boolean;
  };
  updatedAt: string;
}

// ----------------------------------------------------
// Public Multi-Tenant Website & CMS Types (Module 9)
// ----------------------------------------------------
export * from './website';

// ----------------------------------------------------
// Production Analytics, Reports, AI & Observability (Module 10)
// ----------------------------------------------------
export type AnalyticsMetricType =
  | 'ACADEMIC_PERFORMANCE'
  | 'ATTENDANCE_RATES'
  | 'FEE_COLLECTIONS'
  | 'FACULTY_WORKLOAD'
  | 'ADMISSION_PIPELINE'
  | 'PLATFORM_TELEMETRY';

export interface AcademicAnalyticsSummary {
  schoolId: string;
  academicYearId?: string;
  totalExams: number;
  totalEvaluatedMarks: number;
  schoolAveragePercentage: number;
  passPercentage: number;
  topSubject: { name: string; average: number };
  challengingSubject: { name: string; average: number };
  gradeDistribution: Record<string, number>;
  classPerformance: {
    classId: string;
    className: string;
    studentCount: number;
    averagePercentage: number;
    passPercentage: number;
    topPerformer?: { studentName: string; percentage: number };
  }[];
  subjectAverages: {
    subjectId: string;
    subjectName: string;
    averageScore: number;
    maxScore: number;
    percentage: number;
    totalEvaluated: number;
  }[];
}

export interface AttendanceAnalyticsSummary {
  schoolId: string;
  overallAttendanceRate: number;
  totalPresentCount: number;
  totalAbsentCount: number;
  totalLateCount: number;
  totalExcusedCount: number;
  lowAttendanceCount: number; // < 75%
  classWiseAttendance: {
    classId: string;
    className: string;
    rate: number;
    totalRecorded: number;
  }[];
  dailyTrends: {
    date: string;
    rate: number;
    present: number;
    absent: number;
  }[];
  atRiskStudents: {
    studentId: string;
    studentName: string;
    admissionNumber: string;
    className: string;
    attendanceRate: number;
    absentDays: number;
    consecutiveAbsences: number;
  }[];
}

export interface FeeAnalyticsSummary {
  schoolId: string;
  totalBilled: number;
  totalCollected: number;
  totalOutstanding: number;
  totalOverdue: number;
  collectionRatePercentage: number;
  todayCollection: number;
  thisMonthCollection: number;
  discountsGranted: number;
  scholarshipsGranted: number;
  refundsProcessed: number;
  paymentMethodBreakdown: {
    method: string;
    amount: number;
    count: number;
    percentage: number;
  }[];
  classWiseCollection: {
    classId: string;
    className: string;
    billed: number;
    collected: number;
    outstanding: number;
    collectionRate: number;
  }[];
  monthlyTrends: {
    month: string;
    billed: number;
    collected: number;
  }[];
}

export interface FacultyAnalyticsSummary {
  schoolId: string;
  totalTeachers: number;
  totalAssignedPeriodsPerWeek: number;
  averagePeriodsPerTeacher: number;
  totalActiveAssignments: number;
  marksEntryCompletionRate: number;
  teacherWorkloads: {
    teacherId: string;
    teacherName: string;
    email: string;
    department: string;
    assignedClassesCount: number;
    assignedSubjectsCount: number;
    periodsPerWeek: number;
    assignmentsPublished: number;
    pendingGradingCount: number;
    attendanceComplianceRate: number;
  }[];
}

export interface SchoolKpiMetrics {
  schoolId: string;
  schoolName: string;
  academicYear: string;
  studentStats: {
    totalEnrolled: number;
    capacity: number;
    capacityUtilizationRate: number;
    genderRatio: { male: number; female: number; other: number };
  };
  facultyStats: {
    totalTeachers: number;
    studentTeacherRatio: string;
  };
  attendanceStats: {
    todayRate: number;
    monthAverageRate: number;
    atRiskStudentsCount: number;
  };
  financeStats: {
    collectionRate: number;
    totalCollected: number;
    totalOutstanding: number;
    currency: string;
    currencySymbol: string;
  };
  academicStats: {
    schoolAveragePercentage: number;
    passPercentage: number;
    upcomingExamsCount: number;
  };
  cmsStats: {
    inquiriesCount: number;
    newInquiriesCount: number;
    publishedNewsCount: number;
    facilitiesCount: number;
  };
}

export interface SuperAdminPlatformMetrics {
  totalSchools: number;
  activeSchools: number;
  suspendedSchools: number;
  trialSchools: number;
  totalStudentsManaged: number;
  totalTeachersRegistered: number;
  totalPlatformRevenueMRR: number;
  planDistribution: Record<string, number>;
  systemHealthScore: number;
  errorRateLast24h: number;
  totalStorageUsageMB: number;
  tenants: {
    schoolId: string;
    name: string;
    slug: string;
    plan: string;
    status: string;
    studentCount: number;
    teacherCount: number;
    storageUsedMB: number;
    lastActiveAt: string;
  }[];
}

export interface SaaSLimits {
  maxStudents: number;
  maxTeachers: number;
  maxAdmins: number;
  maxStorageMB: number;
  maxPublicMediaItems: number;
  features: {
    aiAnalytics: boolean;
    onlinePaymentGateway: boolean;
    smsNotifications: boolean;
    whatsappNotifications: boolean;
    customDomain: boolean;
    cmsWebsite: boolean;
    timetableGenerator: boolean;
  };
}

export interface SystemErrorLog {
  id: string;
  timestamp: string;
  category: 'NETWORK' | 'AUTH' | 'PERMISSION' | 'DATABASE' | 'PAYMENT' | 'AI_SERVICE' | 'VALIDATION';
  message: string;
  route: string;
  userRole?: UserRole;
  schoolId?: string;
  correlationId: string;
  status: 'RESOLVED' | 'UNRESOLVED' | 'IGNORED';
  stackSummary?: string;
}

export interface ServiceHealthItem {
  id: string;
  name: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE';
  latencyMs: number;
  lastChecked: string;
  details?: string;
  version?: string;
}

export interface AiInsightResult {
  id: string;
  type: 'ACADEMIC' | 'ATTENDANCE' | 'FINANCE' | 'STUDENT_SUMMARY' | 'NATURAL_QUERY';
  title: string;
  summary: string;
  keyFindings: string[];
  suggestedInterventions: string[];
  groundedSourceContext: {
    academicYear?: string;
    sampleSize: number;
    classesInvolved?: string[];
    dateRange?: string;
    confidenceScore: number;
  };
  generatedAt: string;
  isAiGenerated: true;
}

export interface AiStructuredQueryPlan {
  metric: AnalyticsMetricType;
  filters?: {
    classId?: string;
    sectionId?: string;
    subjectId?: string;
    examId?: string;
    academicYearId?: string;
    status?: string;
    threshold?: number;
  };
  groupBy?: 'CLASS' | 'SECTION' | 'SUBJECT' | 'DATE' | 'MONTH' | 'GRADE';
  dateRange?: {
    startDate?: string;
    endDate?: string;
  };
  explanation: string;
}



