import {
  Exam,
  ExamMark,
  ExamSchedule,
  GradingScheme,
  GradeRule,
  SubjectResultItem,
  StudentAttendanceExamStatus,
} from '../types';

export const DEFAULT_GRADING_SCHEME: GradingScheme = {
  id: 'scheme_standard_100',
  schoolId: 'global',
  name: 'Standard Secondary Scale (Percentage & GPA)',
  description: 'Standard 7-tier scale with Grade Points (10.0 scale)',
  isDefault: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  rules: [
    { id: 'gr_1', grade: 'A+', minPercentage: 90, maxPercentage: 100, gradePoint: 10.0, description: 'Outstanding' },
    { id: 'gr_2', grade: 'A', minPercentage: 80, maxPercentage: 89.99, gradePoint: 9.0, description: 'Excellent' },
    { id: 'gr_3', grade: 'B+', minPercentage: 70, maxPercentage: 79.99, gradePoint: 8.0, description: 'Very Good' },
    { id: 'gr_4', grade: 'B', minPercentage: 60, maxPercentage: 69.99, gradePoint: 7.0, description: 'Good' },
    { id: 'gr_5', grade: 'C', minPercentage: 50, maxPercentage: 59.99, gradePoint: 6.0, description: 'Satisfactory' },
    { id: 'gr_6', grade: 'D', minPercentage: 40, maxPercentage: 49.99, gradePoint: 5.0, description: 'Pass' },
    { id: 'gr_7', grade: 'F', minPercentage: 0, maxPercentage: 39.99, gradePoint: 0.0, description: 'Needs Improvement / Fail' },
  ],
};

export class ResultCalculationService {
  /**
   * Determine grade and grade point for a given percentage using a grading scheme
   */
  static getGradeForPercentage(
    percentage: number,
    scheme?: GradingScheme | null
  ): { grade: string; gradePoint: number; description: string } {
    const rules = scheme?.rules && scheme.rules.length > 0 ? scheme.rules : DEFAULT_GRADING_SCHEME.rules;
    const clamped = Math.max(0, Math.min(100, percentage));

    const matched = rules.find(
      (r) => clamped >= r.minPercentage && clamped <= (r.maxPercentage === 100 ? 100.01 : r.maxPercentage + 0.001)
    );

    if (matched) {
      return {
        grade: matched.grade,
        gradePoint: matched.gradePoint,
        description: matched.description,
      };
    }

    const fallbackRule = rules[rules.length - 1];
    return {
      grade: fallbackRule?.grade || 'F',
      gradePoint: fallbackRule?.gradePoint || 0,
      description: fallbackRule?.description || 'Fail',
    };
  }

  /**
   * Calculate single subject result item from mark record & schedule
   */
  static calculateSubjectResult(
    mark: ExamMark,
    schedule: ExamSchedule,
    scheme?: GradingScheme | null
  ): SubjectResultItem {
    const maxMarks = schedule.maximumMarks || mark.maximumMarks || 100;
    const passMarks = schedule.passingMarks || mark.passingMarks || 40;
    const attendanceStatus = mark.attendanceStatus || 'PRESENT';

    let marksObtained: number | undefined = mark.marksObtained;
    let percentage = 0;
    let isPassed = false;

    if (attendanceStatus === 'PRESENT') {
      const marks = typeof marksObtained === 'number' ? marksObtained : 0;
      percentage = maxMarks > 0 ? (marks / maxMarks) * 100 : 0;
      isPassed = marks >= passMarks;
    } else if (attendanceStatus === 'EXEMPTED') {
      percentage = 100; // Exempted does not penalize
      isPassed = true;
      marksObtained = undefined;
    } else {
      // ABSENT or NOT_APPEARED
      percentage = 0;
      marksObtained = 0;
      isPassed = false;
    }

    const gradeInfo = ResultCalculationService.getGradeForPercentage(percentage, scheme);

    return {
      subjectId: mark.subjectId,
      subjectName: mark.subjectNameSnapshot || schedule.subjectName || 'Subject',
      subjectCode: schedule.subjectCode,
      maximumMarks: maxMarks,
      passingMarks: passMarks,
      marksObtained,
      attendanceStatus,
      percentage: Number(percentage.toFixed(2)),
      grade: gradeInfo.grade,
      gradePoint: gradeInfo.gradePoint,
      isPassed,
      remarks: mark.remarks,
    };
  }

  /**
   * Calculate overall result summary for a student across all their subject marks in an exam
   */
  static calculateStudentExamSummary(
    exam: Exam,
    subjectResults: SubjectResultItem[],
    scheme?: GradingScheme | null
  ): {
    totalMaximumMarks: number;
    totalMarksObtained: number;
    overallPercentage: number;
    overallGrade: string;
    overallGradePoint: number;
    overallResult: 'PASS' | 'FAIL' | 'WITHHELD';
  } {
    if (subjectResults.length === 0) {
      return {
        totalMaximumMarks: 0,
        totalMarksObtained: 0,
        overallPercentage: 0,
        overallGrade: 'N/A',
        overallGradePoint: 0,
        overallResult: 'WITHHELD',
      };
    }

    // Filter out exempted subjects from denominator if appropriate
    let totalMax = 0;
    let totalObtained = 0;
    let allSubjectsPassed = true;

    for (const sub of subjectResults) {
      if (sub.attendanceStatus === 'EXEMPTED') {
        continue;
      }
      totalMax += sub.maximumMarks;
      if (sub.attendanceStatus === 'PRESENT') {
        totalObtained += sub.marksObtained || 0;
      }
      if (!sub.isPassed) {
        allSubjectsPassed = false;
      }
    }

    const overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    const gradeInfo = ResultCalculationService.getGradeForPercentage(overallPercentage, scheme);

    const minOverall = exam.minOverallPercentage || 40;
    let overallResult: 'PASS' | 'FAIL' | 'WITHHELD' = 'PASS';

    if (exam.passCriteria === 'ALL_SUBJECTS') {
      overallResult = allSubjectsPassed ? 'PASS' : 'FAIL';
    } else if (exam.passCriteria === 'OVERALL_PERCENTAGE') {
      overallResult = overallPercentage >= minOverall ? 'PASS' : 'FAIL';
    } else {
      // 'BOTH'
      overallResult = allSubjectsPassed && overallPercentage >= minOverall ? 'PASS' : 'FAIL';
    }

    return {
      totalMaximumMarks: totalMax,
      totalMarksObtained: totalObtained,
      overallPercentage: Number(overallPercentage.toFixed(2)),
      overallGrade: gradeInfo.grade,
      overallGradePoint: gradeInfo.gradePoint,
      overallResult,
    };
  }

  /**
   * Compute Class and Section Ranks for all student results in an exam
   */
  static calculateRanks(
    studentSummaries: Array<{
      studentId: string;
      classId: string;
      sectionId: string;
      totalMarksObtained: number;
      overallPercentage: number;
      overallResult: string;
    }>
  ): Map<string, { classRank: number; sectionRank: number; totalClass: number; totalSection: number }> {
    const rankMap = new Map<string, { classRank: number; sectionRank: number; totalClass: number; totalSection: number }>();

    // Group by classId
    const byClass = new Map<string, typeof studentSummaries>();
    const bySection = new Map<string, typeof studentSummaries>();

    for (const item of studentSummaries) {
      if (!byClass.has(item.classId)) byClass.set(item.classId, []);
      byClass.get(item.classId)!.push(item);

      if (!bySection.has(item.sectionId)) bySection.set(item.sectionId, []);
      bySection.get(item.sectionId)!.push(item);
    }

    // Calculate class ranks
    const classRankLookup = new Map<string, number>();
    for (const [classId, list] of byClass.entries()) {
      // Sort descending by percentage, then total marks
      const sorted = [...list].sort((a, b) => {
        if (b.overallPercentage !== a.overallPercentage) return b.overallPercentage - a.overallPercentage;
        return b.totalMarksObtained - a.totalMarksObtained;
      });

      let currentRank = 1;
      for (let i = 0; i < sorted.length; i++) {
        if (i > 0) {
          const prev = sorted[i - 1];
          const curr = sorted[i];
          if (curr.overallPercentage < prev.overallPercentage || curr.totalMarksObtained < prev.totalMarksObtained) {
            currentRank = i + 1; // Standard competition ranking
          }
        }
        classRankLookup.set(sorted[i].studentId, currentRank);
      }
    }

    // Calculate section ranks
    const sectionRankLookup = new Map<string, number>();
    for (const [sectionId, list] of bySection.entries()) {
      const sorted = [...list].sort((a, b) => {
        if (b.overallPercentage !== a.overallPercentage) return b.overallPercentage - a.overallPercentage;
        return b.totalMarksObtained - a.totalMarksObtained;
      });

      let currentRank = 1;
      for (let i = 0; i < sorted.length; i++) {
        if (i > 0) {
          const prev = sorted[i - 1];
          const curr = sorted[i];
          if (curr.overallPercentage < prev.overallPercentage || curr.totalMarksObtained < prev.totalMarksObtained) {
            currentRank = i + 1;
          }
        }
        sectionRankLookup.set(sorted[i].studentId, currentRank);
      }
    }

    for (const item of studentSummaries) {
      const classList = byClass.get(item.classId) || [];
      const sectionList = bySection.get(item.sectionId) || [];

      rankMap.set(item.studentId, {
        classRank: classRankLookup.get(item.studentId) || 1,
        sectionRank: sectionRankLookup.get(item.studentId) || 1,
        totalClass: classList.length,
        totalSection: sectionList.length,
      });
    }

    return rankMap;
  }

  /**
   * Multi-Exam Weighted Aggregation Engine (e.g. Unit Test 20%, Half Yearly 30%, Annual 50%)
   */
  static calculateWeightedComposite(
    examResults: Array<{
      examName: string;
      weightage: number; // e.g. 20 for 20%
      percentage: number;
    }>
  ): { compositePercentage: number; totalWeightUsed: number } {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    for (const res of examResults) {
      if (res.weightage > 0) {
        totalWeightedScore += (res.percentage * res.weightage) / 100;
        totalWeight += res.weightage;
      }
    }

    const compositePercentage = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;

    return {
      compositePercentage: Number(compositePercentage.toFixed(2)),
      totalWeightUsed: totalWeight,
    };
  }
}
