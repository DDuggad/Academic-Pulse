import { describe, expect, it } from 'vitest';
import { CohortService, SEEDED_STUDENT_PROFILES } from './cohortService';
import { AuthService, DEFAULT_ADMIN_PROFILE, DEFAULT_STUDENT_PROFILE } from './authService';
import { LocalStorageRepository } from './storageService';

describe('CohortService & Multi-User Architecture', () => {
  it('should provide exactly 20 seeded student profiles with valid metadata', () => {
    expect(SEEDED_STUDENT_PROFILES.length).toBe(20);
    SEEDED_STUDENT_PROFILES.forEach((student) => {
      expect(student.id).toBeTruthy();
      expect(student.email).toContain('@');
      expect(student.name).toBeTruthy();
      expect(student.studentId).toMatch(/1BM22CS\d{3}/);
      expect(student.semester).toBe(5);
      expect(student.targetGpa).toBeGreaterThan(6.0);
      expect(student.targetGpa).toBeLessThanOrEqual(10.0);
    });
  });

  it('should generate complete academic records for each student', () => {
    const studentData = CohortService.generateStudentData(SEEDED_STUDENT_PROFILES[0]);
    expect(studentData.profile.id).toBe(SEEDED_STUDENT_PROFILES[0].id);
    expect(studentData.tasks.length).toBeGreaterThan(0);
    expect(studentData.moods.length).toBeGreaterThan(0);
    expect(studentData.assessmentResults.length).toBeGreaterThan(0);
    expect(studentData.studyPlan.length).toBeGreaterThan(0);
    expect(studentData.stats.currentWorkloadScore).toBeGreaterThanOrEqual(0);
    expect(studentData.stats.averageMarks).toBeGreaterThanOrEqual(0);
  });

  it('should compute aggregate cohort KPIs accurately across all 20 students', () => {
    const cohort = CohortService.getCohortData();
    expect(cohort.length).toBe(20);

    const kpis = CohortService.calculateCohortKPIs(cohort);
    expect(kpis.totalStudents).toBe(20);
    expect(kpis.avgWorkloadScore).toBeGreaterThan(30);
    expect(kpis.avgWorkloadScore).toBeLessThan(100);
    expect(kpis.avgMarks).toBeGreaterThan(60);
    expect(kpis.avgMarks).toBeLessThan(100);
    expect(kpis.atRiskCount).toBeGreaterThanOrEqual(1);
    expect(kpis.highPressureCount).toBeGreaterThanOrEqual(1);
  });

  it('should calculate subject-level comparative cohort statistics', () => {
    const cohort = CohortService.getCohortData();
    const subjectStats = CohortService.calculateSubjectCohortStats(cohort);

    expect(subjectStats.length).toBe(4);
    const osStat = subjectStats.find((s) => s.subjectCode === 'CS301');
    const daaStat = subjectStats.find((s) => s.subjectCode === 'CS304');
    expect(osStat).toBeDefined();
    expect(daaStat).toBeDefined();
    expect(osStat?.stressKeywordMentions).toBeGreaterThan(0);
    expect(daaStat?.stressKeywordMentions).toBeGreaterThan(0);
  });

  it('should produce structured and actionable cohort inferences', () => {
    const cohort = CohortService.getCohortData();
    const inferences = CohortService.generateCohortInferences(cohort);

    expect(inferences.length).toBe(4);
    const categories = inferences.map((i) => i.category);
    expect(categories).toContain('workload_pressure');
    expect(categories).toContain('subject_vulnerability');
    expect(categories).toContain('early_warning');
    expect(categories).toContain('effort_estimation');

    inferences.forEach((inf) => {
      expect(inf.confidence).toBeGreaterThanOrEqual(80);
      expect(inf.recommendation).toBeTruthy();
      expect(inf.summary).toBeTruthy();
    });
  });

  it('should isolate storage per user profile', () => {
    const userA = 'usr-test-alice';
    const userB = 'usr-test-bob';

    LocalStorageRepository.saveTasks(
      [
        {
          id: 'task-alice-1',
          subjectId: 'sub-cs301',
          type: 'assignment',
          title: 'Alice Specific Task',
          description: '',
          dueDate: '2026-12-10',
          weightage: 15,
          difficulty: 'medium',
          estimatedEffortMinutes: 60,
          remainingEffortMinutes: 60,
          progress: 0,
          status: 'pending',
          subtasks: [],
        },
      ],
      userA
    );

    LocalStorageRepository.saveTasks(
      [
        {
          id: 'task-bob-1',
          subjectId: 'sub-cs302',
          type: 'quiz',
          title: 'Bob Specific Quiz',
          description: '',
          dueDate: '2026-12-12',
          weightage: 20,
          difficulty: 'high',
          estimatedEffortMinutes: 90,
          remainingEffortMinutes: 90,
          progress: 0,
          status: 'pending',
          subtasks: [],
        },
      ],
      userB
    );

    const aliceTasks = LocalStorageRepository.getTasks(userA);
    const bobTasks = LocalStorageRepository.getTasks(userB);

    expect(aliceTasks.length).toBe(1);
    expect(aliceTasks[0].title).toBe('Alice Specific Task');
    expect(bobTasks.length).toBe(1);
    expect(bobTasks[0].title).toBe('Bob Specific Quiz');
  });

  it('should support switching between student and admin profiles in AuthService', () => {
    AuthService.setActiveUser(DEFAULT_STUDENT_PROFILE);
    expect(AuthService.getActiveUser()?.role).toBe('student');
    expect(AuthService.getActiveUser()?.name).toBe('Divyansh Duggad');

    AuthService.setActiveUser(DEFAULT_ADMIN_PROFILE);
    expect(AuthService.getActiveUser()?.role).toBe('admin');
    expect(AuthService.getActiveUser()?.name).toBe('Dr. R. K. Sharma');
  });
});
