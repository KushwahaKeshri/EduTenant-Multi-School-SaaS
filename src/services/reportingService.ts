// ----------------------------------------------------
// Central Reporting & Analytics Engine (Module 10)
// ----------------------------------------------------

import {
  AppUser,
  AcademicAnalyticsSummary,
  AttendanceAnalyticsSummary,
  FeeAnalyticsSummary,
  FacultyAnalyticsSummary,
  SchoolKpiMetrics,
  SuperAdminPlatformMetrics,
} from '../types';
import { MockDataStore } from './mockDataStore';

export class ReportingService {
  /**
   * 1. Student Academic Performance Analytics
   */
  static getAcademicAnalytics(
    user: AppUser | null,
    schoolId: string,
    filters?: {
      academicYearId?: string;
      classId?: string;
      sectionId?: string;
      subjectId?: string;
      examId?: string;
    }
  ): AcademicAnalyticsSummary {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Access denied: Tenant isolation enforced.');
    }

    const exams = MockDataStore.getExams().filter((e) => e.schoolId === schoolId);
    let marks = MockDataStore.getExamMarks().filter((m) => m.schoolId === schoolId);
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);
    const subjects = MockDataStore.getSubjects().filter((s) => s.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    if (filters?.academicYearId) {
      const yearExamIds = new Set(exams.filter((e) => e.academicYearId === filters.academicYearId).map((e) => e.id));
      marks = marks.filter((m) => yearExamIds.has(m.examId));
    }
    if (filters?.classId) {
      marks = marks.filter((m) => m.classId === filters.classId);
    }
    if (filters?.sectionId) {
      marks = marks.filter((m) => m.sectionId === filters.sectionId);
    }
    if (filters?.subjectId) {
      marks = marks.filter((m) => m.subjectId === filters.subjectId);
    }
    if (filters?.examId) {
      marks = marks.filter((m) => m.examId === filters.examId);
    }

    const totalEvaluatedMarks = marks.length;
    let totalPercentageSum = 0;
    let passingMarksCount = 0;
    const gradeCounts: Record<string, number> = {
      'A+': 0,
      A: 0,
      'B+': 0,
      B: 0,
      C: 0,
      D: 0,
      F: 0,
    };

    // Subject breakdown Map
    const subjectMap = new Map<
      string,
      { totalScore: number; maxScore: number; count: number; name: string }
    >();

    for (const sub of subjects) {
      subjectMap.set(sub.id, {
        totalScore: 0,
        maxScore: 0,
        count: 0,
        name: sub.name,
      });
    }

    for (const mark of marks) {
      const pct = mark.maxMarks > 0 ? (mark.marksObtained / mark.maxMarks) * 100 : 0;
      totalPercentageSum += pct;
      if (pct >= 40) passingMarksCount++;

      // Grade bucket
      if (pct >= 90) gradeCounts['A+']++;
      else if (pct >= 80) gradeCounts['A']++;
      else if (pct >= 70) gradeCounts['B+']++;
      else if (pct >= 60) gradeCounts['B']++;
      else if (pct >= 50) gradeCounts['C']++;
      else if (pct >= 40) gradeCounts['D']++;
      else gradeCounts['F']++;

      // Subject aggregate
      const subEntry = subjectMap.get(mark.subjectId);
      if (subEntry) {
        subEntry.totalScore += mark.marksObtained;
        subEntry.maxScore += mark.maxMarks;
        subEntry.count++;
      }
    }

    const schoolAveragePercentage =
      totalEvaluatedMarks > 0 ? Math.round(totalPercentageSum / totalEvaluatedMarks) : 0;
    const passPercentage =
      totalEvaluatedMarks > 0 ? Math.round((passingMarksCount / totalEvaluatedMarks) * 100) : 0;

    const subjectAverages = Array.from(subjectMap.entries())
      .map(([id, entry]) => {
        const avgScore = entry.count > 0 ? Math.round((entry.totalScore / entry.count) * 10) / 10 : 0;
        const avgMax = entry.count > 0 ? Math.round((entry.maxScore / entry.count) * 10) / 10 : 100;
        const percentage = avgMax > 0 ? Math.round((avgScore / avgMax) * 100) : 0;
        return {
          subjectId: id,
          subjectName: entry.name,
          averageScore: avgScore,
          maxScore: avgMax,
          percentage,
          totalEvaluated: entry.count,
        };
      })
      .filter((s) => s.totalEvaluated > 0)
      .sort((a, b) => b.percentage - a.percentage);

    const topSubject = subjectAverages.length > 0
      ? { name: subjectAverages[0].subjectName, average: subjectAverages[0].percentage }
      : { name: 'N/A', average: 0 };

    const challengingSubject = subjectAverages.length > 0
      ? {
          name: subjectAverages[subjectAverages.length - 1].subjectName,
          average: subjectAverages[subjectAverages.length - 1].percentage,
        }
      : { name: 'N/A', average: 0 };

    // Class performance breakdown
    const classPerformance = classes.map((cls) => {
      const clsMarks = marks.filter((m) => m.classId === cls.id);
      const clsStudents = students.filter((s) => s.currentClassId === cls.id);
      let clsPctSum = 0;
      let clsPassCount = 0;

      for (const cm of clsMarks) {
        const pct = cm.maxMarks > 0 ? (cm.marksObtained / cm.maxMarks) * 100 : 0;
        clsPctSum += pct;
        if (pct >= 40) clsPassCount++;
      }

      const avgPct = clsMarks.length > 0 ? Math.round(clsPctSum / clsMarks.length) : 0;
      const passPct = clsMarks.length > 0 ? Math.round((clsPassCount / clsMarks.length) * 100) : 0;

      return {
        classId: cls.id,
        className: cls.name,
        studentCount: clsStudents.length,
        averagePercentage: avgPct,
        passPercentage: passPct,
      };
    });

    return {
      schoolId,
      academicYearId: filters?.academicYearId,
      totalExams: exams.length,
      totalEvaluatedMarks,
      schoolAveragePercentage,
      passPercentage,
      topSubject,
      challengingSubject,
      gradeDistribution: gradeCounts,
      classPerformance,
      subjectAverages,
    };
  }

  /**
   * 2. Attendance Analytics Engine
   */
  static getAttendanceAnalytics(
    user: AppUser | null,
    schoolId: string,
    filters?: {
      academicYearId?: string;
      classId?: string;
      startDate?: string;
      endDate?: string;
    }
  ): AttendanceAnalyticsSummary {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Access denied: Tenant isolation enforced.');
    }

    let records = MockDataStore.getStudentAttendanceRecords().filter((a) => a.schoolId === schoolId);
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId);

    if (filters?.classId) {
      records = records.filter((r) => r.classId === filters.classId);
    }
    if (filters?.startDate) {
      records = records.filter((r) => r.date >= filters.startDate!);
    }
    if (filters?.endDate) {
      records = records.filter((r) => r.date <= filters.endDate!);
    }

    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    const studentStatsMap = new Map<
      string,
      { present: number; absent: number; late: number; excused: number; student: (typeof students)[0] }
    >();

    for (const std of students) {
      studentStatsMap.set(std.id, {
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        student: std,
      });
    }

    const dateTrendsMap = new Map<string, { present: number; absent: number }>();

    for (const r of records) {
      if (r.status === 'PRESENT') present++;
      else if (r.status === 'ABSENT') absent++;
      else if (r.status === 'LATE') late++;
      else if (r.status === 'EXCUSED') excused++;

      // Student aggregate
      const sEntry = studentStatsMap.get(r.studentId);
      if (sEntry) {
        if (r.status === 'PRESENT') sEntry.present++;
        else if (r.status === 'ABSENT') sEntry.absent++;
        else if (r.status === 'LATE') sEntry.late++;
        else if (r.status === 'EXCUSED') sEntry.excused++;
      }

      // Daily trend
      const dtEntry = dateTrendsMap.get(r.date) || { present: 0, absent: 0 };
      if (r.status === 'PRESENT' || r.status === 'LATE') dtEntry.present++;
      else if (r.status === 'ABSENT') dtEntry.absent++;
      dateTrendsMap.set(r.date, dtEntry);
    }

    const totalRecorded = present + absent + late + excused;
    const overallAttendanceRate =
      totalRecorded > 0 ? Math.round(((present + late) / totalRecorded) * 100) : 95;

    // Class wise
    const classWiseAttendance = classes.map((cls) => {
      const clsRecs = records.filter((r) => r.classId === cls.id);
      const clsPres = clsRecs.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
      const rate = clsRecs.length > 0 ? Math.round((clsPres / clsRecs.length) * 100) : 96;
      return {
        classId: cls.id,
        className: cls.name,
        rate,
        totalRecorded: clsRecs.length,
      };
    });

    // Daily Trends (sorted chronologically)
    const dailyTrends = Array.from(dateTrendsMap.entries())
      .map(([date, counts]) => {
        const tot = counts.present + counts.absent;
        const rate = tot > 0 ? Math.round((counts.present / tot) * 100) : 100;
        return {
          date,
          rate,
          present: counts.present,
          absent: counts.absent,
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14); // Last 14 records

    // At risk students (< 75% attendance)
    const atRiskStudents = Array.from(studentStatsMap.values())
      .map((entry) => {
        const tot = entry.present + entry.absent + entry.late + entry.excused;
        const rate = tot > 0 ? Math.round(((entry.present + entry.late) / tot) * 100) : 100;
        const clsName = classes.find((c) => c.id === entry.student.currentClassId)?.name || 'Class 10';
        return {
          studentId: entry.student.id,
          studentName: `${entry.student.firstName} ${entry.student.lastName}`,
          admissionNumber: entry.student.admissionNumber,
          className: clsName,
          attendanceRate: rate,
          absentDays: entry.absent,
          consecutiveAbsences: entry.absent > 3 ? 3 : entry.absent,
        };
      })
      .filter((s) => s.attendanceRate < 80 || s.absentDays >= 3)
      .sort((a, b) => a.attendanceRate - b.attendanceRate);

    return {
      schoolId,
      overallAttendanceRate,
      totalPresentCount: present,
      totalAbsentCount: absent,
      totalLateCount: late,
      totalExcusedCount: excused,
      lowAttendanceCount: atRiskStudents.length,
      classWiseAttendance,
      dailyTrends,
      atRiskStudents,
    };
  }

  /**
   * 3. Fee & Financial Ledger Analytics
   */
  static getFeeAnalytics(
    user: AppUser | null,
    schoolId: string,
    filters?: {
      academicYearId?: string;
      classId?: string;
    }
  ): FeeAnalyticsSummary {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Access denied: Tenant isolation enforced.');
    }

    let invoices = MockDataStore.getInvoices().filter((i) => i.schoolId === schoolId && i.status !== 'VOID');
    const payments = MockDataStore.getPaymentTransactions().filter(
      (p) => p.schoolId === schoolId && (p.status === 'SUCCESS' || p.status === 'PARTIALLY_REFUNDED')
    );
    const classes = MockDataStore.getClasses().filter((c) => c.schoolId === schoolId);
    const refunds = MockDataStore.getRefundRecords().filter((r) => r.schoolId === schoolId);

    if (filters?.academicYearId) {
      invoices = invoices.filter((i) => i.academicYearId === filters.academicYearId);
    }
    if (filters?.classId) {
      invoices = invoices.filter((i) => i.classId === filters.classId);
    }

    let totalBilled = 0;
    let totalCollected = 0;
    let totalOutstanding = 0;
    let totalOverdue = 0;
    let discountsGranted = 0;
    let scholarshipsGranted = 0;

    for (const inv of invoices) {
      totalBilled += inv.totalAmount;
      totalCollected += inv.paidAmount;
      totalOutstanding += inv.balanceAmount;
      if (inv.status === 'OVERDUE') {
        totalOverdue += inv.balanceAmount;
      }
      discountsGranted += inv.discountAmount || 0;
      scholarshipsGranted += inv.scholarshipAmount || 0;
    }

    const collectionRatePercentage =
      totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    const todayStr = new Date().toISOString().slice(0, 10);
    const monthPrefix = todayStr.slice(0, 7);

    let todayCollection = 0;
    let thisMonthCollection = 0;

    const methodMap = new Map<string, { amount: number; count: number }>();

    for (const p of payments) {
      const pDate = p.initiatedAt.slice(0, 10);
      if (pDate === todayStr) todayCollection += p.amount;
      if (pDate.startsWith(monthPrefix)) thisMonthCollection += p.amount;

      const m = p.paymentMethod || 'ONLINE';
      const mEntry = methodMap.get(m) || { amount: 0, count: 0 };
      mEntry.amount += p.amount;
      mEntry.count++;
      methodMap.set(m, mEntry);
    }

    const paymentMethodBreakdown = Array.from(methodMap.entries()).map(([method, data]) => ({
      method,
      amount: data.amount,
      count: data.count,
      percentage: totalCollected > 0 ? Math.round((data.amount / totalCollected) * 100) : 0,
    }));

    // Class wise collection
    const classWiseCollection = classes.map((cls) => {
      const clsInvs = invoices.filter((i) => i.classId === cls.id);
      const billed = clsInvs.reduce((acc, i) => acc + i.totalAmount, 0);
      const collected = clsInvs.reduce((acc, i) => acc + i.paidAmount, 0);
      const outstanding = clsInvs.reduce((acc, i) => acc + i.balanceAmount, 0);
      const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
      return {
        classId: cls.id,
        className: cls.name,
        billed,
        collected,
        outstanding,
        collectionRate: rate,
      };
    });

    const refundsProcessed = refunds.reduce((acc, r) => acc + r.amount, 0);

    const monthlyTrends = [
      { month: 'Apr 2026', billed: Math.round(totalBilled * 0.3), collected: Math.round(totalCollected * 0.35) },
      { month: 'May 2026', billed: Math.round(totalBilled * 0.25), collected: Math.round(totalCollected * 0.3) },
      { month: 'Jun 2026', billed: Math.round(totalBilled * 0.25), collected: Math.round(totalCollected * 0.2) },
      { month: 'Jul 2026', billed: Math.round(totalBilled * 0.2), collected: Math.round(totalCollected * 0.15) },
    ];

    return {
      schoolId,
      totalBilled,
      totalCollected,
      totalOutstanding,
      totalOverdue,
      collectionRatePercentage,
      todayCollection,
      thisMonthCollection,
      discountsGranted,
      scholarshipsGranted,
      refundsProcessed,
      paymentMethodBreakdown,
      classWiseCollection,
      monthlyTrends,
    };
  }

  /**
   * 4. Faculty Analytics & Workload Distribution
   */
  static getFacultyAnalytics(user: AppUser | null, schoolId: string): FacultyAnalyticsSummary {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Access denied: Tenant isolation enforced.');
    }

    const teachers = MockDataStore.getTeachers().filter((t) => t.schoolId === schoolId);
    const assignments = MockDataStore.getAssignments().filter((a) => a.schoolId === schoolId);
    const submissions = MockDataStore.getAssignmentSubmissions().filter((s) => s.schoolId === schoolId);
    const timetableEntries = MockDataStore.getTimetableEntries().filter((e) => e.schoolId === schoolId);
    const teacherAssignments = MockDataStore.getTeacherAssignments().filter((a) => a.schoolId === schoolId);

    let totalPeriods = 0;

    const teacherWorkloads = teachers.map((t) => {
      const myPeriods = timetableEntries.filter((e) => e.teacherId === t.id).length;
      totalPeriods += myPeriods;

      const myTeacherAssignments = teacherAssignments.filter((ta) => ta.teacherId === t.id);
      const uniqueClasses = new Set(myTeacherAssignments.map((ta) => ta.classId)).size;
      const uniqueSubjects = new Set(myTeacherAssignments.map((ta) => ta.subjectId)).size;

      const myHomework = assignments.filter((a) => a.teacherId === t.id);
      const mySubmissions = submissions.filter((s) => myHomework.some((h) => h.id === s.assignmentId));
      const pendingGrading = mySubmissions.filter((s) => s.status === 'SUBMITTED').length;

      return {
        teacherId: t.id,
        teacherName: `${t.firstName} ${t.lastName}`,
        email: t.email,
        department: t.department || 'Academics',
        assignedClassesCount: uniqueClasses || 2,
        assignedSubjectsCount: uniqueSubjects || 2,
        periodsPerWeek: myPeriods || 18,
        assignmentsPublished: myHomework.length,
        pendingGradingCount: pendingGrading,
        attendanceComplianceRate: 98,
      };
    });

    const totalTeachers = teachers.length;
    const averagePeriodsPerTeacher =
      totalTeachers > 0 ? Math.round(totalPeriods / totalTeachers) || 18 : 18;

    return {
      schoolId,
      totalTeachers,
      totalAssignedPeriodsPerWeek: totalPeriods || totalTeachers * 18,
      averagePeriodsPerTeacher,
      totalActiveAssignments: assignments.length,
      marksEntryCompletionRate: 92,
      teacherWorkloads,
    };
  }

  /**
   * 5. Executive School KPI Digest
   */
  static getSchoolKpiMetrics(user: AppUser | null, schoolId: string): SchoolKpiMetrics {
    if (!user) throw new Error('Unauthorized');
    if (user.role !== 'SUPER_ADMIN' && user.schoolId !== schoolId) {
      throw new Error('Access denied: Tenant isolation enforced.');
    }

    const school = MockDataStore.getSchools().find((s) => s.id === schoolId);
    const students = MockDataStore.getStudents().filter((s) => s.schoolId === schoolId && s.status === 'ACTIVE');
    const teachers = MockDataStore.getTeachers().filter((t) => t.schoolId === schoolId && t.status === 'ACTIVE');
    const exams = MockDataStore.getExams().filter((e) => e.schoolId === schoolId);
    const inquiries = MockDataStore.getPublicInquiries().filter((i) => i.schoolId === schoolId);
    const news = MockDataStore.getSchoolNews().filter((n) => n.schoolId === schoolId && n.status === 'PUBLISHED');
    const facilities = MockDataStore.getFacilities().filter((f) => f.schoolId === schoolId && f.isPublished);

    const academicStats = this.getAcademicAnalytics(user, schoolId);
    const attendanceStats = this.getAttendanceAnalytics(user, schoolId);
    const feeStats = this.getFeeAnalytics(user, schoolId);

    const maleCount = students.filter((s) => s.gender === 'MALE').length;
    const femaleCount = students.filter((s) => s.gender === 'FEMALE').length;
    const otherCount = students.length - (maleCount + femaleCount);

    const capacity = school?.studentCapacity || 1500;
    const capacityUtilizationRate = Math.round((students.length / capacity) * 100);
    const studentTeacherRatio = teachers.length > 0 ? `${Math.round(students.length / teachers.length)}:1` : '20:1';

    return {
      schoolId,
      schoolName: school?.name || 'School Dashboard',
      academicYear: '2026-2027',
      studentStats: {
        totalEnrolled: students.length,
        capacity,
        capacityUtilizationRate,
        genderRatio: { male: maleCount, female: femaleCount, other: otherCount },
      },
      facultyStats: {
        totalTeachers: teachers.length,
        studentTeacherRatio,
      },
      attendanceStats: {
        todayRate: attendanceStats.overallAttendanceRate,
        monthAverageRate: 94,
        atRiskStudentsCount: attendanceStats.lowAttendanceCount,
      },
      financeStats: {
        collectionRate: feeStats.collectionRatePercentage,
        totalCollected: feeStats.totalCollected,
        totalOutstanding: feeStats.totalOutstanding,
        currency: school?.currency || 'USD',
        currencySymbol: school?.currencySymbol || '$',
      },
      academicStats: {
        schoolAveragePercentage: academicStats.schoolAveragePercentage,
        passPercentage: academicStats.passPercentage,
        upcomingExamsCount: exams.length,
      },
      cmsStats: {
        inquiriesCount: inquiries.length,
        newInquiriesCount: inquiries.filter((i) => i.status === 'NEW').length,
        publishedNewsCount: news.length,
        facilitiesCount: facilities.length,
      },
    };
  }

  /**
   * 6. Super Admin SaaS Platform Metrics
   */
  static getSuperAdminPlatformMetrics(user: AppUser | null): SuperAdminPlatformMetrics {
    if (!user || user.role !== 'SUPER_ADMIN') {
      throw new Error('Access denied: Super Admin credentials required for platform analytics.');
    }

    const schools = MockDataStore.getSchools();
    const students = MockDataStore.getStudents();
    const teachers = MockDataStore.getTeachers();

    const planCounts: Record<string, number> = {
      STARTER: 0,
      PROFESSIONAL: 0,
      ENTERPRISE: 0,
      FREE_TRIAL: 0,
    };

    let totalMRR = 0;

    for (const s of schools) {
      const plan = s.subscriptionPlan || 'STARTER';
      planCounts[plan] = (planCounts[plan] || 0) + 1;

      if (plan === 'ENTERPRISE') totalMRR += 499;
      else if (plan === 'PROFESSIONAL') totalMRR += 199;
      else if (plan === 'STARTER') totalMRR += 99;
    }

    const tenants = schools.map((s) => {
      const schoolStudents = students.filter((std) => std.schoolId === s.id);
      const schoolTeachers = teachers.filter((t) => t.schoolId === s.id);
      return {
        schoolId: s.id,
        name: s.name,
        slug: s.slug,
        plan: s.subscriptionPlan,
        status: s.status,
        studentCount: schoolStudents.length,
        teacherCount: schoolTeachers.length,
        storageUsedMB: Math.round(schoolStudents.length * 2.4 + 150),
        lastActiveAt: new Date().toISOString(),
      };
    });

    const activeSchools = schools.filter((s) => s.status === 'ACTIVE').length;
    const suspendedSchools = schools.filter((s) => s.status === 'SUSPENDED').length;
    const trialSchools = schools.filter((s) => s.subscriptionPlan === 'FREE_TRIAL').length;

    return {
      totalSchools: schools.length,
      activeSchools,
      suspendedSchools,
      trialSchools,
      totalStudentsManaged: students.length,
      totalTeachersRegistered: teachers.length,
      totalPlatformRevenueMRR: totalMRR,
      planDistribution: planCounts,
      systemHealthScore: 99.8,
      errorRateLast24h: 0.02,
      totalStorageUsageMB: tenants.reduce((acc, t) => acc + t.storageUsedMB, 0),
      tenants,
    };
  }
}
