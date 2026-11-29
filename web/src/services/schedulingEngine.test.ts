import { describe, expect, it } from 'vitest';
import { AcademicTask, MoodCheckIn, Subject, UserCapacitySettings } from '../types';
import {
  calculateAcademicPriority,
  calculateWorkloadCost,
  generateAdaptiveSchedule,
  getDaysDifference,
} from './schedulingEngine';

describe('Three-Factor Adaptive Scheduling Engine', () => {
  const dummyCapacity: UserCapacitySettings = {
    dailyAvailableHours: {
      monday: 4,
      tuesday: 4,
      wednesday: 4,
      thursday: 4,
      friday: 4,
      saturday: 6,
      sunday: 6,
    },
    preferredSlotDurationMinutes: 45,
    preferredStartTime: '17:00',
    maxDailyStudyHours: 6,
  };

  const sampleSubjects: Subject[] = [
    {
      id: 'sub-1',
      name: 'Data Structures & Algorithms',
      code: 'CS201',
      color: '#2563eb',
      syllabusUnits: [],
    },
    {
      id: 'sub-2',
      name: 'Computer Networks',
      code: 'CS302',
      color: '#059669',
      syllabusUnits: [],
    },
    {
      id: 'sub-3',
      name: 'Operating Systems',
      code: 'CS303',
      color: '#7c3aed',
      syllabusUnits: [],
    },
  ];

  it('calculates days difference correctly', () => {
    expect(getDaysDifference('2026-12-01', '2026-11-29')).toBe(2);
    expect(getDaysDifference('2026-11-29', '2026-11-29')).toBe(0);
    expect(getDaysDifference('2026-11-28', '2026-11-29')).toBe(-1);
  });

  it('prioritizes high-weightage CIE over distant low-weightage assignment even under stress (Section 5 & 20 rule)', () => {
    const today = '2026-11-29';
    const tomorrow = '2026-11-30';
    const nextWeek = '2026-12-06';

    const urgentCIE: AcademicTask = {
      id: 'cie-1',
      subjectId: 'sub-1',
      type: 'cie',
      title: 'CIE 1: Trees & Graphs',
      description: 'Continuous Internal Evaluation test',
      dueDate: tomorrow,
      weightage: 25,
      difficulty: 'high',
      estimatedEffortMinutes: 120,
      remainingEffortMinutes: 120,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const casualAssignment: AcademicTask = {
      id: 'asg-1',
      subjectId: 'sub-2',
      type: 'assignment',
      title: 'CN Lab Report',
      description: 'Socket programming report',
      dueDate: nextWeek,
      weightage: 5,
      difficulty: 'low',
      estimatedEffortMinutes: 60,
      remainingEffortMinutes: 60,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const stressedMood: MoodCheckIn = {
      id: 'mood-1',
      timestamp: '2026-11-29T10:00:00Z',
      moodState: 'stressed',
      sentiment: 'negative',
      perceivedWorkload: 'very_high',
      optionalText: 'Feeling overwhelmed with upcoming exams',
    };

    const result = generateAdaptiveSchedule([urgentCIE, casualAssignment], sampleSubjects, {
      startDate: today,
      horizonDays: 7,
      capacity: dummyCapacity,
      latestMood: stressedMood,
    });

    expect(result.plan.length).toBeGreaterThan(0);

    // First scheduled session MUST be the CIE, NOT the casual assignment!
    const firstSession = result.plan[0];
    expect(firstSession.taskId).toBe('cie-1');
    expect(firstSession.taskType).toBe('cie');

    // Mood adjustment should produce shorter, manageable blocks under stress
    expect(firstSession.durationMinutes).toBeLessThanOrEqual(30);

    // Explanation must be human-readable and describe priority and pacing
    expect(firstSession.reason).toContain('CIE');
    expect(firstSession.reason).toContain('due tomorrow');
    expect(firstSession.reason).toContain('shorter focused blocks');
  });

  it('splits large tasks into manageable sessions across available days', () => {
    const today = '2026-11-29';
    const largeTask: AcademicTask = {
      id: 'proj-1',
      subjectId: 'sub-3',
      type: 'project',
      title: 'OS Kernel Simulator',
      description: 'Process scheduling simulator',
      dueDate: '2026-12-03',
      weightage: 20,
      difficulty: 'very_high',
      estimatedEffortMinutes: 180,
      remainingEffortMinutes: 180,
      progress: 0,
      status: 'pending',
      subtasks: [
        { id: 'st-1', parentTaskId: 'proj-1', title: 'Round Robin logic', completed: false, estimatedEffortMinutes: 60 },
        { id: 'st-2', parentTaskId: 'proj-1', title: 'Multilevel Queue', completed: false, estimatedEffortMinutes: 60 },
        { id: 'st-3', parentTaskId: 'proj-1', title: 'Benchmarking & tests', completed: false, estimatedEffortMinutes: 60 },
      ],
    };

    const result = generateAdaptiveSchedule([largeTask], sampleSubjects, {
      startDate: today,
      horizonDays: 5,
      capacity: dummyCapacity,
    });

    // Should be split into multiple sessions
    expect(result.plan.length).toBeGreaterThanOrEqual(3);
    const totalScheduled = result.plan.reduce((sum, item) => sum + item.durationMinutes, 0);
    expect(totalScheduled).toBe(180);
    expect(result.metrics.unmetDemandMinutes).toBe(0);
  });

  it('handles zero available study time gracefully with descriptive deficit warnings', () => {
    const today = '2026-11-29';
    const urgentTask: AcademicTask = {
      id: 'task-zero',
      subjectId: 'sub-1',
      type: 'quiz',
      title: 'Pop Quiz Prep',
      description: 'Array methods quiz',
      dueDate: today,
      weightage: 10,
      difficulty: 'medium',
      estimatedEffortMinutes: 60,
      remainingEffortMinutes: 60,
      progress: 0,
      status: 'pending',
      subtasks: [],
    };

    const zeroCapacity: UserCapacitySettings = {
      ...dummyCapacity,
      dailyAvailableHours: {
        monday: 0,
        tuesday: 0,
        wednesday: 0,
        thursday: 0,
        friday: 0,
        saturday: 0,
        sunday: 0,
      },
    };

    const result = generateAdaptiveSchedule([urgentTask], sampleSubjects, {
      startDate: today,
      horizonDays: 3,
      capacity: zeroCapacity,
    });

    expect(result.plan.length).toBe(0);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.metrics.unmetDemandMinutes).toBe(60);
    expect(result.metrics.deadlineRiskTasks.length).toBe(1);
  });

  it('is completely deterministic: identical inputs yield identical schedules', () => {
    const today = '2026-11-29';
    const testTasks: AcademicTask[] = [
      {
        id: 't-1',
        subjectId: 'sub-1',
        type: 'assignment',
        title: 'Assignment 1',
        description: '',
        dueDate: '2026-12-01',
        weightage: 10,
        difficulty: 'medium',
        estimatedEffortMinutes: 90,
        remainingEffortMinutes: 90,
        progress: 0,
        status: 'pending',
        subtasks: [],
      },
      {
        id: 't-2',
        subjectId: 'sub-2',
        type: 'cie',
        title: 'CIE 2',
        description: '',
        dueDate: '2026-12-02',
        weightage: 20,
        difficulty: 'high',
        estimatedEffortMinutes: 120,
        remainingEffortMinutes: 120,
        progress: 0,
        status: 'pending',
        subtasks: [],
      },
    ];

    const run1 = generateAdaptiveSchedule(testTasks, sampleSubjects, {
      startDate: today,
      horizonDays: 7,
      capacity: dummyCapacity,
    });

    const run2 = generateAdaptiveSchedule(testTasks, sampleSubjects, {
      startDate: today,
      horizonDays: 7,
      capacity: dummyCapacity,
    });

    expect(run1.plan).toEqual(run2.plan);
    expect(run1.metrics).toEqual(run2.metrics);
  });
});
